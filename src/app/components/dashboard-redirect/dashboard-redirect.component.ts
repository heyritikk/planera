import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard-redirect',
  standalone: true,
  template: '<p class="container">Redirecting...</p>'
})
export class DashboardRedirectComponent implements OnInit {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }
    switch (user.role) {
      case 'Admin':
        this.router.navigate(['/admin']);
        break;
      case 'Manager':
        this.router.navigate(['/manager']);
        break;
      case 'Employee':
      default:
        this.router.navigate(['/employee']);
        break;
    }
  }
}
