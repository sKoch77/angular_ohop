import { HomePageComponent } from './home-page.component';
import { JourneyComponent } from './journey/journey.component';
import { NewsComponent } from './news/news.component';
import { ProgramComponent } from './program/program.component';
import { TeamsComponent } from './teams/teams.component';
import { TenderComponent } from './tender/tender.component';
import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/modules/shared.module';
import { TranslateModule } from '@ngx-translate/core';
import { RouterModule, Routes } from '@angular/router';
import {} from './welcome/welcome.component';

const homePageRoutes: Routes = [
  {
    path: '',
    component: HomePageComponent,
  },
];

@NgModule({
  imports: [TranslateModule, RouterModule.forChild(homePageRoutes), SharedModule, TranslateModule],
  declarations: [HomePageComponent, JourneyComponent, NewsComponent, ProgramComponent, TeamsComponent, TenderComponent],
})
export class HomePageModule {}
