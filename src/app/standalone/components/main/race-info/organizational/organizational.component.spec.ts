import { Component, input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject, of } from 'rxjs';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { ConfigurationsFacade } from '../../../../../core/facades/configurations.facade';
import { RacesFacade } from '../../../../../core/facades/races.facade';
import { TeamsFacade } from '../../../../../core/facades/teams.facade';
import { User } from '../../../../../models/users/users.model';
import { OrganizationalComponent } from './organizational.component';
import { RaceRegistrationComponent } from './registration/race-registration.component';

@Component({
  selector: 'app-race-registration',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class RaceRegistrationStubComponent implements OnInit {
  userId = input<string>();
  // like the real component, which reads the user id only on initialization
  initialUserId?: string;

  ngOnInit(): void {
    this.initialUserId = this.userId();
  }
}

describe('OrganizationalComponent', () => {
  const user: User = { id: 'user-1', username: 'anna', isAdmin: false, isMember: false };

  let fixture: ComponentFixture<OrganizationalComponent>;
  let user$: BehaviorSubject<User | undefined>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let teamsFacade: jasmine.SpyObj<TeamsFacade>;

  beforeEach(async () => {
    user$ = new BehaviorSubject<User | undefined>(undefined);
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['loadRaceRegistration']);
    teamsFacade = jasmine.createSpyObj<TeamsFacade>('TeamsFacade', ['loadTeams']);

    await TestBed.configureTestingModule({
      imports: [OrganizationalComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        { provide: AuthFacade, useValue: { user$: user$.asObservable() } },
        { provide: RacesFacade, useValue: racesFacade },
        { provide: TeamsFacade, useValue: teamsFacade },
        { provide: ConfigurationsFacade, useValue: { baseURL$: of('http://api') } },
      ],
    })
      .overrideComponent(OrganizationalComponent, {
        remove: { imports: [RaceRegistrationComponent] },
        add: { imports: [RaceRegistrationStubComponent] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(OrganizationalComponent);
  });

  function registration(): RaceRegistrationStubComponent {
    return fixture.debugElement.query(By.directive(RaceRegistrationStubComponent)).componentInstance;
  }

  it('should load the teams', () => {
    expect(teamsFacade.loadTeams).toHaveBeenCalledTimes(1);
  });

  it('should show the page header', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-page-header h1')?.textContent).toBe('race.organizational.header');
  });

  it('should show the sections in order with their anchors for the navigation', () => {
    fixture.detectChanges();

    const sections = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('section'));

    expect(sections.map(section => section.id)).toEqual([
      'registration-section',
      'tender-section',
      'rules-section',
      'journey-section',
    ]);
    expect(sections.map(section => section.querySelector('.subheader-text')?.textContent)).toEqual([
      'teams.registration.header.subtitle',
      'race.tender.subtitle',
      'general.legal',
      'general.navigation',
    ]);
    expect(sections[1].querySelector('app-tender')).not.toBeNull();
    expect(sections[2].querySelector('app-rules')).not.toBeNull();
    expect(sections[3].querySelector('app-journey')).not.toBeNull();
  });

  describe('user', () => {
    it('should load the race registration of the logged in user', () => {
      user$.next(user);

      fixture.detectChanges();

      expect(racesFacade.loadRaceRegistration).toHaveBeenCalledOnceWith('user-1');
      expect(registration().userId()).toBe('user-1');
    });

    it('should not load a race registration for anonymous users', () => {
      fixture.detectChanges();

      expect(racesFacade.loadRaceRegistration).not.toHaveBeenCalled();
      expect(registration().userId()).toBeUndefined();
    });

    it('should not load a race registration for users without id', () => {
      user$.next({ ...user, id: undefined });

      fixture.detectChanges();

      expect(racesFacade.loadRaceRegistration).not.toHaveBeenCalled();
    });

    it('should load the race registration after a later login', () => {
      fixture.detectChanges();

      user$.next(user);
      fixture.detectChanges();

      expect(racesFacade.loadRaceRegistration).toHaveBeenCalledOnceWith('user-1');
      expect(registration().userId()).toBe('user-1');
    });

    it('should initialize the registration with the user id after a later login', () => {
      fixture.detectChanges();

      user$.next(user);
      fixture.detectChanges();

      expect(registration().initialUserId).toBe('user-1');
    });
  });
});
