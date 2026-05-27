import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { TeamsFacade } from '../../../../../core/facades/teams.facade';
import { Team } from '../../../../../models/teams/teams.model';
import { PageHeaderComponent } from '../../../general/page-header/page-header.component';
import { PageSectionComponent } from '../../../general/page-section/page-section.component';
import { TeamCreateComponent } from './teams-manage/team-create/team-create.component';
import { TeamListComponent } from './teams-manage/team-list/team-list.component';

@Component({
  selector: 'app-teams-management',
  standalone: true,
  templateUrl: './teams-management.component.html',
  styleUrls: ['./teams-management.component.scss'],
  imports: [
    CommonModule,
    TranslateModule,
    TeamListComponent,
    NgbPaginationModule,
    TeamCreateComponent,
    PageHeaderComponent,
    PageSectionComponent,
  ],
})
export class TeamsManagementComponent implements OnInit {
  teams$!: Observable<Team[]>;
  createTeamsVisible: boolean = false;

  constructor(private teamsFacade: TeamsFacade) {
    this.teamsFacade.loadTeams();
  }

  ngOnInit(): void {
    this.teams$ = this.teamsFacade.teams$;
  }

  toggleCreateTeamsComponent(): void {
    this.createTeamsVisible = !this.createTeamsVisible;
  }
}
