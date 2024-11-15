import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router } from '@angular/router';

export function homeRedirectGuard(route: ActivatedRouteSnapshot) {
  const router = inject(Router);

  const state = route.queryParamMap;
  if (state.keys.includes('test')) {
    router.navigate(['/welcome']);
    return false;
  }
  return true;
}
