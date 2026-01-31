import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BudgetService, Budget } from '../../services/budget.service';
import { AuthService } from '../../services/auth.service';
import { AppLayoutComponent } from '../app-layout/app-layout.component';

@Component({
  selector: 'app-budgets',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, AppLayoutComponent],
  templateUrl: './budgets.component.html',
  styleUrls: ['./budgets.component.css']
})
export class BudgetsComponent implements OnInit {
  budgets: Budget[] = [];
  showCreateModal: boolean = false;
  newBudget = {
    name: '',
    department: '',
    category: '',
    allocatedAmount: 0,
    period: ''
  };

  constructor(
    private budgetService: BudgetService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadBudgets();
  }

  loadBudgets(): void {
    this.budgets = this.budgetService.getBudgetsForUser();
  }

  canCreateBudget(): boolean {
    const user = this.authService.getCurrentUser();
    return user?.role === 'Admin' || user?.role === 'Manager';
  }

  canToggleActive(): boolean {
    return this.canCreateBudget();
  }

  setBudgetActive(id: string): void {
    this.budgetService.setBudgetStatus(id, 'Active');
    this.loadBudgets();
  }

  setBudgetInactive(id: string): void {
    this.budgetService.setBudgetStatus(id, 'Inactive');
    this.loadBudgets();
  }

  openCreateModal(): void {
    this.showCreateModal = true;
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
    this.resetForm();
  }

  createBudget(): void {
    if (!this.newBudget.name || !this.newBudget.department || !this.newBudget.allocatedAmount) {
      return;
    }

    const user = this.authService.getCurrentUser();
    if (!user) return;

    this.budgetService.createBudget({
      ...this.newBudget,
      createdBy: user.email
    });
    this.loadBudgets();
    this.closeCreateModal();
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

  getMinPercentage(percentage: number): number {
    return Math.min(percentage, 100);
  }

  private resetForm(): void {
    this.newBudget = {
      name: '',
      department: '',
      category: '',
      allocatedAmount: 0,
      period: ''
    };
  }
}
