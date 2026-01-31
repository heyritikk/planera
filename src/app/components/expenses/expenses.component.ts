import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BudgetService, Expense, Budget } from '../../services/budget.service';
import { AuthService } from '../../services/auth.service';
import { AppLayoutComponent } from '../app-layout/app-layout.component';

@Component({
  selector: 'app-expenses',
  standalone: true,
  imports: [CommonModule, FormsModule, AppLayoutComponent],
  templateUrl: './expenses.component.html',
  styleUrls: ['./expenses.component.css']
})
export class ExpensesComponent implements OnInit {
  expenses: Expense[] = [];
  budgets: Budget[] = [];
  showCreateModal: boolean = false;
  newExpense = {
    budgetId: '',
    description: '',
    amount: 0,
    category: '',
    date: new Date().toISOString().split('T')[0]
  };

  constructor(
    private budgetService: BudgetService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.expenses = this.budgetService.getExpensesForUser();
    this.budgets = this.budgetService.getBudgetsForUser();
  }

  openCreateModal(): void {
    this.showCreateModal = true;
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
    this.resetForm();
  }

  createExpense(): void {
    if (!this.newExpense.budgetId || !this.newExpense.description || !this.newExpense.amount) {
      return;
    }

    const user = this.authService.getCurrentUser();
    if (!user) return;

    this.budgetService.createExpense({
      ...this.newExpense,
      date: new Date(this.newExpense.date),
      submittedBy: user.email
    });
    this.loadData();
    this.closeCreateModal();
  }

  canApproveExpense(): boolean {
    const user = this.authService.getCurrentUser();
    return user?.role === 'Admin' || user?.role === 'Manager';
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

  getStatusClass(status: string): string {
    return `status-${status.toLowerCase()}`;
  }

  getBudgetName(budgetId: string): string {
    const budget = this.budgets.find(b => b.id === budgetId);
    return budget ? budget.name : 'Unknown';
  }

  private resetForm(): void {
    this.newExpense = {
      budgetId: '',
      description: '',
      amount: 0,
      category: '',
      date: new Date().toISOString().split('T')[0]
    };
  }
}
