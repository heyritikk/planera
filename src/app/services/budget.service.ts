import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService, User } from './auth.service';

export interface Budget {
  id: string;
  name: string;
  department: string;
  category: string;
  allocatedAmount: number;
  spentAmount: number;
  period: string; // e.g., "2024-Q1"
  createdBy: string;
  createdAt: Date;
  status: 'Active' | 'Inactive' | 'Completed' | 'Over Budget';
}

export interface Expense {
  id: string;
  budgetId: string;
  description: string;
  amount: number;
  category: string;
  date: Date;
  submittedBy: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  approvedBy?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BudgetService {
  private budgetsSubject = new BehaviorSubject<Budget[]>([]);
  public budgets$ = this.budgetsSubject.asObservable();

  private expensesSubject = new BehaviorSubject<Expense[]>([]);
  public expenses$ = this.expensesSubject.asObservable();

  constructor(private authService: AuthService) {
    this.loadBudgets();
    this.loadExpenses();
  }

  private loadBudgets(): void {
    const budgetsStr = localStorage.getItem('budgets');
    if (budgetsStr) {
      const budgets = JSON.parse(budgetsStr).map((b: any) => ({
        ...b,
        createdAt: new Date(b.createdAt)
      }));
      this.budgetsSubject.next(budgets);
    } else {
      this.initializeDemoBudgets();
    }
  }

  private loadExpenses(): void {
    const expensesStr = localStorage.getItem('expenses');
    if (expensesStr) {
      const expenses = JSON.parse(expensesStr).map((e: any) => ({
        ...e,
        date: new Date(e.date)
      }));
      this.expensesSubject.next(expenses);
    }
  }

  private initializeDemoBudgets(): void {
    const demoBudgets: Budget[] = [
      {
        id: '1',
        name: 'Q1 Marketing Budget',
        department: 'Marketing',
        category: 'Marketing',
        allocatedAmount: 50000,
        spentAmount: 32000,
        period: '2024-Q1',
        createdBy: 'admin@planera.com',
        createdAt: new Date('2024-01-01'),
        status: 'Active'
      },
      {
        id: '2',
        name: 'Q1 IT Infrastructure',
        department: 'IT',
        category: 'Technology',
        allocatedAmount: 100000,
        spentAmount: 75000,
        period: '2024-Q1',
        createdBy: 'admin@planera.com',
        createdAt: new Date('2024-01-01'),
        status: 'Active'
      },
      {
        id: '3',
        name: 'Q1 Sales Operations',
        department: 'Sales',
        category: 'Operations',
        allocatedAmount: 75000,
        spentAmount: 82000,
        period: '2024-Q1',
        createdBy: 'admin@planera.com',
        createdAt: new Date('2024-01-01'),
        status: 'Over Budget'
      }
    ];

    localStorage.setItem('budgets', JSON.stringify(demoBudgets));
    this.budgetsSubject.next(demoBudgets);
  }

  getBudgets(): Budget[] {
    return this.budgetsSubject.value;
  }

  getBudgetsForUser(): Budget[] {
    const user = this.authService.getCurrentUser();
    if (!user) return [];

    const allBudgets = this.getBudgets();
    
    if (user.role === 'Admin') {
      return allBudgets;
    } else if (user.role === 'Manager') {
      return allBudgets.filter(b => b.department === user.department);
    } else {
      return allBudgets.filter(b => b.department === user.department);
    }
  }

  createBudget(budget: Omit<Budget, 'id' | 'createdAt' | 'spentAmount' | 'status'>): void {
    const user = this.authService.getCurrentUser();
    if (!user) return;

    const newBudget: Budget = {
      ...budget,
      id: Date.now().toString(),
      spentAmount: 0,
      status: 'Active',
      createdAt: new Date()
    };

    const budgets = [...this.budgetsSubject.value, newBudget];
    localStorage.setItem('budgets', JSON.stringify(budgets));
    this.budgetsSubject.next(budgets);
  }

  updateBudget(id: string, updates: Partial<Budget>): void {
    const budgets = this.budgetsSubject.value.map(b => 
      b.id === id ? { ...b, ...updates } : b
    );
    localStorage.setItem('budgets', JSON.stringify(budgets));
    this.budgetsSubject.next(budgets);
  }

  setBudgetStatus(id: string, status: 'Active' | 'Inactive'): void {
    const budgets = this.budgetsSubject.value.map(b =>
      b.id === id ? { ...b, status } : b
    );
    localStorage.setItem('budgets', JSON.stringify(budgets));
    this.budgetsSubject.next(budgets);
  }

  getExpenses(): Expense[] {
    return this.expensesSubject.value;
  }

  getExpensesForUser(): Expense[] {
    const user = this.authService.getCurrentUser();
    if (!user) return [];

    const allExpenses = this.getExpenses();
    
    if (user.role === 'Admin') {
      return allExpenses;
    } else if (user.role === 'Manager') {
      const userBudgets = this.getBudgetsForUser();
      const budgetIds = userBudgets.map(b => b.id);
      return allExpenses.filter(e => budgetIds.includes(e.budgetId));
    } else {
      return allExpenses.filter(e => e.submittedBy === user.email);
    }
  }

  createExpense(expense: Omit<Expense, 'id' | 'status'>): void {
    const user = this.authService.getCurrentUser();
    if (!user) return;

    const newExpense: Expense = {
      ...expense,
      id: Date.now().toString(),
      status: 'Pending',
      submittedBy: user.email
    };

    const expenses = [...this.expensesSubject.value, newExpense];
    localStorage.setItem('expenses', JSON.stringify(expenses));
    this.expensesSubject.next(expenses);

    // Update budget spent amount
    const budgets = this.budgetsSubject.value.map(b => {
      if (b.id === expense.budgetId) {
        return { ...b, spentAmount: b.spentAmount + expense.amount };
      }
      return b;
    });
    localStorage.setItem('budgets', JSON.stringify(budgets));
    this.budgetsSubject.next(budgets);
  }

  updateExpenseStatus(id: string, status: 'Approved' | 'Rejected', approvedBy: string): void {
    const expenses = this.expensesSubject.value.map(e => 
      e.id === id ? { ...e, status, approvedBy } : e
    );
    localStorage.setItem('expenses', JSON.stringify(expenses));
    this.expensesSubject.next(expenses);
  }
}
