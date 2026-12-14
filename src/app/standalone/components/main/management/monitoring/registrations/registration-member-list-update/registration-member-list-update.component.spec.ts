import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { RaceRegistration } from '../../../../../../../models/race-registrations/race-registrations.model';
import { HorizontalCheckboxWrapperComponent } from '../../../../../general/formly/wrapper/horizontal-checkbox-wrapper/horizontal-checkbox-wrapper.component';
import { HorizontalWrapperComponent } from '../../../../../general/formly/wrapper/horizontal-wrapper/horizontal-wrapper.component';
import { ValidationWrapperComponent } from '../../../../../general/formly/wrapper/validation-wrapper/validation-wrapper.component';
import { RegistrationMemberListUpdateComponent } from './registration-member-list-update.component';

describe('RegistrationMemberListUpdateComponent', () => {
  const registration: RaceRegistration = {
    id: 'registration-1',
    teamName: 'Drachenboot Jena',
    teamLeader: 'Max Mustermann',
    contact: 'max@example.com',
    status: 'APPROVED',
    members: [
      { firstName: 'Erika', lastName: 'Musterfrau', gender: 'Female', age: '30' },
      { firstName: 'Max', lastName: 'Mustermann', gender: 'Male', age: '40' },
    ],
  };

  let fixture: ComponentFixture<RegistrationMemberListUpdateComponent>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let modalService: NgbModal;
  let emittedCloseSlots: number;

  beforeEach(async () => {
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['updateRaceRegistration']);

    await TestBed.configureTestingModule({
      imports: [RegistrationMemberListUpdateComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore({
          wrappers: [
            { name: 'form-field-horizontal', component: HorizontalWrapperComponent },
            { name: 'form-field-checkbox-horizontal', component: HorizontalCheckboxWrapperComponent },
            { name: 'validation', component: ValidationWrapperComponent },
          ],
        }),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: RacesFacade, useValue: racesFacade },
      ],
    }).compileComponents();

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
    fixture = TestBed.createComponent(RegistrationMemberListUpdateComponent);
    emittedCloseSlots = 0;
    fixture.componentInstance.closeSlot.subscribe(() => emittedCloseSlots++);
  });

  afterEach(() => modalService.dismissAll());

  function render(value: RaceRegistration): void {
    fixture.componentRef.setInput('currentRaceRegistration', value);
    fixture.detectChanges();
  }

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function inputs(key: string): HTMLInputElement[] {
    return Array.from(element().querySelectorAll<HTMLInputElement>(`input[id*="_${key}_"]`));
  }

  function enter(key: string, index: number, value: string): void {
    const input = inputs(key)[index];
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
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

  it('should show a form for 22 members prefilled with the registered members', () => {
    render(registration);

    expect(element().querySelectorAll('.team-members-heading').length).toBe(22);
    expect(
      inputs('firstName')
        .map(input => input.value)
        .slice(0, 3)
    ).toEqual(['Erika', 'Max', '']);
    expect(
      inputs('lastName')
        .map(input => input.value)
        .slice(0, 3)
    ).toEqual(['Musterfrau', 'Mustermann', '']);
    expect(
      inputs('gender')
        .map(input => input.checked)
        .slice(0, 3)
    ).toEqual([false, true, false]);
  });

  it('should show empty member fields for a registration without members', () => {
    render({ ...registration, members: undefined });

    expect(inputs('firstName').length).toBe(22);
    expect(inputs('firstName').every(input => input.value === '')).toBeTrue();
  });

  it('should ask for confirmation before saving the member list', () => {
    const open = spyOn(modalService, 'open').and.callThrough();
    render(registration);

    submit();

    expect(open).toHaveBeenCalledOnceWith(jasmine.anything(), { size: 'sm', centered: true });
    expect(document.querySelector('ngb-modal-window .confirmation-dialog-header')).not.toBeNull();
    expect(dialogButtons().map(button => button.textContent?.trim())).toEqual(['general.cancel', 'general.save']);
    expect(racesFacade.updateRaceRegistration).not.toHaveBeenCalled();
  });

  it('should save the completely named members and close the slot after confirmation', () => {
    const dismissAll = spyOn(modalService, 'dismissAll').and.callThrough();
    render(registration);
    enter('firstName', 2, 'Lisa');
    enter('lastName', 2, 'Paddel');
    submit();

    dialogButton('general.save').click();

    expect(racesFacade.updateRaceRegistration).toHaveBeenCalledOnceWith({
      ...registration,
      members: [
        { firstName: 'Erika', lastName: 'Musterfrau', gender: 'Female', age: '30' },
        { firstName: 'Max', lastName: 'Mustermann', gender: 'Male', age: '40' },
        { firstName: 'Lisa', lastName: 'Paddel', gender: 'Female', age: undefined },
      ],
    });
    expect(emittedCloseSlots).toBe(1);
    expect(dismissAll).toHaveBeenCalled();
  });

  it('should neither save nor close the slot when the confirmation is canceled', () => {
    render(registration);
    submit();

    dialogButton('general.cancel').click();

    expect(racesFacade.updateRaceRegistration).not.toHaveBeenCalled();
    expect(emittedCloseSlots).toBe(0);
  });

  it('should show an error dialog and not save a member with a first name only', () => {
    render(registration);
    enter('firstName', 2, 'Lisa');

    submit();

    expect(document.querySelector('ngb-modal-window .confirmation-dialog-validation-error-header')).not.toBeNull();
    expect(document.querySelector('ngb-modal-window .modal-body p')?.textContent).toBe(
      'race.registration.form.member.invalid'
    );
    expect(dialogButtons().map(button => button.textContent?.trim())).toEqual(['general.cancel']);

    dialogButton('general.cancel').click();

    expect(racesFacade.updateRaceRegistration).not.toHaveBeenCalled();
    expect(emittedCloseSlots).toBe(0);
  });

  it('should close the slot when canceling', () => {
    render(registration);

    element().querySelector<HTMLButtonElement>('button.btn-outline-secondary')?.click();

    expect(emittedCloseSlots).toBe(1);
    expect(racesFacade.updateRaceRegistration).not.toHaveBeenCalled();
  });
});
