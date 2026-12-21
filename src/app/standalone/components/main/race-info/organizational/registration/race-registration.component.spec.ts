import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, Params } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { RacesFacade } from '../../../../../../core/facades/races.facade';
import { Member, RaceRegistration } from '../../../../../../models/race-registrations/race-registrations.model';
import { RaceRegistrationFormComponent } from './form/race-registration-form/race-registration-form.component';
import { TeamMembersFormComponent } from './form/team-members-form/team-members-form.component';
import { RaceRegistrationComponent } from './race-registration.component';

@Component({
  selector: 'app-race-registration-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class RaceRegistrationFormStubComponent {
  userId = input<string | undefined>();
  closeSlot = output<void>();
}

@Component({
  selector: 'app-team-members-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class TeamMembersFormStubComponent {
  currentRaceRegistration = input<RaceRegistration>();
  closeSlot = output<void>();
}

describe('RaceRegistrationComponent', () => {
  let fixture: ComponentFixture<RaceRegistrationComponent>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let queryParams$: BehaviorSubject<Params>;

  function members(count: number): Member[] {
    return Array.from({ length: count }, (_, index) => ({
      firstName: `Vorname ${index}`,
      lastName: `Nachname ${index}`,
      gender: index < 8 ? 'Female' : 'Male',
    }));
  }

  const incompleteRegistration: RaceRegistration = {
    id: 'registration-1',
    teamName: 'Wasserratten',
    teamLeader: 'Anna Ruder',
    contact: 'anna@example.com',
    status: 'APPROVED',
    userId: 'user-1',
    members: members(3),
  };
  const completeRegistration: RaceRegistration = { ...incompleteRegistration, members: members(16) };

  beforeEach(async () => {
    queryParams$ = new BehaviorSubject<Params>({});
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['raceRegistration$']);
    racesFacade.raceRegistration$.and.returnValue(of(undefined));

    await TestBed.configureTestingModule({
      imports: [RaceRegistrationComponent],
      providers: [
        provideTranslateService(),
        { provide: RacesFacade, useValue: racesFacade },
        { provide: ActivatedRoute, useValue: { queryParams: queryParams$.asObservable() } },
      ],
    })
      .overrideComponent(RaceRegistrationComponent, {
        remove: { imports: [RaceRegistrationFormComponent, TeamMembersFormComponent] },
        add: { imports: [RaceRegistrationFormStubComponent, TeamMembersFormStubComponent] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(RaceRegistrationComponent);
  });

  function render(userId?: string, registration$: Observable<RaceRegistration | undefined> = of(undefined)): void {
    racesFacade.raceRegistration$.and.returnValue(registration$);
    if (userId) {
      fixture.componentRef.setInput('userId', userId);
    }
    fixture.detectChanges();
  }

  function registrationButton(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('button');
  }

  function clickRegistrationButton(): void {
    registrationButton().click();
    fixture.detectChanges();
  }

  function registrationForm(): RaceRegistrationFormStubComponent | undefined {
    return fixture.debugElement.query(By.directive(RaceRegistrationFormStubComponent))?.componentInstance;
  }

  function teamMembersForm(): TeamMembersFormStubComponent | undefined {
    return fixture.debugElement.query(By.directive(TeamMembersFormStubComponent))?.componentInstance;
  }

  function infoText(): string | undefined {
    return fixture.nativeElement.querySelector('app-race-registration-info')?.textContent;
  }

  describe('anonymous user', () => {
    beforeEach(() => render());

    it('should offer a disabled online registration', () => {
      expect(registrationButton().disabled).toBeTrue();
      expect(registrationButton().classList).toContain('btn-primary');
      expect(registrationButton().textContent?.trim()).toBe('general.online nav.race.registration');
    });

    it('should not load a registration and show an unknown status', () => {
      expect(racesFacade.raceRegistration$).not.toHaveBeenCalled();
      expect(infoText()).toContain('race.registration.info.unknown');
    });
  });

  describe('user without registration', () => {
    beforeEach(() => render('user-1'));

    it('should look up the registration of the user', () => {
      expect(racesFacade.raceRegistration$).toHaveBeenCalledOnceWith('user-1');
    });

    it('should open the registration form for the user', () => {
      expect(registrationButton().disabled).toBeFalse();
      expect(registrationForm()).toBeUndefined();

      clickRegistrationButton();

      expect(registrationForm()?.userId()).toBe('user-1');
      expect(teamMembersForm()).toBeUndefined();
      expect(registrationButton().disabled).toBeTrue();
    });

    it('should close the registration form when the form closes its slot', () => {
      clickRegistrationButton();

      registrationForm()?.closeSlot.emit();
      fixture.detectChanges();

      expect(registrationForm()).toBeUndefined();
      expect(registrationButton().disabled).toBeFalse();
    });
  });

  describe('user with registration', () => {
    it('should offer to edit the member list of an incomplete registration', () => {
      render('user-1', of(incompleteRegistration));

      expect(registrationButton().classList).toContain('btn-warning');
      expect(registrationButton().textContent?.trim()).toBe('race.registration.form.member.button');
      expect(infoText()).toContain('race.registration.info.incomplete');
    });

    it('should mark a complete registration as successful', () => {
      render('user-1', of(completeRegistration));

      expect(registrationButton().classList).toContain('btn-success');
      expect(infoText()).toContain('race.registration.info.complete');
    });

    it('should mark a new registration as pending', () => {
      render('user-1', of({ ...completeRegistration, status: 'NEW' }));

      expect(registrationButton().classList).toContain('btn-warning');
      expect(infoText()).toContain('race.registration.info.new');
    });

    it('should open the member list form for the registration', () => {
      render('user-1', of(incompleteRegistration));

      clickRegistrationButton();

      expect(teamMembersForm()?.currentRaceRegistration()).toEqual(incompleteRegistration);
      expect(registrationForm()).toBeUndefined();
    });

    it('should close the member list form when the form closes its slot', () => {
      render('user-1', of(incompleteRegistration));
      clickRegistrationButton();

      teamMembersForm()?.closeSlot.emit();
      fixture.detectChanges();

      expect(teamMembersForm()).toBeUndefined();
    });

    it('should follow updates of the registration', () => {
      const registration$ = new BehaviorSubject<RaceRegistration | undefined>(incompleteRegistration);
      render('user-1', registration$);

      registration$.next(completeRegistration);
      fixture.detectChanges();

      expect(registrationButton().classList).toContain('btn-success');
    });
  });

  describe('query parameters', () => {
    it('should open the form directly when requested', () => {
      queryParams$.next({ openForm: 'true' });

      render('user-1');

      expect(registrationForm()?.userId()).toBe('user-1');
    });

    it('should keep the form closed for other values', () => {
      queryParams$.next({ openForm: 'false' });

      render('user-1');

      expect(registrationForm()).toBeUndefined();
    });

    it('UC-004 A7 BR-004: should use the query id while preserving the passed input', () => {
      queryParams$.next({ id: 'user-2' });

      render('user-1');

      expect(racesFacade.raceRegistration$).toHaveBeenCalledOnceWith('user-2');
      expect(fixture.componentInstance.userId()).toBe('user-1');
    });

    it('should open the registration form without user id for anonymous users', () => {
      queryParams$.next({ openForm: 'true' });

      render();

      expect(registrationForm()).toBeDefined();
      expect(registrationForm()?.userId()).toBeUndefined();
    });
  });

  // the organizational page re-creates the component once the user is known
  it('should read the user id only on initialization', () => {
    render();

    fixture.componentRef.setInput('userId', 'user-1');
    fixture.detectChanges();

    expect(racesFacade.raceRegistration$).not.toHaveBeenCalled();
    expect(registrationButton().disabled).toBeFalse();
  });

  it('should offer the tender as pdf download in a new tab', () => {
    render();

    const link = fixture.nativeElement.querySelector('a.btn') as HTMLAnchorElement;

    expect(link.getAttribute('href')).toContain('assets/docs/ausschreibung.pdf');
    expect(link.target).toBe('_blank');
    expect(link.textContent).toContain('race.registration.button.download');
  });
});
