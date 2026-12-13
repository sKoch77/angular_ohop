import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { AuthFacade } from '../../../../../../../core/facades/auth.facade';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { RaceRegistration } from '../../../../../../../models/race-registrations/race-registrations.model';
import { TeamStatistics } from '../../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../../models/teams/teams.model';
import { User } from '../../../../../../../models/users/users.model';
import { TeamsTileComponent } from './teams-tile.component';

describe('TeamsTileComponent', () => {
  const team: Team = {
    id: 'team-1',
    name: 'Wasserratten',
    club: 'WSV Saalburg',
    registered: 'true',
    coefficient: 12.345,
    homepage: 'https://wasserratten.example',
  };
  const emptyTeam: Team = { id: '', name: 'empty', club: '', registered: 'false', coefficient: 0 };
  const statistics: TeamStatistics = {
    teamId: 'team-1',
    participation: 4,
    drivenDistance: 42,
    averageRank: 3,
    bestRanking: { rank: '1', years: ['2022', '2023'] },
    places: [
      { year: '2023', place: 1, averageSpeed: 10 },
      { year: '2024', place: 3, averageSpeed: 9 },
    ],
  };
  const user: User = { id: 'user-1', username: 'anna', isAdmin: false, isMember: false };
  const registration: RaceRegistration = {
    teamName: 'Wasserratten',
    teamLeader: 'Anna Ruder',
    contact: 'anna@example.com',
    status: 'NEW',
    userId: 'user-1',
  };

  let fixture: ComponentFixture<TeamsTileComponent>;
  let user$: BehaviorSubject<User | undefined>;
  let registration$: BehaviorSubject<RaceRegistration | undefined>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;

  beforeEach(async () => {
    user$ = new BehaviorSubject<User | undefined>(undefined);
    registration$ = new BehaviorSubject<RaceRegistration | undefined>(undefined);
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['raceRegistration$']);
    racesFacade.raceRegistration$.and.returnValue(registration$.asObservable());

    await TestBed.configureTestingModule({
      imports: [TeamsTileComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        { provide: AuthFacade, useValue: { user$: user$.asObservable() } },
        { provide: RacesFacade, useValue: racesFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TeamsTileComponent);
  });

  function render(tileTeam: Team, teamStatistics: TeamStatistics[] = [statistics], position = 2): HTMLElement {
    fixture.componentRef.setInput('team', tileTeam);
    fixture.componentRef.setInput('teamStatistics', teamStatistics);
    fixture.componentRef.setInput('position', position);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function statisticEntries(element: HTMLElement): string[] {
    return Array.from(element.querySelectorAll('ul > li:not(:last-child), .stats-row > span')).map(
      entry => entry.textContent?.replace(/\s+/g, ' ').trim() ?? ''
    );
  }

  describe('registered team', () => {
    it('should show name, club and position of the team', () => {
      const element = render(team);

      expect(element.querySelector('h5')?.textContent).toBe('Wasserratten');
      expect(element.querySelector('h5 + span')?.textContent).toBe('WSV Saalburg');
      expect(element.querySelector('.position-text')?.textContent).toBe('general.position: 2');
      expect(element.querySelector('.position-circle')?.textContent).toBe('2');
    });

    it('should link the homepage of the team in a new tab', () => {
      const link = render(team).querySelector<HTMLAnchorElement>('.position-slot a');

      expect(link?.getAttribute('href')).toBe('https://wasserratten.example');
      expect(link?.target).toBe('_blank');
      expect(link?.textContent).toBe('teams.homepage');
    });

    it('should not show a homepage link without homepage', () => {
      expect(render({ ...team, homepage: undefined }).querySelector('.position-slot a')).toBeNull();
    });

    it('should show the statistics of the team', () => {
      expect(statisticEntries(render(team))).toEqual([
        'teams.participations: 4',
        'teams.bestPlace: 1 (2022, 2023)',
        'teams.place.lastRace(2024): 3',
        'teams.coefficient: 12.35',
      ]);
    });

    it('should show default values for a team without statistics', () => {
      const element = render({ ...team, coefficient: undefined }, [{ ...statistics, teamId: 'other-team' }]);

      expect(statisticEntries(element)).toEqual([
        'teams.participations: 0',
        'teams.bestPlace: 0',
        'teams.place.lastRace: 0',
        'teams.coefficient: 0',
      ]);
    });

    it('should show default values when no statistics exist at all', () => {
      expect(statisticEntries(render(team, []))).toEqual([
        'teams.participations: 0',
        'teams.bestPlace: 0',
        'teams.place.lastRace: 0',
        'teams.coefficient: 12.35',
      ]);
    });

    it('should use a flexible height on small screens', () => {
      const element = render(team);
      spyOnProperty(window, 'innerWidth').and.returnValue(500);

      window.dispatchEvent(new Event('resize'));
      fixture.detectChanges();

      expect(element.querySelector('.position-slot')?.classList).toContain('flex-height');
    });

    it('should use the default height on large screens', () => {
      const element = render(team);
      spyOnProperty(window, 'innerWidth').and.returnValue(1200);

      window.dispatchEvent(new Event('resize'));
      fixture.detectChanges();

      expect(element.querySelector('.position-slot')?.classList).not.toContain('flex-height');
    });
  });

  describe('free starting position', () => {
    function registrationLink(element: HTMLElement): HTMLAnchorElement {
      return element.querySelector('.registration-button-container a') as HTMLAnchorElement;
    }

    it('should show a placeholder instead of team details', () => {
      const element = render(emptyTeam);

      expect(element.querySelector('.position-slot')).toBeNull();
      expect(element.querySelector('.position-slot-empty h4')?.textContent).toBe('teams.starting-position.placeholder');
    });

    it('should disable the online registration for anonymous users', () => {
      const link = registrationLink(render(emptyTeam));

      expect(link.classList).toContain('disabled');
      expect(link.hasAttribute('href')).toBeFalse();
      expect(link.querySelector('.link-text-secondary')?.textContent?.trim()).toBe(
        'race.registration.button.online.disabled'
      );
      expect(racesFacade.raceRegistration$).not.toHaveBeenCalled();
    });

    it('should link logged in users without registration to the registration form', () => {
      user$.next(user);

      const link = registrationLink(render(emptyTeam));

      expect(racesFacade.raceRegistration$).toHaveBeenCalledOnceWith('user-1');
      expect(link.classList).not.toContain('disabled');
      expect(link.getAttribute('href')).toBe('/race-info?openForm=true&id=user-1#registration-section');
    });

    it('should disable the online registration for already registered users', () => {
      registration$.next(registration);
      user$.next(user);

      const link = registrationLink(render(emptyTeam));

      expect(link.classList).toContain('disabled');
      expect(link.querySelector('.link-text-secondary')?.textContent?.trim()).toBe(
        'race.registration.button.online.already-registered'
      );
    });

    it('should enable the online registration after a later login', () => {
      const element = render(emptyTeam);

      user$.next(user);
      fixture.detectChanges();

      expect(registrationLink(element).classList).not.toContain('disabled');
    });

    it('should disable the online registration when the registration is loaded after the login', () => {
      user$.next(user);
      const element = render(emptyTeam);

      registration$.next(registration);
      fixture.detectChanges();

      expect(registrationLink(element).classList).toContain('disabled');
      expect(registrationLink(element).querySelector('.link-text-secondary')?.textContent?.trim()).toBe(
        'race.registration.button.online.already-registered'
      );
    });
  });
});
