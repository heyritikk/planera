import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MarketingNavComponent } from '../marketing-nav/marketing-nav.component';

@Component({
  selector: 'app-pricing-page',
  standalone: true,
  imports: [CommonModule, RouterModule, MarketingNavComponent],
  templateUrl: './pricing-page.component.html',
  styleUrls: ['./pricing-page.component.css']
})
export class PricingPageComponent {
  plans = [
    { name: 'Starter', price: 'Free', period: 'forever', features: ['Up to 5 users', 'Basic budgets', 'Email support'], cta: 'Get Started' },
    { name: 'Team', price: '$29', period: '/month', features: ['Up to 25 users', 'Unlimited budgets', 'Priority support', 'Reports'], cta: 'Start Trial', highlighted: true },
    { name: 'Enterprise', price: 'Custom', period: '', features: ['Unlimited users', 'SSO & API', 'Dedicated support', 'Custom integrations'], cta: 'Contact Sales' }
  ];
}
