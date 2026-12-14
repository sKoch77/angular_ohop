import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit, input } from '@angular/core';

import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../models/teams/teams.model';
import { TeamsTileComponent } from './teams-tile/teams-tile.component';

@Component({
  selector: 'app-teams-starting-lineup',
  templateUrl: './teams-starting-lineup.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TeamsTileComponent, CommonModule, TranslatePipe],
})
export class TeamsStartingLineupComponent implements OnInit {
  private readonly EMPTY_TEAM: Team = {
    id: '',
    name: 'empty',
    coefficient: 0,
    registered: 'false',
    club: '',
  };

  readonly teams$ = input.required<Observable<Team[]>>();
  readonly teamStatistics$ = input.required<Observable<TeamStatistics[]>>();
  firstLineTeams: Team[] = [];
  secondLineTeams: Team[] = [];
  filteredTeams: Team[] = [];

  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.teams$()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(teams => {
        if (teams && teams.length) {
          this.filteredTeams = teams
            .filter(team => team.registered?.toString() === 'true')
            .sort((a, b) => {
              return (b.coefficient ?? 0) - (a.coefficient ?? 0);
            });
          this.firstLineTeams = this.filteredTeams.slice(0, 10);
          this.secondLineTeams = this.filteredTeams.slice(10);

          if (this.firstLineTeams.length <= 10) {
            const openPlaces = 10 - this.firstLineTeams.length;
            for (let i = 0; i < openPlaces; i++) {
              this.firstLineTeams.push(this.EMPTY_TEAM);
            }
          }
          if (this.secondLineTeams.length <= 10) {
            const openPlaces = 10 - this.secondLineTeams.length;
            for (let i = 0; i < openPlaces; i++) {
              this.secondLineTeams.push(this.EMPTY_TEAM);
            }
          }
        }
      });
  }
}
