import { RouterModule, Routes } from '@angular/router';
import { UsersPageComponent } from './users-page.component';
import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/modules/shared.module';
import { BrowserModule } from '@angular/platform-browser';
import { UsersListComponent } from './users-list/users-list.component';
import { UsersUpdateComponent } from './users-create/users-update.component';

const usersPageRoutes: Routes = [{ path: 'users', component: UsersPageComponent }];

@NgModule({
  imports: [SharedModule, BrowserModule, RouterModule.forChild(usersPageRoutes)],
  declarations: [UsersListComponent, UsersUpdateComponent, UsersPageComponent],
  exports: [UsersPageComponent],
})
export class UsersPageModule {}
