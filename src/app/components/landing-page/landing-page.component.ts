import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterModule } from '@angular/router';
import { MarketingNavComponent } from '../marketing-nav/marketing-nav.component';
import { AuthService } from '../../services/auth.service';
import { BudgetService } from '../../services/budget.service';

const PENDING_BUDGET_KEY = 'pendingBudget';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MarketingNavComponent],
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.css']
})
export class LandingPageComponent {
  draftBudget = {
    name: '',
    department: '',
    category: '',
    allocatedAmount: 0 as number,
    period: ''
  };

  constructor(
    private authService: AuthService,
    private budgetService: BudgetService,
    private router: Router
  ) {}

  onSubmitBudget(): void {
    const { name, department, category, allocatedAmount, period } = this.draftBudget;
    if (!name?.trim() || !department?.trim() || !category?.trim() || allocatedAmount <= 0 || !period?.trim()) {
      return;
    }
    const payload = {
      name: name.trim(),
      department: department.trim(),
      category: category.trim(),
      allocatedAmount: Number(allocatedAmount) || 0,
      period: period.trim()
    };
    if (this.authService.isAuthenticated()) {
      this.budgetService.createBudget({
        ...payload,
        createdBy: this.authService.getCurrentUser()!.email
      });
      this.router.navigate(['/budgets']);
      this.resetDraft();
      return;
    }
    sessionStorage.setItem(PENDING_BUDGET_KEY, JSON.stringify(payload));
    this.router.navigate(['/login'], { queryParams: { from: 'landing' } });
    this.resetDraft();
  }

  private resetDraft(): void {
    this.draftBudget = { name: '', department: '', category: '', allocatedAmount: 0, period: '' };
  }

  faqCategory: 'general' | 'billing' | 'budgets' | 'technical' = 'general';
  expandedFaqIndex: number | null = null;

  faqs: Array<{ category: string; question: string; answer: string }> = [
    { category: 'general', question: 'What is Planera?', answer: 'Planera is an internal budgeting and expense management platform. It helps teams track budgets, submit expenses, and generate reports—all in one place with role-based access for Employees, Managers, and Admins.' },
    { category: 'general', question: 'How do I get started with Planera?', answer: 'Click Get Started, sign in with a demo account (or your credentials), and you\'ll land on your role-specific dashboard. From there you can view budgets, submit expenses, and use the sidebar to navigate.' },
    { category: 'general', question: 'What roles does Planera support?', answer: 'Planera supports three roles: Employee (submit expenses, view own budgets), Manager (approve expenses, view department budgets), and Admin (full access, user management, system overview).' },
    { category: 'billing', question: 'Is there a free plan?', answer: 'Yes. Our Starter plan is free forever with basic features. See the Pricing page for details on Team and Enterprise plans.' },
    { category: 'billing', question: 'How does billing work?', answer: 'Billing is per seat per month for the Team plan. Enterprise pricing is custom. You can manage your subscription from Settings after signing in.' },
    { category: 'budgets', question: 'How do I create a budget?', answer: 'Sign in as Admin or Manager, go to Budgets, and click Create Budget. Enter name, department, category, allocated amount, and period. You can also try the form on this page—after saving you\'ll sign in and see your budget in the Budgets section.' },
    { category: 'budgets', question: 'Can I set a budget to Inactive?', answer: 'Yes. Admins and Managers can use "Set Inactive" on any Active budget from the Budgets page. You can switch it back to Active later.' },
    { category: 'technical', question: 'Is my data secure?', answer: 'Yes. Data is stored securely and access is controlled by role. Use the demo with password "password" for testing; in production you would use your own auth and backend.' },
    { category: 'technical', question: 'Where can I get support?', answer: 'Visit the Contact page to reach our team, or use the Support link in the footer. We respond to all requests within 24–48 hours.' }
  ];

  get filteredFaqs(): Array<{ question: string; answer: string }> {
    return this.faqs
      .filter(f => f.category === this.faqCategory)
      .map(({ question, answer }) => ({ question, answer }));
  }

  toggleFaq(index: number): void {
    this.expandedFaqIndex = this.expandedFaqIndex === index ? null : index;
  }

  featureTab: 'budgets' | 'expenses' | 'approvals' | 'reports' | 'notifications' = 'budgets';

}
