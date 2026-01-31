import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BudgetService, Budget } from '../../services/budget.service';
import { AuthService, User } from '../../services/auth.service';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  budgets: Budget[] = [];
  users: User[] = [];
  currentUser: User | null = null;

  constructor(
    private budgetService: BudgetService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadData();
  }

  loadData(): void {
    this.budgets = this.budgetService.getBudgets();
    this.loadUsers();
  }

  loadUsers(): void {
    const usersStr = localStorage.getItem('users');
    if (usersStr) {
      this.users = JSON.parse(usersStr);
    }
  }

  getTotalAllocated(): number {
    return this.budgets.reduce((sum, b) => sum + b.allocatedAmount, 0);
  }

  getTotalSpent(): number {
    return this.budgets.reduce((sum, b) => sum + b.spentAmount, 0);
  }

  getOverBudgetCount(): number {
    return this.budgets.filter(b => b.spentAmount > b.allocatedAmount).length;
  }
}
