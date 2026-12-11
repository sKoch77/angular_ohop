import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, HostListener, inject, Input, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { combineLatest, distinctUntilChanged, filter, of, switchMap } from 'rxjs';
import { AuthFacade } from '../../../../../../../core/facades/auth.facade';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { TeamStatistics } from '../../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../../models/teams/teams.model';

@Component({
  selector: 'app-teams-tile',
  templateUrl: './teams-tile.component.html',
  styleUrls: ['./teams-tile.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Default,
  imports: [CommonModule, RouterLink, TranslateModule],
})
export class TeamsTileComponent implements OnInit {
  @Input() team!: Team;
  @Input() position!: number;
  @Input() teamStatistics!: TeamStatistics[];
  statistics: TeamStatistics | null = null;
  yearOfLastRace: string = '';
  placeOfLastRace: number = 0;
  userId!: string;
  isAlreadyRegistered: boolean = false;
  linkDisabled: boolean = true;
  isSmallScreen: boolean = this.checkIsSmallScreen();

  private destroyRef = inject(DestroyRef);

  constructor(
    private authFacade: AuthFacade,
    private racesFacade: RacesFacade
  ) {}

  beautifyName(teamStatistics: TeamStatistics | undefined): string {
    const bestRanking = teamStatistics?.bestRanking;
    if (bestRanking) {
      return bestRanking.rank.toString() + ' (' + bestRanking.years.join(', ') + ')';
    }
    return '0';
  }

  ngOnInit(): void {
    if (this.teamStatistics) {
      if (this.teamStatistics.length) {
        this.statistics = this.getTeamStatistics(this.team);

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
    return this.team && this.team.name !== 'empty';
  }

  getTeamStatistics(team: Team) {
    if (this.teamStatistics) {
      return this.teamStatistics.find(stat => stat.teamId === team.id) || null;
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
