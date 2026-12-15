import { Component, DestroyRef, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Articles } from '../../../../models/articles/articles.model';
import { ArticlesFacade } from '../../../../core/facades/articles.facade';
import { HomeRegistrationComponent } from './registration/home-registration.component';
import { ArticleListComponent } from './article-list/article-list.component';
import { RacesFacade } from '../../../../core/facades/races.facade';
import { Race } from '../../../../models/races/races.model';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TeamsFacade } from '../../../../core/facades/teams.facade';

@Component({
  selector: 'app-home',
  styleUrls: ['./home.component.scss'],
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, RouterLink, TranslatePipe, ArticleListComponent, HomeRegistrationComponent],
})
export class HomeComponent implements OnInit {
  private articlesFacade = inject(ArticlesFacade);
  private racesFacade = inject(RacesFacade);
  private teamsFacade = inject(TeamsFacade);
  private translateService = inject(TranslateService);
  private destroyRef = inject(DestroyRef);

  articles$!: Observable<Articles[]>;
  race!: Race | undefined;
  attendees$!: Observable<number | undefined>;

  constructor() {
    this.articlesFacade.loadArticles();
    this.racesFacade.loadRaces();
    this.teamsFacade.loadTeams();
  }

  ngOnInit(): void {
    this.articles$ = this.articlesFacade.articles$;
    this.racesFacade.currentRace$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(race => {
      this.race = race;
    });
    this.attendees$ = this.teamsFacade.registeredTeams$.pipe(map(teams => teams?.length));
  }

  getDate(date: string | undefined, year: string): string {
    if (!date) {
      return '';
    }
    const [day, month] = date.split('.'); // date format is "dd.MM."
    return day.concat('. ', this.translateService.instant(`general.month.${parseInt(month, 10)}`), ' ', year);
  }
}
