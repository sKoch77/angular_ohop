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
import { RaceRegistrationFormComponent } from './race-registration-form.component';

describe('RaceRegistrationFormComponent', () => {
  let fixture: ComponentFixture<RaceRegistrationFormComponent>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let modalService: NgbModal;

  beforeEach(async () => {
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['registerTeam']);

    await TestBed.configureTestingModule({
      imports: [RaceRegistrationFormComponent],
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
    fixture = TestBed.createComponent(RaceRegistrationFormComponent);
    fixture.componentRef.setInput('userId', 'user-1');
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function field(type: 'input' | 'checkbox', key: string): HTMLInputElement {
    return element().querySelector(`input[id*="_${type}_${key}_"]`) as HTMLInputElement;
  }

  function enter(key: string, value: string, container: ParentNode = element()): void {
    const control = container.querySelector(`input[id*="_input_${key}_"]`) as HTMLInputElement;
    control.value = value;
    control.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function fillRequiredFields(): void {
    enter('team_name', 'Wasserratten');
    enter('team_leader', 'Anna Ruder');
    enter('contact', 'anna@example.com');
    field('checkbox', 'acceptTerms').click();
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

  it('should show the registration fields and slots for 22 team members', () => {
    ['team_name', 'team_leader', 'contact'].forEach(key => expect(field('input', key)).not.toBeNull());
    ['acceptTerms', 'allowContact'].forEach(key => expect(field('checkbox', key)).not.toBeNull());
    expect(element().querySelectorAll('input[id*="_input_firstName_"]').length).toBe(22);
    expect(element().querySelectorAll('input[id*="_input_lastName_"]').length).toBe(22);
  });

  it('should close the slot when canceling the form', () => {
    const closed = closeSlotCount();

    clickButton(element(), 'general.cancel', 1);

    expect(closed()).toBe(1);
    expect(racesFacade.registerTeam).not.toHaveBeenCalled();
  });

  it('should show an error dialog without registering an incomplete team', () => {
    const closed = closeSlotCount();

    clickButton(element(), 'race.registration.form.submit.button');

    expect(modal()?.querySelector('.modal-title')?.textContent?.trim()).toBe('general.form.invalid.title');
    expect(modal()?.querySelector('.modal-body p')?.textContent).toBe('race.registration.form.member.invalid');

    clickButton(modal() as HTMLElement, 'general.cancel');

    expect(modal()).toBeNull();
    expect(racesFacade.registerTeam).not.toHaveBeenCalled();
    expect(closed()).toBe(0);
  });

  it('should require the acceptance of the terms', () => {
    fillRequiredFields();
    field('checkbox', 'acceptTerms').click();
    fixture.detectChanges();

    clickButton(element(), 'race.registration.form.submit.button');

    expect(modal()?.querySelector('.modal-title')?.textContent?.trim()).toBe('general.form.invalid.title');
  });

  it('should register the team for the user and close the slot after confirming', () => {
    const closed = closeSlotCount();
    fillRequiredFields();
    field('checkbox', 'allowContact').click();
    fixture.detectChanges();

    clickButton(element(), 'race.registration.form.submit.button', 1);
    expect(modal()?.querySelector('.modal-title')?.textContent?.trim()).toBe('general.confirmation.header');
    clickButton(modal() as HTMLElement, 'general.save');

    const expected: Partial<RaceRegistration> = {
      teamName: 'Wasserratten',
      teamLeader: 'Anna Ruder',
      contact: 'anna@example.com',
      status: 'NEW',
      allowContact: true,
      userId: 'user-1',
    };
    expect(racesFacade.registerTeam).toHaveBeenCalledOnceWith(jasmine.objectContaining(expected));
    expect(closed()).toBe(1);
    expect(modal()).toBeNull();
  });

  it('should neither register nor close the slot when canceling the confirmation', () => {
    const closed = closeSlotCount();
    fillRequiredFields();

    clickButton(element(), 'race.registration.form.submit.button');
    clickButton(modal() as HTMLElement, 'general.cancel');

    expect(racesFacade.registerTeam).not.toHaveBeenCalled();
    expect(closed()).toBe(0);
    expect(modal()).toBeNull();
  });

  it('should show an error dialog for a member without last name', () => {
    fillRequiredFields();
    enter('firstName', 'Anna');

    clickButton(element(), 'race.registration.form.submit.button');

    expect(modal()?.querySelector('.modal-title')?.textContent?.trim()).toBe('general.form.invalid.title');
  });

  it('should map the gender checkbox of the members to Male or Female', () => {
    fillRequiredFields();
    const [first, second] = Array.from(element().querySelectorAll('.team-members-form'));
    enter('firstName', 'Anna', first);
    enter('lastName', 'Ruder', first);
    (first.querySelector('input[id*="_checkbox_gender_"]') as HTMLInputElement).click();
    enter('firstName', 'Berta', second);
    enter('lastName', 'Paddel', second);
    fixture.detectChanges();

    clickButton(element(), 'race.registration.form.submit.button');
    clickButton(modal() as HTMLElement, 'general.save');

    const members = racesFacade.registerTeam.calls.mostRecent().args[0].members ?? [];
    expect(members).toEqual([
      jasmine.objectContaining({ firstName: 'Anna', lastName: 'Ruder', gender: 'Male' }),
      jasmine.objectContaining({ firstName: 'Berta', lastName: 'Paddel', gender: 'Female' }),
    ]);
  });
});
