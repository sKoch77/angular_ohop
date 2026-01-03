import { ChangeDetectionStrategy, Component, DestroyRef, inject, Input, OnInit } from '@angular/core';

import { Team } from '../../../../../../models/teams/teams.model';
import { TeamsTileComponent } from './teams-tile/teams-tile.component';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { InfoComponent } from '../../../../general/info/info.component';

@Component({
  selector: 'app-teams-starting-lineup',
  templateUrl: './teams-starting-lineup.component.html',
  styleUrls: ['./teams-starting-lineup.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Default,
  imports: [InfoComponent, TeamsTileComponent, CommonModule, TranslateModule],
})
export class TeamsStartingLineupComponent implements OnInit {
  private readonly EMPTY_TEAM: Team = {
    id: '',
    name: 'empty',
    coefficient: 0,
    registered: 'false',
    club: '',
  };

  @Input() teams$!: Observable<Team[]>;
  @Input() teamStatistics$!: Observable<TeamStatistics[]>;
  firstLineTeams: Team[] = [];
  secondLineTeams: Team[] = [];
  filteredTeams: Team[] = [];

  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.teams$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(teams => {
      if (teams && teams.length) {
        this.filteredTeams = teams
          .filter(team => team.registered?.toString() === 'true')
          .sort((a, b) => {
            return (b.coefficient ?? 0) - (a.coefficient ?? 0);
          });
        this.firstLineTeams = this.filteredTeams.slice(0, 9);
        this.secondLineTeams = this.filteredTeams.slice(9);

        if (this.firstLineTeams.length < 10) {
          const openPlaces = 10 - this.firstLineTeams.length;
          for (let i = 0; i < openPlaces; i++) {
            this.firstLineTeams.push(this.EMPTY_TEAM);
          }
        }
        if (this.secondLineTeams.length < 10) {
          const openPlaces = 10 - this.secondLineTeams.length;
          for (let i = 0; i < openPlaces; i++) {
            this.secondLineTeams.push(this.EMPTY_TEAM);
          }
        }
      }
    });
  }
}
