import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const requiredRoles = route.data?.['roles'] as string[];

  if (!requiredRoles || requiredRoles.length === 0) {
    return true;
  }

  if (authService.hasRole(requiredRoles)) {
    return true;
  }

  // Redirect to user's role-specific dashboard when they don't have access
  const user = authService.getCurrentUser();
  if (user) {
    switch (user.role) {
      case 'Admin': router.navigate(['/admin']); break;
      case 'Manager': router.navigate(['/manager']); break;
      case 'Employee':
      default: router.navigate(['/employee']); break;
    }
  } else {
    router.navigate(['/login']);
  }
  return false;
};
