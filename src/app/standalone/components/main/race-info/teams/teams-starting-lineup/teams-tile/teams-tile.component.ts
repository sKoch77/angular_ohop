import { DecimalPipe, NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, HostListener, inject, OnInit, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { combineLatest, distinctUntilChanged, filter, of, switchMap } from 'rxjs';
import { AuthFacade } from '../../../../../../../core/facades/auth.facade';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { TeamStatistics } from '../../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../../models/teams/teams.model';

@Component({
  selector: 'app-teams-tile',
  templateUrl: './teams-tile.component.html',
  styleUrls: ['./teams-tile.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [DecimalPipe, NgClass, RouterLink, TranslatePipe],
})
export class TeamsTileComponent implements OnInit {
  private authFacade = inject(AuthFacade);
  private racesFacade = inject(RacesFacade);

  readonly team = input.required<Team>();
  readonly position = input.required<number>();
  readonly teamStatistics = input.required<TeamStatistics[]>();
  statistics: TeamStatistics | null = null;
  yearOfLastRace: string = '';
  placeOfLastRace: number = 0;
  userId!: string;
  isAlreadyRegistered: boolean = false;
  linkDisabled: boolean = true;
  isSmallScreen: boolean = this.checkIsSmallScreen();

  private destroyRef = inject(DestroyRef);

  beautifyName(teamStatistics: TeamStatistics | undefined): string {
    const bestRanking = teamStatistics?.bestRanking;
    if (bestRanking) {
      return bestRanking.rank.toString() + ' (' + bestRanking.years.join(', ') + ')';
    }
    return '0';
  }

  ngOnInit(): void {
    const teamStatistics = this.teamStatistics();
    if (teamStatistics) {
      if (teamStatistics.length) {
        this.statistics = this.getTeamStatistics(this.team());

        if (this.statistics) {
          this.yearOfLastRace = this.statistics.places[this.statistics.places.length - 1].year;
          this.placeOfLastRace = this.statistics.places[this.statistics.places.length - 1].place;
        }
      }
    }
    this.authFacade.user$
      .pipe(
        distinctUntilChanged(),
        filter(user => !!user && !!user.id),
        switchMap(user => combineLatest([of(user), this.racesFacade.raceRegistration$(user!.id!)])),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(([user, raceRegistration]) => {
        this.userId = user?.id || '';
        this.isAlreadyRegistered = !!raceRegistration;
        this.setLinkDisabledPropertyValue();
      });
  }

  isRegisteredTeam(): boolean {
    const team = this.team();
    return team && team.name !== 'empty';
  }

  getTeamStatistics(team: Team) {
    const teamStatistics = this.teamStatistics();
    if (teamStatistics) {
      return teamStatistics.find(stat => stat.teamId === team.id) || null;
    }
    return null;
  }

  setLinkDisabledPropertyValue() {
    this.linkDisabled = !this.userId || this.isAlreadyRegistered;
  }

  @HostListener('window:resize')
  onResize() {
    this.isSmallScreen = this.checkIsSmallScreen();
  }

  private checkIsSmallScreen(): boolean {
    return window.innerWidth <= 765;
  }
}
