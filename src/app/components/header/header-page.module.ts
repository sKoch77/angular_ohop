import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/modules/shared.module';
import { HeaderPageComponent } from './header-page.component';
import { BrowserModule } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageSwitchComponent } from './language-switch/language-switch.component';
import { RouterModule, Routes } from '@angular/router';
import { HomePageComponent } from '../home/home-page.component';
import { LoginComponent } from './login/login.component';

const homePageRoutes: Routes = [{ path: 'home', component: HomePageComponent }];

@NgModule({
  imports: [SharedModule, BrowserModule, TranslateModule.forRoot(), RouterModule.forChild(homePageRoutes)],
  declarations: [HeaderPageComponent, LanguageSwitchComponent, LoginComponent],
  exports: [HeaderPageComponent],
})
export class HeaderPageModule {}
