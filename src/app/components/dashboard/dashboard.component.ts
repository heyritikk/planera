import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';
import { BudgetService, Budget, Expense } from '../../services/budget.service';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, NavbarComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  budgets: Budget[] = [];
  expenses: Expense[] = [];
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
}
