import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { AuthFacade } from '../../../../../../../core/facades/auth.facade';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { User } from '../../../../../../../models/users/users.model';
import { RegistrationCreateComponent } from './registration-create.component';

describe('RegistrationCreateComponent', () => {
  const user: User = { id: 'user-1', username: 'max', isAdmin: false, isMember: true };

  let fixture: ComponentFixture<RegistrationCreateComponent>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let user$: BehaviorSubject<User | undefined>;
  let modalService: NgbModal;
  let terminatedCount: number;

  beforeEach(async () => {
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['registerTeam']);
    user$ = new BehaviorSubject<User | undefined>(user);

    await TestBed.configureTestingModule({
      imports: [RegistrationCreateComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: RacesFacade, useValue: racesFacade },
        { provide: AuthFacade, useValue: { user$: user$ as AuthFacade['user$'] } },
      ],
    }).compileComponents();

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);

    fixture = TestBed.createComponent(RegistrationCreateComponent);
    terminatedCount = 0;
    fixture.componentInstance.terminated.subscribe(() => terminatedCount++);
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function field(key: string): HTMLInputElement {
    return element().querySelector(`input[id*="_${key}_"]`) as HTMLInputElement;
  }

  function enter(key: string, value: string): void {
    field(key).value = value;
    field(key).dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function check(key: string): void {
    field(key).click();
    fixture.detectChanges();
  }

  function fillValidForm(): void {
    enter('team_name', 'Drachenboot Jena');
    enter('team_leader', 'Max Mustermann');
    enter('contact', 'max@example.com');
    check('acceptTerms');
  }

  function submit(): void {
    element().querySelector<HTMLButtonElement>('button.btn-primary')?.click();
    TestBed.inject(ApplicationRef).tick();
  }

  function dialogButtons(): HTMLButtonElement[] {
    return Array.from(document.querySelectorAll<HTMLButtonElement>('ngb-modal-window .modal-footer button'));
  }

  function dialogButton(text: string): HTMLButtonElement {
    return dialogButtons().find(button => button.textContent?.trim() === text) as HTMLButtonElement;
  }

  it('should show the title and the registration form', () => {
    expect(element().querySelector('app-page-section-title')?.textContent?.trim()).toBe('race.registration.new.label');
    expect(Array.from(element().querySelectorAll('formly-form label')).map(label => label.textContent?.trim())).toEqual(
      [
        'race.registration.form.team-name.label *',
        'race.registration.form.team-leader.label *',
        'race.registration.form.contact.label *',
        'race.registration.form.accept-terms.label *',
        'race.registration.form.accept-contact.label',
      ]
    );
  });

  it('should show the validation errors of an incomplete form in an error dialog', () => {
    const open = spyOn(modalService, 'open').and.callThrough();
    enter('team_leader', 'Max Mustermann');

    submit();
    fixture.detectChanges();

    expect(open).toHaveBeenCalledOnceWith(jasmine.anything(), { centered: true });
    expect(document.querySelector('ngb-modal-window .modal-title')?.textContent?.trim()).toBe(
      'general.form.invalid.title'
    );
    expect(document.querySelectorAll('ngb-modal-window li.text-danger').length).toBe(2);
    expect(dialogButtons().map(button => button.textContent?.trim())).toEqual(['general.cancel']);
    expect(element().querySelectorAll('formly-form .is-invalid').length).toBeGreaterThan(0);
  });

  it('should neither register nor close the form when the error dialog is closed', () => {
    const dismissAll = spyOn(modalService, 'dismissAll').and.callThrough();
    submit();

    dialogButton('general.cancel').click();

    expect(racesFacade.registerTeam).not.toHaveBeenCalled();
    expect(terminatedCount).toBe(0);
    expect(dismissAll).toHaveBeenCalled();
  });

  it('should ask for confirmation of a complete form', () => {
    fillValidForm();

    submit();

    expect(document.querySelector('ngb-modal-window .modal-title')?.textContent?.trim()).toBe(
      'race.registration.confirmation.valid.title'
    );
    expect(document.querySelector('ngb-modal-window app-registration-create-confirmation-dialog')).not.toBeNull();
    expect(dialogButtons().map(button => button.textContent?.trim())).toEqual(['general.cancel', 'general.create']);
    expect(racesFacade.registerTeam).not.toHaveBeenCalled();
  });

  it('should register the team for the logged in user and close the form after confirmation', () => {
    const dismissAll = spyOn(modalService, 'dismissAll').and.callThrough();
    fillValidForm();
    check('allowContact');
    submit();

    dialogButton('general.create').click();

    expect(racesFacade.registerTeam).toHaveBeenCalledOnceWith({
      teamName: 'Drachenboot Jena',
      teamLeader: 'Max Mustermann',
      contact: 'max@example.com',
      members: [],
      status: 'NEW',
      allowContact: true,
      userId: 'user-1',
    });
    expect(terminatedCount).toBe(1);
    expect(dismissAll).toHaveBeenCalled();
  });

  it('should register the team without user id when no user is logged in', () => {
    user$.next(undefined);
    fillValidForm();
    submit();

    dialogButton('general.create').click();

    expect(racesFacade.registerTeam).toHaveBeenCalledOnceWith(jasmine.objectContaining({ userId: '' }));
  });

  it('should not register the team when the confirmation is canceled', () => {
    fillValidForm();
    submit();

    dialogButton('general.cancel').click();

    expect(racesFacade.registerTeam).not.toHaveBeenCalled();
    expect(terminatedCount).toBe(0);
  });

  it('should close the form when canceling', () => {
    element().querySelector<HTMLButtonElement>('button.btn-outline-secondary')?.click();

    expect(terminatedCount).toBe(1);
    expect(racesFacade.registerTeam).not.toHaveBeenCalled();
  });
});
