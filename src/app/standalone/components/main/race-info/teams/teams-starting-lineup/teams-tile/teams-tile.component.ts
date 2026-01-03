import { ChangeDetectionStrategy, Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { Team } from '../../../../../../../models/teams/teams.model';
import { TranslateModule } from '@ngx-translate/core';
import { TeamStatistics } from '../../../../../../../models/statistics/teams/team-statistics.model';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Race } from '../../../../../../../models/races/races.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-teams-tile',
  templateUrl: './teams-tile.component.html',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Default,
  imports: [CommonModule, TranslateModule],
})
export class TeamsTileComponent implements OnInit {
  @Input() team!: Team;
  @Input() isFirstLine: boolean = true;
  @Input() teamStatistics!: TeamStatistics[];
  statistics: TeamStatistics | null = null;
  yearOfLastRace: string = '';
  placeOfLastRace: number = 0;
  races: Race[] = [];

  private destroyRef = inject(DestroyRef);

  constructor(private racesFacade: RacesFacade) {}

  beautifyName(teamStatistics: TeamStatistics | undefined): string {
    const bestRanking = teamStatistics?.bestRanking;
    if (bestRanking) {
      return bestRanking.rank.toString() + ' (' + bestRanking.years.join(', ') + ')';
    }
    return '-';
  }

  ngOnInit(): void {
    if (this.teamStatistics) {
      this.racesFacade.races$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(races => {
        this.races = races;
      });
      if (this.teamStatistics.length) {
        this.statistics = this.getTeamStatistics(this.team);

        if (this.statistics) {
          this.yearOfLastRace = this.statistics.places[this.statistics.places.length - 1].year;
          this.placeOfLastRace = this.statistics.places[this.statistics.places.length - 1].place;
        }
      }
    }
  }

  isRegisteredTeam(): boolean {
    return this.team && this.team.name !== 'empty';
  }

  getTeamStatistics(team: Team) {
    if (this.teamStatistics) {
      return this.teamStatistics.find(stat => stat.teamId === team.id) || null;
    }
    return null;
  }

  getRow() {
    return this.isFirstLine ? 1 : 2;
  }
}
