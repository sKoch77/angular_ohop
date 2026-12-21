import { Routes } from '@angular/router';
import { NotFoundComponent } from './standalone/components/general/not-found.component';
import { roleGuard } from './core/guards/auth.guard';

export const ROUTES: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'home',
    loadComponent: () => import('./standalone/components/main/home/home.component').then(c => c.HomeComponent),
  },
  {
    path: 'monitoring',
    loadComponent: () =>
      import('./standalone/components/main/management/monitoring/monitoring.component').then(
        c => c.MonitoringComponent
      ),
    canActivate: [roleGuard('admin', 'member')],
  },
  {
    path: 'accommodations-management',
    loadComponent: () =>
      import('./standalone/components/main/management/accommodations/accommodations-management.component').then(
        c => c.AccommodationsManagementComponent
      ),
    canActivate: [roleGuard('admin')],
  },
  {
    path: 'users-management',
    loadComponent: () =>
      import('./standalone/components/main/management/users/users-management.component').then(
        c => c.UsersManagementComponent
      ),
    canActivate: [roleGuard('admin')],
  },
  {
    path: 'races-management',
    loadComponent: () =>
      import('./standalone/components/main/management/races/races-management.component').then(
        c => c.RacesManagementComponent
      ),
    canActivate: [roleGuard('admin')],
  },
  {
    path: 'teams-management',
    loadComponent: () =>
      import('./standalone/components/main/management/teams/teams-management.component').then(
        c => c.TeamsManagementComponent
      ),
    canActivate: [roleGuard('admin')],
  },
  {
    path: 'news-management',
    loadComponent: () =>
      import('./standalone/components/main/management/articles/articles-management.component').then(
        c => c.ArticlesManagementComponent
      ),
    canActivate: [roleGuard('admin')],
  },
  {
    path: 'planning-management',
    loadComponent: () =>
      import('./standalone/components/main/management/planning/planning-management.component').then(
        c => c.PlanningManagementComponent
      ),
    canActivate: [roleGuard('admin', 'member')],
  },
  {
    path: 'results',
    loadComponent: () =>
      import('./standalone/components/main/results/overview/results-overview.component').then(
        c => c.ResultsOverviewComponent
      ),
  },
  {
    path: 'statistics',
    loadComponent: () =>
      import('./standalone/components/main/results/statistics/results-statistics.component').then(
        c => c.ResultsStatisticsComponent
      ),
  },
  {
    path: 'race-info',
    loadComponent: () =>
      import('./standalone/components/main/race-info/organizational/organizational.component').then(
        c => c.OrganizationalComponent
      ),
  },
  {
    path: 'registration',
    loadComponent: () =>
      import('./standalone/components/main/race-info/organizational/organizational.component').then(
        c => c.OrganizationalComponent
      ),
  },
  {
    path: 'teams',
    loadComponent: () =>
      import('./standalone/components/main/race-info/teams/teams.component').then(c => c.TeamsComponent),
  },
  {
    path: 'organizational',
    loadComponent: () =>
      import('./standalone/components/main/race-info/organizational/organizational.component').then(
        c => c.OrganizationalComponent
      ),
  },
  {
    path: 'journey',
    loadComponent: () =>
      import('./standalone/components/main/race-info/organizational/journey/journey.component').then(
        c => c.JourneyComponent
      ),
  },
  {
    path: 'rules',
    loadComponent: () =>
      import('./standalone/components/main/race-info/organizational/rules/rules.component').then(c => c.RulesComponent),
  },
  {
    path: 'accommodations',
    loadComponent: () =>
      import('./standalone/components/main/accommodations/accommodations.component').then(
        c => c.AccommodationsComponent
      ),
  },
  {
    path: 'guestbook',
    loadComponent: () =>
      import('./standalone/components/main/content/guest-book/guest-book-main.component').then(
        c => c.GuestBookMainComponent
      ),
  },
  {
    path: 'paddle-market',
    loadComponent: () =>
      import('./standalone/components/main/content/paddle-market/paddle-market-main.component').then(
        c => c.PaddleMarketMainComponent
      ),
  },
  {
    path: 'imprint',
    loadComponent: () => import('./standalone/components/main/imprint/imprint.component').then(c => c.ImprintComponent),
  },
  {
    path: 'privacy-policy',
    loadComponent: () =>
      import('./standalone/components/main/privacy-policy/privacy-policy.component').then(
        c => c.PrivacyPolicyComponent
      ),
  },
  { path: '**', title: '404 - Page not found!', component: NotFoundComponent },
];
