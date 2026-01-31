import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';
import { BudgetService, Budget, Expense } from '../../services/budget.service';
import { AppLayoutComponent } from '../app-layout/app-layout.component';

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, AppLayoutComponent],
  templateUrl: './manager-dashboard.component.html',
  styleUrls: ['./manager-dashboard.component.css']
})
export class ManagerDashboardComponent implements OnInit {
  currentUser: User | null = null;
  budgets: Budget[] = [];
  expenses: Expense[] = [];
  pendingExpensesList: Expense[] = [];
  stats = {
    totalBudgets: 0,
    totalAllocated: 0,
    totalSpent: 0,
    pendingExpenses: 0
  };

  constructor(
    private authService: AuthService,
    private budgetService: BudgetService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadData();
  }

  loadData(): void {
    this.budgets = this.budgetService.getBudgetsForUser();
    this.expenses = this.budgetService.getExpensesForUser();
    this.pendingExpensesList = this.expenses.filter(e => e.status === 'Pending').slice(0, 5);
    this.calculateStats();
  }

  calculateStats(): void {
    this.stats.totalBudgets = this.budgets.length;
    this.stats.totalAllocated = this.budgets.reduce((sum, b) => sum + b.allocatedAmount, 0);
    this.stats.totalSpent = this.budgets.reduce((sum, b) => sum + b.spentAmount, 0);
    this.stats.pendingExpenses = this.expenses.filter(e => e.status === 'Pending').length;
  }

  getRemainingBudget(budget: Budget): number {
    return budget.allocatedAmount - budget.spentAmount;
  }

  getBudgetPercentage(budget: Budget): number {
    return (budget.spentAmount / budget.allocatedAmount) * 100;
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'Active':
        return 'var(--success)';
      case 'Inactive':
        return 'var(--gray-500)';
      case 'Over Budget':
        return 'var(--error)';
      case 'Completed':
        return 'var(--gray-500)';
      default:
        return 'var(--gray-500)';
    }
  }

  canApproveExpense(): boolean {
    return true; // Managers can approve
  }

  approveExpense(expense: Expense): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.budgetService.updateExpenseStatus(expense.id, 'Approved', user.email);
      this.loadData();
    }
  }

  rejectExpense(expense: Expense): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.budgetService.updateExpenseStatus(expense.id, 'Rejected', user.email);
      this.loadData();
    }
  }

  get hasNoPendingExpenses(): boolean {
    return this.pendingExpensesList.length === 0;
  }
}
