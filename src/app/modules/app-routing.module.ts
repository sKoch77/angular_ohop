import { NgModule } from '@angular/core';
import { ResultsComponent } from '../components/results/results.component';
import { RouterModule, Routes } from '@angular/router';
import { AccommodationsComponent } from '../components/accommodations/accommodations.component';
import { PicturesComponent } from '../components/pictures/pictures.component';
import { CommonModule } from '@angular/common';
import { PageNotFoundComponent } from '../components/page-not-found/page-not-found.component';
import { homeRedirectGuard } from '../core/guards/home-redirect.guard';
import { WelcomeComponent } from '../components/home/welcome/welcome.component';

const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'results', component: ResultsComponent },
  { path: 'pictures', component: PicturesComponent },
  { path: 'accommodations', component: AccommodationsComponent },
  {
    path: 'users',
    loadChildren: () => import('../components/users/users-page.module').then(m => m.UsersPageModule),
  },
  {
    path: 'home',
    loadChildren: () => import('../components/home/home-page.module').then(m => m.HomePageModule),
    canActivateChild: [homeRedirectGuard],
  },
  {
    path: 'welcome',
    component: WelcomeComponent,
  },
  { path: '**', component: PageNotFoundComponent },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      paramsInheritanceStrategy: 'always',
      scrollPositionRestoration: 'enabled',
      initialNavigation: 'enabledBlocking',
      anchorScrolling: 'enabled',
    }),
    CommonModule,
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
