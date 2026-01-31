import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BudgetService, Budget, Expense } from '../../services/budget.service';
import { AppLayoutComponent } from '../app-layout/app-layout.component';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, AppLayoutComponent],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class ReportsComponent implements OnInit {
  budgets: Budget[] = [];
  expenses: Expense[] = [];
  reportData = {
    totalAllocated: 0,
    totalSpent: 0,
    totalRemaining: 0,
    overBudgetCount: 0,
    departmentBreakdown: [] as Array<{department: string, allocated: number, spent: number}>
  };

  constructor(private budgetService: BudgetService) {}

  ngOnInit(): void {
    this.loadData();
    this.generateReport();
  }

  loadData(): void {
    this.budgets = this.budgetService.getBudgetsForUser();
    this.expenses = this.budgetService.getExpensesForUser();
  }

  generateReport(): void {
    this.reportData.totalAllocated = this.budgets.reduce((sum, b) => sum + b.allocatedAmount, 0);
    this.reportData.totalSpent = this.budgets.reduce((sum, b) => sum + b.spentAmount, 0);
    this.reportData.totalRemaining = this.reportData.totalAllocated - this.reportData.totalSpent;
    this.reportData.overBudgetCount = this.budgets.filter(b => b.spentAmount > b.allocatedAmount).length;

    // Department breakdown
    const deptMap = new Map<string, {allocated: number, spent: number}>();
    this.budgets.forEach(budget => {
      const existing = deptMap.get(budget.department) || {allocated: 0, spent: 0};
      deptMap.set(budget.department, {
        allocated: existing.allocated + budget.allocatedAmount,
        spent: existing.spent + budget.spentAmount
      });
    });

    this.reportData.departmentBreakdown = Array.from(deptMap.entries()).map(([department, data]) => ({
      department,
      ...data
    }));
  }

  getUtilizationPercentage(): number {
    if (this.reportData.totalAllocated === 0) return 0;
    return (this.reportData.totalSpent / this.reportData.totalAllocated) * 100;
  }

  getMinPercentage(percentage: number): number {
    return Math.min(percentage, 100);
  }

  getDepartmentPercentage(allocated: number, spent: number): number {
    if (allocated === 0) return 0;
    return (spent / allocated) * 100;
  }

  get activeBudgetsCount(): number {
    return this.budgets.filter(b => b.status === 'Active').length;
  }
}
