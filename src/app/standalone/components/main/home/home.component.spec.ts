import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { BehaviorSubject, firstValueFrom, Observable, of } from 'rxjs';
import { ArticlesFacade } from '../../../../core/facades/articles.facade';
import { RacesFacade } from '../../../../core/facades/races.facade';
import { TeamsFacade } from '../../../../core/facades/teams.facade';
import { Articles } from '../../../../models/articles/articles.model';
import { Race } from '../../../../models/races/races.model';
import { Team } from '../../../../models/teams/teams.model';
import { ArticleListComponent } from './article-list/article-list.component';
import { HomeComponent } from './home.component';
import { HomeRegistrationComponent } from './registration/home-registration.component';

@Component({
  selector: 'app-article-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class ArticleListStubComponent {
  articles$ = input<Observable<Articles[]>>();
}

@Component({
  selector: 'app-home-registration',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class HomeRegistrationStubComponent {
  race = input<Race>();
}

describe('HomeComponent', () => {
  const race: Race = { id: 'race-2026', year: 2026, day: '20.10.', status: 'READY_TO_START' };
  const article: Articles = {
    id: 'article-1',
    headline_de: 'Anmeldung geöffnet',
    headline_en: 'Registration open',
    description_de: 'Jetzt anmelden',
    description_en: 'Register now',
    creationDate: new Date(2026, 2, 15),
  };

  let fixture: ComponentFixture<HomeComponent>;
  let articlesFacade: jasmine.SpyObj<ArticlesFacade>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let teamsFacade: jasmine.SpyObj<TeamsFacade>;
  let currentRace$: BehaviorSubject<Race | undefined>;
  let registeredTeams$: BehaviorSubject<Team[]>;

  beforeEach(async () => {
    currentRace$ = new BehaviorSubject<Race | undefined>(undefined);
    registeredTeams$ = new BehaviorSubject<Team[]>([]);
    articlesFacade = jasmine.createSpyObj<ArticlesFacade>('ArticlesFacade', ['loadArticles'], {
      articles$: of([article]),
    });
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['loadRaces'], {
      currentRace$: currentRace$.asObservable(),
    });
    teamsFacade = jasmine.createSpyObj<TeamsFacade>('TeamsFacade', ['loadTeams'], {
      registeredTeams$: registeredTeams$.asObservable(),
    });

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        { provide: ArticlesFacade, useValue: articlesFacade },
        { provide: RacesFacade, useValue: racesFacade },
        { provide: TeamsFacade, useValue: teamsFacade },
      ],
    })
      .overrideComponent(HomeComponent, {
        remove: { imports: [ArticleListComponent, HomeRegistrationComponent] },
        add: { imports: [ArticleListStubComponent, HomeRegistrationStubComponent] },
      })
      .compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', { 'general.month.6': 'Juni', 'general.month.10': 'Oktober' });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(HomeComponent);
  });

  function render(currentRace?: Race, teams: Team[] = []): HTMLElement {
    currentRace$.next(currentRace);
    registeredTeams$.next(teams);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function team(id: string): Team {
    return { id, name: `Team ${id}`, club: 'JKRV', registered: 'true' };
  }

  function bottomSlots(element: HTMLElement): string[] {
    return Array.from(element.querySelectorAll('.bottom-content .slot')).map(
      slot => `${slot.querySelector('.number')?.textContent}|${slot.querySelector('.description')?.textContent}`
    );
  }

  function registration(): HomeRegistrationStubComponent | undefined {
    return fixture.debugElement.query(By.directive(HomeRegistrationStubComponent))?.componentInstance;
  }

  it('should load the articles, races and teams', () => {
    expect(articlesFacade.loadArticles).toHaveBeenCalledTimes(1);
    expect(racesFacade.loadRaces).toHaveBeenCalledTimes(1);
    expect(teamsFacade.loadTeams).toHaveBeenCalledTimes(1);
  });

  describe('current race', () => {
    it('should show the date of the race with translated month', () => {
      const element = render(race);

      expect(element.querySelector('.highlight-date')?.textContent).toBe('20. Oktober 2026');
    });

    it('should translate months with a leading zero', () => {
      const element = render({ ...race, day: '06.06.' });

      expect(element.querySelector('.highlight-date')?.textContent).toBe('06. Juni 2026');
    });

    it('should show the registration for the current race', () => {
      render(race);

      expect(registration()?.race()).toEqual(race);
    });

    it('should show the race date in the key figures', () => {
      expect(bottomSlots(render(race))).toContain('20.10.2026|general.date');
    });

    it('should hide the race information without current race', () => {
      const element = render();

      expect(element.querySelector('.highlight-date')).toBeNull();
      expect(registration()).toBeUndefined();
      expect(bottomSlots(element)).toEqual(['2009|general.founded', 'SEZ Kloster|general.event-location']);
    });

    it('should follow changes of the current race', () => {
      const element = render();

      render(race);

      expect(element.querySelector('.highlight-date')?.textContent).toBe('20. Oktober 2026');
    });
  });

  describe('participants', () => {
    it('should show the number of registered teams', () => {
      expect(bottomSlots(render(undefined, [team('1'), team('2'), team('3')]))).toContain(
        '3|race.tender.participants.label'
      );
    });

    it('should hide the number of participants without registered teams', () => {
      expect(render(undefined, []).querySelectorAll('.bottom-content .slot').length).toBe(2);
    });
  });

  it('should pass the articles to the article list', async () => {
    render();

    const list: ArticleListStubComponent = fixture.debugElement.query(
      By.directive(ArticleListStubComponent)
    ).componentInstance;

    expect(await firstValueFrom(list.articles$() ?? of([]))).toEqual([article]);
  });

  it('should link the imprint and the privacy policy', () => {
    const links = Array.from(render().querySelectorAll<HTMLAnchorElement>('.home-footer-links a'));

    expect(links.map(link => link.getAttribute('href'))).toEqual(['/imprint', '/privacy-policy']);
    expect(links.map(link => link.textContent)).toEqual(['general.imprint.link', 'general.privacy-policy.link']);
  });
});
