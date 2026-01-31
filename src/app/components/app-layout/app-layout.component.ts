import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './app-layout.component.html',
  styleUrls: ['./app-layout.component.css']
})
export class AppLayoutComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  sidebarOpen: boolean = true;
  navigationItems: Array<{route: string; label: string; icon: string}> = [];
  dashboardRoute = '/employee';
  private sub?: Subscription;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.updateNavFromUser();
    this.sub = this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.updateNavFromUser();
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  private updateNavFromUser(): void {
    this.dashboardRoute = this.getDashboardRoute();
    this.navigationItems = this.getNavigationItems();
  }

  logout(): void {
    this.authService.logout();
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  canAccessAdmin(): boolean {
    return this.authService.hasRole(['Admin', 'Manager']);
  }

  getDashboardRoute(): string {
    const user = this.currentUser;
    if (!user) return '/employee';
    
    switch (user.role) {
      case 'Admin':
        return '/admin';
      case 'Manager':
        return '/manager';
      case 'Employee':
      default:
        return '/employee';
    }
  }

  getNavigationItems(): Array<{route: string, label: string, icon: string}> {
    const user = this.currentUser;
    if (!user) return [];

    switch (user.role) {
      case 'Employee':
        return [
          { route: '/employee', label: 'Dashboard', icon: '📊' },
          { route: '/budgets', label: 'My Budgets', icon: '💰' },
          { route: '/expenses', label: 'My Expenses', icon: '✍️' },
          { route: '/notifications', label: 'Notifications', icon: '🔔' }
        ];
      case 'Manager':
        return [
          { route: '/manager', label: 'Dashboard', icon: '📊' },
          { route: '/budgets', label: 'Budgets', icon: '💰' },
          { route: '/expense-approvals', label: 'Expense Approvals', icon: '✅' },
          { route: '/reports', label: 'Reports', icon: '📈' },
          { route: '/notifications', label: 'Notifications', icon: '🔔' }
        ];
      case 'Admin':
        return [
          { route: '/admin', label: 'Dashboard', icon: '📊' },
          { route: '/user-management', label: 'User Management', icon: '👥' },
          { route: '/reports', label: 'Reports', icon: '📈' },
          { route: '/system-overview', label: 'System Overview', icon: '⚙️' }
        ];
      default:
        return [];
    }
  }
}
