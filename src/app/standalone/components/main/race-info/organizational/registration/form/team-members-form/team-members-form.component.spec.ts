import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { RacesFacade } from '../../../../../../../../core/facades/races.facade';
import { RaceRegistration } from '../../../../../../../../models/race-registrations/race-registrations.model';
import { HorizontalCheckboxWrapperComponent } from '../../../../../../general/formly/wrapper/horizontal-checkbox-wrapper/horizontal-checkbox-wrapper.component';
import { HorizontalWrapperComponent } from '../../../../../../general/formly/wrapper/horizontal-wrapper/horizontal-wrapper.component';
import { ValidationWrapperComponent } from '../../../../../../general/formly/wrapper/validation-wrapper/validation-wrapper.component';
import { TeamMembersFormComponent } from './team-members-form.component';

describe('TeamMembersFormComponent', () => {
  const registration: RaceRegistration = {
    id: 'registration-1',
    teamName: 'Wasserratten',
    teamLeader: 'Anna Ruder',
    contact: 'anna@example.com',
    status: 'APPROVED',
    userId: 'user-1',
    members: [
      { firstName: 'Anna', lastName: 'Ruder', gender: 'Female', age: '30' },
      { firstName: 'Ben', lastName: 'Paddel', gender: 'Male', age: '40' },
    ],
  };

  let fixture: ComponentFixture<TeamMembersFormComponent>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let modalService: NgbModal;

  beforeEach(async () => {
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['updateRaceRegistration']);

    await TestBed.configureTestingModule({
      imports: [TeamMembersFormComponent],
      providers: [
        provideTranslateService(),
        importProvidersFrom(FormlyBootstrapModule),
        provideFormlyCore({
          wrappers: [
            { name: 'form-field-horizontal', component: HorizontalWrapperComponent },
            { name: 'form-field-checkbox-horizontal', component: HorizontalCheckboxWrapperComponent },
            { name: 'validation', component: ValidationWrapperComponent },
          ],
        }),
        { provide: RacesFacade, useValue: racesFacade },
      ],
    }).compileComponents();

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
    fixture = TestBed.createComponent(TeamMembersFormComponent);
    fixture.componentRef.setInput('currentRaceRegistration', registration);
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function inputs(key: 'firstName' | 'lastName'): HTMLInputElement[] {
    return Array.from(element().querySelectorAll<HTMLInputElement>(`input[id*="_input_${key}_"]`));
  }

  function enter(key: 'firstName' | 'lastName', index: number, value: string): void {
    const control = inputs(key)[index];
    control.value = value;
    control.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function clickButton(container: ParentNode, text: string, index = 0): void {
    const matches = Array.from(container.querySelectorAll<HTMLButtonElement>('button')).filter(
      candidate => candidate.textContent?.trim() === text
    );
    matches[index].click();
    TestBed.inject(ApplicationRef).tick();
  }

  function modal(): HTMLElement | null {
    return document.querySelector('ngb-modal-window');
  }

  function closeSlotCount(): () => number {
    let count = 0;
    fixture.componentInstance.closeSlot.subscribe(() => count++);
    return () => count;
  }

  it('should show 22 member slots prefilled with the existing members', () => {
    expect(inputs('firstName').length).toBe(22);
    expect(
      inputs('firstName')
        .slice(0, 3)
        .map(input => input.value)
    ).toEqual(['Anna', 'Ben', '']);
    expect(
      inputs('lastName')
        .slice(0, 3)
        .map(input => input.value)
    ).toEqual(['Ruder', 'Paddel', '']);
  });

  it('should show empty member slots for a registration without members', () => {
    fixture = TestBed.createComponent(TeamMembersFormComponent);
    fixture.componentRef.setInput('currentRaceRegistration', { ...registration, members: undefined });
    fixture.detectChanges();

    expect(inputs('firstName').every(input => input.value === '')).toBeTrue();
  });

  it('should close the slot when canceling the form', () => {
    const closed = closeSlotCount();

    clickButton(element(), 'general.cancel');

    expect(closed()).toBe(1);
    expect(racesFacade.updateRaceRegistration).not.toHaveBeenCalled();
  });

  it('should show an error dialog without saving a member without last name', () => {
    const closed = closeSlotCount();
    enter('firstName', 2, 'Clara');

    clickButton(element(), 'race.registration.members.form.submit.button');

    expect(modal()?.querySelector('.modal-title')?.textContent?.trim()).toBe('general.form.invalid.title');
    expect(modal()?.querySelector('.modal-body p')?.textContent).toBe('race.registration.form.member.invalid');

    clickButton(modal() as HTMLElement, 'general.cancel');

    expect(modal()).toBeNull();
    expect(racesFacade.updateRaceRegistration).not.toHaveBeenCalled();
    expect(closed()).toBe(0);
  });

  it('should save the complete member list and close the slot after confirming', () => {
    const closed = closeSlotCount();
    enter('firstName', 2, 'Clara');
    enter('lastName', 2, 'Welle');

    clickButton(element(), 'race.registration.members.form.submit.button', 1);
    expect(modal()?.querySelector('.modal-title')?.textContent?.trim()).toBe('general.confirmation.header');
    clickButton(modal() as HTMLElement, 'general.save');

    expect(racesFacade.updateRaceRegistration).toHaveBeenCalledOnceWith({
      ...registration,
      members: [
        { firstName: 'Anna', lastName: 'Ruder', gender: 'Female', age: '30' },
        { firstName: 'Ben', lastName: 'Paddel', gender: 'Male', age: '40' },
        { firstName: 'Clara', lastName: 'Welle', gender: 'Female', age: undefined },
      ],
    });
    expect(closed()).toBe(1);
    expect(modal()).toBeNull();
  });

  it('should remove members whose names were cleared', () => {
    enter('firstName', 1, '');
    enter('lastName', 1, '');

    clickButton(element(), 'race.registration.members.form.submit.button');
    clickButton(modal() as HTMLElement, 'general.save');

    expect(racesFacade.updateRaceRegistration).toHaveBeenCalledOnceWith({
      ...registration,
      members: [{ firstName: 'Anna', lastName: 'Ruder', gender: 'Female', age: '30' }],
    });
  });

  it('should neither save nor close the slot when canceling the confirmation', () => {
    const closed = closeSlotCount();

    clickButton(element(), 'race.registration.members.form.submit.button');
    clickButton(modal() as HTMLElement, 'general.cancel');

    expect(racesFacade.updateRaceRegistration).not.toHaveBeenCalled();
    expect(closed()).toBe(0);
    expect(modal()).toBeNull();
  });
});
