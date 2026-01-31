import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService, User } from '../../services/auth.service';
import { AppLayoutComponent } from '../app-layout/app-layout.component';

export interface Notification {
  id: string;
  type: 'approval' | 'budget' | 'expense' | 'system';
  title: string;
  message: string;
  date: Date;
  read: boolean;
}

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, AppLayoutComponent],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css']
})
export class NotificationsComponent implements OnInit {
  currentUser: User | null = null;
  notifications: Notification[] = [];

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadNotifications();
  }

  loadNotifications(): void {
    const notificationsStr = localStorage.getItem('notifications');
    if (notificationsStr) {
      const stored = JSON.parse(notificationsStr);
      this.notifications = stored.map((n: any) => ({
        ...n,
        date: new Date(n.date)
      })).filter((n: Notification) => {
        // Filter by user role if needed
        return true;
      });
    } else {
      // Initialize with demo notifications
      this.initializeDemoNotifications();
    }
  }

  initializeDemoNotifications(): void {
    const demoNotifications: Notification[] = [
      {
        id: '1',
        type: 'approval',
        title: 'Expense Approval Required',
        message: 'You have 3 pending expenses waiting for approval',
        date: new Date(),
        read: false
      },
      {
        id: '2',
        type: 'budget',
        title: 'Budget Threshold Alert',
        message: 'Q1 Marketing Budget has reached 85% utilization',
        date: new Date(Date.now() - 86400000),
        read: false
      },
      {
        id: '3',
        type: 'expense',
        title: 'Expense Approved',
        message: 'Your expense submission for Office Supplies has been approved',
        date: new Date(Date.now() - 172800000),
        read: true
      }
    ];

    localStorage.setItem('notifications', JSON.stringify(demoNotifications));
    this.notifications = demoNotifications;
  }

  markAsRead(id: string): void {
    this.notifications = this.notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    );
    localStorage.setItem('notifications', JSON.stringify(this.notifications));
  }

  markAllAsRead(): void {
    this.notifications = this.notifications.map(n => ({ ...n, read: true }));
    localStorage.setItem('notifications', JSON.stringify(this.notifications));
  }

  deleteNotification(id: string): void {
    this.notifications = this.notifications.filter(n => n.id !== id);
    localStorage.setItem('notifications', JSON.stringify(this.notifications));
  }

  getNotificationIcon(type: string): string {
    switch (type) {
      case 'approval':
        return '✅';
      case 'budget':
        return '💰';
      case 'expense':
        return '✍️';
      case 'system':
        return '⚙️';
      default:
        return '🔔';
    }
  }

  getUnreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }
}
