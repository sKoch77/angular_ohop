import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { RegistrationCreateConfirmationDialogComponent } from './registration-create-confirmation-dialog.component';

describe('RegistrationCreateConfirmationDialogComponent', () => {
  let fixture: ComponentFixture<RegistrationCreateConfirmationDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [RegistrationCreateConfirmationDialogComponent],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'general.form.invalid': 'Bitte {{label}} prüfen',
      'race.registration.form.team-name.label': 'Teamname',
      'race.registration.form.team-leader.label': 'Teamleiter',
      'race.registration.form.contact.label': 'Kontakt',
    });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(RegistrationCreateConfirmationDialogComponent);
  });

  function createForm(values: {
    team_name?: string;
    team_leader?: string;
    contact?: string;
    acceptTerms?: boolean;
    allowContact?: boolean;
  }): FormGroup {
    return new FormGroup({
      team_name: new FormControl(values.team_name ?? '', Validators.required),
      team_leader: new FormControl(values.team_leader ?? '', Validators.required),
      contact: new FormControl(values.contact ?? '', Validators.required),
      acceptTerms: new FormControl(values.acceptTerms ?? false, Validators.requiredTrue),
      allowContact: new FormControl(values.allowContact ?? false),
    });
  }

  function render(formGroup: FormGroup): HTMLElement {
    fixture.componentRef.setInput('formGroup', formGroup);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function entries(element: HTMLElement): string[] {
    return Array.from<HTMLElement>(element.querySelectorAll('li.list-element:not(.text-danger)')).map(
      item => item.textContent?.trim() ?? ''
    );
  }

  function errors(element: HTMLElement): string[] {
    return Array.from<HTMLElement>(element.querySelectorAll('li.text-danger')).map(
      item => item.textContent?.trim() ?? ''
    );
  }

  it('should show the question and all entered data for a valid form', () => {
    const element = render(
      createForm({
        team_name: 'Drachenboot Jena',
        team_leader: 'Max Mustermann',
        contact: 'max@example.com',
        acceptTerms: true,
        allowContact: true,
      })
    );

    expect(element.querySelector('p')?.innerHTML).toBe('race.registration.confirmation.valid.question');
    expect(element.querySelector('h4')?.textContent).toBe('general.form.data:');
    expect(entries(element)).toEqual([
      'Teamname:Drachenboot Jena',
      'Teamleiter:Max Mustermann',
      'Kontakt:max@example.com',
      'race.registration.form.accept-terms.label:true',
      'race.registration.form.accept-contact.label:true',
    ]);
    expect(errors(element)).toEqual([]);
  });

  it('should not show a denied contact permission', () => {
    const element = render(
      createForm({ team_name: 'Team', team_leader: 'Leader', contact: 'mail', acceptTerms: true, allowContact: false })
    );

    expect(entries(element)).not.toContain(jasmine.stringContaining('race.registration.form.accept-contact.label'));
  });

  it('should list every invalid required field instead of its value', () => {
    const element = render(createForm({ team_leader: 'Max Mustermann' }));

    expect(errors(element)).toEqual(['Bitte Teamname prüfen', 'Bitte Kontakt prüfen']);
    expect(entries(element)).toEqual(['Teamleiter:Max Mustermann']);
  });

  it('should not show the question for an invalid form', () => {
    const element = render(createForm({ team_name: 'Team', team_leader: 'Leader', contact: 'mail' }));

    expect(element.querySelector('p')).toBeNull();
    expect(element.querySelector('h4')).toBeNull();
  });
});
