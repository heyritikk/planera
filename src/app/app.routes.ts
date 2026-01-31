import { Routes } from '@angular/router';
import { LandingPageComponent } from './components/landing-page/landing-page.component';
import { LoginComponent } from './components/login/login.component';
import { EmployeeDashboardComponent } from './components/employee-dashboard/employee-dashboard.component';
import { ManagerDashboardComponent } from './components/manager-dashboard/manager-dashboard.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { BudgetsComponent } from './components/budgets/budgets.component';
import { ExpensesComponent } from './components/expenses/expenses.component';
import { ReportsComponent } from './components/reports/reports.component';
import { NotificationsComponent } from './components/notifications/notifications.component';
import { SettingsComponent } from './components/settings/settings.component';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';
import { DashboardRedirectComponent } from './components/dashboard-redirect/dashboard-redirect.component';
import { FeaturePageComponent } from './components/feature-page/feature-page.component';
import { PricingPageComponent } from './components/pricing-page/pricing-page.component';
import { DemoPageComponent } from './components/demo-page/demo-page.component';
import { ContactPageComponent } from './components/contact-page/contact-page.component';

export const routes: Routes = [
  { path: '', component: LandingPageComponent },
  { path: 'feature', component: FeaturePageComponent },
  { path: 'pricing', component: PricingPageComponent },
  { path: 'demo', component: DemoPageComponent },
  { path: 'contact', component: ContactPageComponent },
  { path: 'login', component: LoginComponent },
  {
    path: 'dashboard',
    component: DashboardRedirectComponent,
    canActivate: [authGuard]
  },
  { 
    path: 'employee', 
    component: EmployeeDashboardComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Employee'] }
  },
  { 
    path: 'manager', 
    component: ManagerDashboardComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Manager'] }
  },
  { 
    path: 'admin', 
    component: AdminDashboardComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin'] }
  },
  { 
    path: 'budgets', 
    component: BudgetsComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Employee', 'Manager', 'Admin'] }
  },
  { 
    path: 'expenses', 
    component: ExpensesComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Employee', 'Manager', 'Admin'] }
  },
  { 
    path: 'reports', 
    component: ReportsComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Manager', 'Admin'] }
  },
  { 
    path: 'notifications', 
    component: NotificationsComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Employee', 'Manager', 'Admin'] }
  },
  { 
    path: 'settings', 
    component: SettingsComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Employee', 'Manager', 'Admin'] }
  },
  { 
    path: 'expense-approvals', 
    component: ExpensesComponent, // Uses existing ExpensesComponent
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Manager', 'Admin'] }
  },
  { 
    path: 'user-management', 
    component: AdminDashboardComponent, // Uses existing AdminDashboardComponent
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin'] }
  },
  { 
    path: 'system-overview', 
    component: AdminDashboardComponent, // Placeholder - can be replaced with SystemOverviewComponent
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin'] }
  },
  { path: '**', redirectTo: '' }
];
