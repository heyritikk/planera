import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'Employee' | 'Manager' | 'Admin';
  department?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private router: Router) {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    const userStr = localStorage.getItem('currentUser');
    let newUser: User | null = null;
    if (userStr) {
      try {
        newUser = JSON.parse(userStr);
      } catch {
        newUser = null;
      }
    }
    const current = this.currentUserSubject.value;
    if (current?.id !== newUser?.id) {
      this.currentUserSubject.next(newUser);
    }
  }

  login(email: string, password: string): boolean {
    // In a real app, this would be an API call
    // For demo purposes, we'll use localStorage
    const users = this.getUsers();
    const user = users.find(u => u.email === email);

    if (user && this.verifyPassword(email, password)) {
      localStorage.setItem('currentUser', JSON.stringify(user));
      this.currentUserSubject.next(user);
      return true;
    }

    return false;
  }

  private verifyPassword(email: string, password: string): boolean {
    const passwords = this.getPasswords();
    return passwords[email] === password;
  }

  register(name: string, email: string, password: string, role: 'Employee' | 'Manager', department: string): boolean {
    const users = this.getUsers();
    
    // Check if user already exists
    if (users.some(u => u.email === email)) {
      return false;
    }

    // Create new user
    const newUser: User = {
      id: (users.length + 1).toString(),
      email,
      name,
      role,
      department
    };

    // Add to users array
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    // Store password
    const passwords = this.getPasswords();
    passwords[email] = password;
    localStorage.setItem('passwords', JSON.stringify(passwords));

    return true;
  }

  getUserByEmail(email: string): User | undefined {
    const users = this.getUsers();
    return users.find(u => u.email === email);
  }

  private getPasswords(): {[email: string]: string} {
    const passwordsStr = localStorage.getItem('passwords');
    if (passwordsStr) {
      return JSON.parse(passwordsStr);
    }

    // Initialize with demo passwords
    const demoPasswords = {
      'admin@planera.com': 'password',
      'manager@planera.com': 'password',
      'employee@planera.com': 'password'
    };

    localStorage.setItem('passwords', JSON.stringify(demoPasswords));
    return demoPasswords;
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.router.navigate(['/']);
  }

  getCurrentUser(): User | null {
    this.loadUserFromStorage();
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    this.loadUserFromStorage();
    return this.currentUserSubject.value !== null;
  }

  hasRole(roles: string[]): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    return roles.includes(user.role);
  }

  private getUsers(): User[] {
    const usersStr = localStorage.getItem('users');
    if (usersStr) {
      return JSON.parse(usersStr);
    }

    // Initialize with demo users
    const demoUsers: User[] = [
      {
        id: '1',
        email: 'admin@planera.com',
        name: 'Admin User',
        role: 'Admin',
        department: 'IT'
      },
      {
        id: '2',
        email: 'manager@planera.com',
        name: 'Manager User',
        role: 'Manager',
        department: 'Finance'
      },
      {
        id: '3',
        email: 'employee@planera.com',
        name: 'Employee User',
        role: 'Employee',
        department: 'Sales'
      }
    ];

    localStorage.setItem('users', JSON.stringify(demoUsers));
    return demoUsers;
  }
}
