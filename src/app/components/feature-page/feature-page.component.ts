import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MarketingNavComponent } from '../marketing-nav/marketing-nav.component';

@Component({
  selector: 'app-feature-page',
  standalone: true,
  imports: [CommonModule, RouterModule, MarketingNavComponent],
  templateUrl: './feature-page.component.html',
  styleUrls: ['./feature-page.component.css']
})
export class FeaturePageComponent {
  features = [
    { icon: '👥', title: 'User Management', description: 'Role-based access for Employees, Managers, and Admins.' },
    { icon: '📋', title: 'Budget Planning', description: 'Department and project-level budget allocation.' },
    { icon: '✍️', title: 'Expense Logging & Approval', description: 'Transparent expense submission and approval workflow.' },
    { icon: '📊', title: 'Analytics & Reports', description: 'Real-time budget utilization and insights.' },
    { icon: '🔔', title: 'In-app Notifications', description: 'Alerts for approvals and budget thresholds.' }
  ];
}
