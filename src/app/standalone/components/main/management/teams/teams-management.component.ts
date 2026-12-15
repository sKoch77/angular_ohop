import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { TeamsFacade } from '../../../../../core/facades/teams.facade';
import { Team } from '../../../../../models/teams/teams.model';
import { PageHeaderComponent } from '../../../general/page-header/page-header.component';
import { PageSectionComponent } from '../../../general/page-section/page-section.component';
import { TeamCreateComponent } from './teams-manage/team-create/team-create.component';
import { TeamListComponent } from './teams-manage/team-list/team-list.component';

@Component({
  selector: 'app-teams-management',
  templateUrl: './teams-management.component.html',
  styleUrls: ['./teams-management.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe, TeamListComponent, TeamCreateComponent, PageHeaderComponent, PageSectionComponent],
})
export class TeamsManagementComponent implements OnInit {
  private teamsFacade = inject(TeamsFacade);

  teams$!: Observable<Team[]>;
  createTeamsVisible: boolean = false;

  constructor() {
    this.teamsFacade.loadTeams();
  }

  ngOnInit(): void {
    this.teams$ = this.teamsFacade.teams$;
  }

  toggleCreateTeamsComponent(): void {
    this.createTeamsVisible = !this.createTeamsVisible;
  }
}
