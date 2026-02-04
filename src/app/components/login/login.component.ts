import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { BudgetService } from '../../services/budget.service';

const PENDING_BUDGET_KEY = 'pendingBudget';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  error: string = '';
  isLoading: boolean = false;
  isSignUpMode: boolean = false;
  
  // Sign up fields
  signupName: string = '';
  signupEmail: string = '';
  signupPassword: string = '';
  signupConfirmPassword: string = '';
  signupDepartment: string = '';
  signupRole: 'Employee' | 'Manager' = 'Employee';

  constructor(
    private authService: AuthService,
    private budgetService: BudgetService,
    private router: Router
  ) {
    // Redirect if already logged in to role-specific dashboard
    if (this.authService.isAuthenticated()) {
      this.router.navigate([this.getDashboardRoute()]);
    }
  }

  private getDashboardRoute(): string {
    const user = this.authService.getCurrentUser();
    if (!user) return '/employee';
    switch (user.role) {
      case 'Admin': return '/admin';
      case 'Manager': return '/manager';
      case 'Employee':
      default: return '/employee';
    }
  }

  onSubmit(): void {
    this.error = '';
    this.isLoading = true;

    if (!this.email || !this.password) {
      this.error = 'Please enter both email and password';
      this.isLoading = false;
      return;
    }

    const success = this.authService.login(this.email, this.password);
    this.isLoading = false;

    if (success) {
      const pendingStr = sessionStorage.getItem(PENDING_BUDGET_KEY);
      if (pendingStr) {
        try {
          const pending = JSON.parse(pendingStr);
          const user = this.authService.getCurrentUser();
          if (user && pending.name && pending.department && pending.category && pending.allocatedAmount != null && pending.period) {
            this.budgetService.createBudget({
              name: pending.name,
              department: pending.department,
              category: pending.category,
              allocatedAmount: Number(pending.allocatedAmount) || 0,
              period: pending.period,
              createdBy: user.email
            });
            sessionStorage.removeItem(PENDING_BUDGET_KEY);
            this.router.navigateByUrl('/budgets', { replaceUrl: true }).then(
              (ok) => { if (!ok) this.error = 'Navigation failed. Try again.'; },
              () => { this.error = 'Navigation failed. Try again.'; }
            );
            return;
          }
        } catch {
          sessionStorage.removeItem(PENDING_BUDGET_KEY);
        }
      }
      const route = this.getDashboardRoute();
      this.router.navigateByUrl(route, { replaceUrl: true }).then(
        (ok) => { if (!ok) this.error = 'Navigation failed. Try again.'; },
        () => { this.error = 'Navigation failed. Try again.'; }
      );
    } else {
      this.error = 'Invalid email or password. Use demo buttons and password: password';
    }
  }

  getDemoAccounts(): Array<{email: string, role: string}> {
    return [
      { email: 'admin@planera.com', role: 'Admin' },
      { email: 'manager@planera.com', role: 'Manager' },
      { email: 'employee@planera.com', role: 'Employee' }
    ];
  }

  fillDemoAccount(account: {email: string, role: string}): void {
    this.email = account.email;
    this.password = 'password';
  }

  toggleMode(): void {
    this.isSignUpMode = !this.isSignUpMode;
    this.error = '';
    this.clearSignupForm();
  }

  private clearSignupForm(): void {
    this.signupName = '';
    this.signupEmail = '';
    this.signupPassword = '';
    this.signupConfirmPassword = '';
    this.signupDepartment = '';
    this.signupRole = 'Employee';
  }

  onSignUp(): void {
    this.error = '';
    this.isLoading = true;

    // Validation
    if (!this.signupName || !this.signupEmail || !this.signupPassword || !this.signupDepartment) {
      this.error = 'Please fill in all fields';
      this.isLoading = false;
      return;
    }

    if (this.signupPassword !== this.signupConfirmPassword) {
      this.error = 'Passwords do not match';
      this.isLoading = false;
      return;
    }

    if (this.signupPassword.length < 6) {
      this.error = 'Password must be at least 6 characters';
      this.isLoading = false;
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.signupEmail)) {
      this.error = 'Please enter a valid email address';
      this.isLoading = false;
      return;
    }

    // Check if user already exists
    const existingUser = this.authService.getUserByEmail(this.signupEmail);
    if (existingUser) {
      this.error = 'An account with this email already exists';
      this.isLoading = false;
      return;
    }

    // Register user
    const success = this.authService.register(
      this.signupName,
      this.signupEmail,
      this.signupPassword,
      this.signupRole,
      this.signupDepartment
    );

    this.isLoading = false;

    if (success) {
      // Auto login after successful registration
      this.authService.login(this.signupEmail, this.signupPassword);
      const route = this.getDashboardRoute();
      this.router.navigateByUrl(route, { replaceUrl: true }).then(
        (ok) => { if (!ok) this.error = 'Navigation failed. Try again.'; },
        () => { this.error = 'Navigation failed. Try again.'; }
      );
    } else {
      this.error = 'Registration failed. Please try again.';
    }
  }
}
