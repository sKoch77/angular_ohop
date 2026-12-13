import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { RacesFacade } from '../../../../../core/facades/races.facade';
import { Member, RaceRegistration } from '../../../../../models/race-registrations/race-registrations.model';
import { Race } from '../../../../../models/races/races.model';
import { User } from '../../../../../models/users/users.model';
import { HomeRegistrationComponent } from './home-registration.component';

describe('HomeRegistrationComponent', () => {
  const race: Race = { id: 'race-2026', year: 2026, day: '20.05.', status: 'READY_TO_START' };
  const user: User = { id: 'user-1', username: 'max', isAdmin: false, isMember: false };
  const registration: RaceRegistration = {
    id: 'registration-1',
    teamName: 'Drachenkinder',
    teamLeader: 'Max',
    contact: 'max@example.com',
    status: 'NEW',
    userId: 'user-1',
  };

  function members(count: number, women: number): Member[] {
    return Array.from({ length: count }, (_, index) => ({
      firstName: `Paddler ${index}`,
      lastName: 'Muster',
      gender: index < women ? 'female' : 'male',
    }));
  }

  let fixture: ComponentFixture<HomeRegistrationComponent>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let user$: BehaviorSubject<User | undefined>;
  let raceRegistration$: BehaviorSubject<RaceRegistration | undefined>;

  beforeEach(async () => {
    user$ = new BehaviorSubject<User | undefined>(undefined);
    raceRegistration$ = new BehaviorSubject<RaceRegistration | undefined>(undefined);
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['loadRaceRegistration', 'raceRegistration$']);
    racesFacade.raceRegistration$.and.returnValue(raceRegistration$.asObservable());

    await TestBed.configureTestingModule({
      imports: [HomeRegistrationComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        { provide: AuthFacade, useValue: { user$: user$.asObservable() } },
        { provide: RacesFacade, useValue: racesFacade },
      ],
    }).compileComponents();

    // the countdown interval runs on the mocked clock
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date(2026, 4, 1, 8, 29, 30));
    fixture = TestBed.createComponent(HomeRegistrationComponent);
  });

  afterEach(() => jasmine.clock().uninstall());

  function render(
    currentUser?: User,
    raceRegistration?: RaceRegistration,
    value: Race | undefined = race
  ): HTMLElement {
    user$.next(currentUser);
    raceRegistration$.next(raceRegistration);
    fixture.componentRef.setInput('race', value);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function registrationLink(element: HTMLElement): HTMLAnchorElement {
    return element.querySelector('.registration-info-container a') as HTMLAnchorElement;
  }

  function texts(element: HTMLElement, selector: string): string[] {
    return Array.from(element.querySelectorAll(selector)).map(
      text => text.textContent?.replace(/\s+/g, ' ').trim() ?? ''
    );
  }

  describe('countdown', () => {
    function countdown(element: HTMLElement): string[] {
      return texts(element, '.countdown-slot');
    }

    it('should count down the hours, minutes and seconds until 11 o clock of the race day', () => {
      const element = render();

      expect(countdown(element).slice(1)).toEqual(['02', '30', '30']);
      expect(texts(element, '.slot-description')).toEqual([
        'general.days',
        'general.hours',
        'general.minutes',
        'general.seconds',
      ]);
    });

    it('should update the countdown every second', () => {
      const element = render();

      jasmine.clock().tick(1000);
      fixture.detectChanges();

      expect(countdown(element).slice(1)).toEqual(['02', '30', '29']);
    });

    it('should count the days until the race day', () => {
      expect(countdown(render())[0]).toBe('19');
    });

    it('should pad single digit days with a leading zero', () => {
      expect(countdown(render(undefined, undefined, { ...race, day: '05.05.' }))[0]).toBe('04');
    });

    it('should show zeros when the race starts', () => {
      jasmine.clock().mockDate(new Date(2026, 4, 20, 11, 0, 0));

      expect(countdown(render())).toEqual(['00', '00', '00', '00']);
    });

    it('should not count below zero after the race has started', () => {
      jasmine.clock().mockDate(new Date(2026, 4, 21, 12, 30, 15));

      expect(countdown(render())).toEqual(['00', '00', '00', '00']);
    });

    it('should stop the countdown when the component is destroyed', () => {
      render();
      let completed = false;
      fixture.componentInstance.counter.subscribe({ complete: () => (completed = true) });

      fixture.destroy();

      expect(completed).toBeTrue();
    });

    it('should hide the countdown without race day', () => {
      expect(render(undefined, undefined, { ...race, day: undefined }).querySelector('.countdown-slot')).toBeNull();
    });
  });

  describe('online registration', () => {
    it('should disable the online registration for anonymous users', () => {
      const link = registrationLink(render());

      expect(link.classList).toContain('btn-secondary');
      expect(link.classList).toContain('disabled');
      expect(texts(link, '.link-text-primary')).toEqual(['general.online nav.race.registration']);
      expect(texts(link, '.link-text-secondary')).toEqual(['race.registration.button.online.disabled']);
      expect(racesFacade.loadRaceRegistration).not.toHaveBeenCalled();
    });

    it('should load the race registration of the logged in user', () => {
      render(user);

      expect(racesFacade.loadRaceRegistration).toHaveBeenCalledOnceWith('user-1');
      expect(racesFacade.raceRegistration$).toHaveBeenCalledOnceWith('user-1');
    });

    it('should not load a race registration for users without id', () => {
      render({ ...user, id: undefined });

      expect(racesFacade.loadRaceRegistration).not.toHaveBeenCalled();
      expect(registrationLink(fixture.nativeElement).classList).toContain('disabled');
    });

    it('should link the online registration form for logged in users without registration', () => {
      const link = registrationLink(render(user));

      expect(link.classList).toContain('btn-primary');
      expect(link.classList).not.toContain('disabled');
      expect(link.querySelector('.link-text-secondary')).toBeNull();
      expect(link.getAttribute('href')).toBe('/race-info?openForm=true&id=user-1#registration-section');
    });
  });

  describe('existing registration', () => {
    it('should link the member form of a new registration', () => {
      const link = registrationLink(render(user, registration));

      expect(link.classList).toContain('btn-info');
      expect(link.getAttribute('href')).toBe('/race-info?openForm=true&id=user-1#team-section');
      expect(texts(link, '.link-text-primary')).toEqual(['race.registration.form.member.button']);
      expect(texts(link, '.link-text-secondary')).toEqual(['race.registration.info.new']);
    });

    it('should show that the member list of an approved registration is incomplete', () => {
      const link = registrationLink(render(user, { ...registration, status: 'APPROVED', members: members(14, 6) }));

      expect(link.classList).toContain('btn-info');
      expect(texts(link, '.link-text-secondary')).toEqual(['race.registration.info.incomplete']);
    });

    it('should show that an approved registration is complete', () => {
      const link = registrationLink(render(user, { ...registration, status: 'APPROVED', members: members(15, 6) }));

      expect(link.classList).toContain('btn-success');
      expect(texts(link, '.link-text-secondary')).toEqual(['race.registration.info.complete']);
    });

    it('should follow changes of the registration', () => {
      const element = render(user, registration);

      raceRegistration$.next({ ...registration, status: 'APPROVED', members: members(15, 6) });
      fixture.detectChanges();

      expect(texts(registrationLink(element), '.link-text-secondary')).toEqual(['race.registration.info.complete']);
    });

    it('should hide the registration of the user after logout', () => {
      const element = render(user, registration);

      user$.next(undefined);
      fixture.detectChanges();

      const link = registrationLink(element);
      expect(link.classList).toContain('disabled');
      expect(link.getAttribute('href')).toBe('/race-info?openForm=true&id=#registration-section');
      expect(texts(link, '.link-text-secondary')).toEqual(['race.registration.button.online.disabled']);
    });
  });

  it('should link the tender, the teams and the paddle market', () => {
    const links = Array.from(render().querySelectorAll<HTMLAnchorElement>('.registration-info-container a')).slice(1);

    expect(links.map(link => link.getAttribute('href'))).toEqual([
      '../../../../../../assets/docs/ausschreibung.pdf',
      '/teams',
      '/paddle-market',
    ]);
    expect(links[0].target).toBe('_blank');
    expect(links.map(link => link.textContent?.trim())).toEqual([
      'race.registration.button.download',
      'nav.race.teams',
      'chats.paddler-exchange.title',
    ]);
  });
});
