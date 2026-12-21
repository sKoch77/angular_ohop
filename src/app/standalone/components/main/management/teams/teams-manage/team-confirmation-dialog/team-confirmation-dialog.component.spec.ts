import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { TeamConfirmationDialogComponent } from './team-confirmation-dialog.component';

describe('TeamConfirmationDialogComponent', () => {
  let fixture: ComponentFixture<TeamConfirmationDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [TeamConfirmationDialogComponent],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'teams.management.create.modal.description': 'Team <b>{{name}}</b> anlegen?',
      'teams.management.update.modal.description': 'Team <b>{{name}}</b> aktualisieren?',
      'teams.management.form.invalid': '{{label}} ist ungültig',
      'teams.name': 'Name',
      'teams.club': 'Verein',
      'teams.contact': 'Kontakt',
      'teams.homepage': 'Webseite',
      'teams.arrivaldistance': 'Anfahrtsweg in km',
    });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(TeamConfirmationDialogComponent);
  });

  function form(values: Partial<Record<'name' | 'club' | 'contact' | 'homepage', string>>): FormGroup {
    return new FormGroup({
      name: new FormControl(values.name ?? '', Validators.required),
      club: new FormControl(values.club ?? '', Validators.required),
      contact: new FormControl(values.contact ?? '', Validators.email),
      homepage: new FormControl(values.homepage ?? ''),
      arrivalDistance: new FormControl<number | null>(null),
    });
  }

  function render(formGroup: FormGroup, creationMode?: boolean): HTMLElement {
    fixture.componentRef.setInput('formGroup', formGroup);
    if (creationMode !== undefined) {
      fixture.componentRef.setInput('creationMode', creationMode);
    }
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function listItems(element: HTMLElement): string[] {
    return Array.from(element.querySelectorAll('li')).map(item => item.textContent?.trim() ?? '');
  }

  it('should ask whether the team should be created by default', () => {
    const element = render(form({ name: 'Wikinger', club: 'KC Jena' }));

    expect(element.querySelector('p')?.innerHTML).toBe('Team <b>Wikinger</b> anlegen?');
    expect(element.querySelector('h4')?.textContent).toBe('general.form.data:');
  });

  it('should ask whether the team should be updated in update mode', () => {
    const element = render(form({ name: 'Wikinger', club: 'KC Jena' }), false);

    expect(element.querySelector('p')?.innerHTML).toBe('Team <b>Wikinger</b> aktualisieren?');
  });

  it('should list all filled values of the form', () => {
    const element = render(
      form({ name: 'Wikinger', club: 'KC Jena', contact: 'team@example.com', homepage: 'https://example.com' })
    );
    element.querySelectorAll('li').forEach(item => expect(item.classList).not.toContain('text-danger'));

    expect(listItems(element)).toEqual([
      'Name:Wikinger',
      'Verein:KC Jena',
      'Kontakt:team@example.com',
      'Webseite:https://example.com',
    ]);
  });

  it('should list the arrival distance with its translated label', () => {
    const formGroup = form({ name: 'Wikinger', club: 'KC Jena' });
    formGroup.patchValue({ arrivalDistance: 120 });

    expect(listItems(render(formGroup))).toContain('Anfahrtsweg in km:120');
  });

  it('should mark an invalid arrival distance with its translated label', () => {
    const formGroup = form({ name: 'Wikinger', club: 'KC Jena' });
    formGroup.get('arrivalDistance')?.setValidators(Validators.min(0));
    formGroup.patchValue({ arrivalDistance: -1 });

    const element = render(formGroup);

    expect(element.querySelector('li.text-danger')?.textContent).toBe('Anfahrtsweg in km ist ungültig');
  });

  it('should not list empty optional values', () => {
    expect(listItems(render(form({ name: 'Wikinger', club: 'KC Jena' })))).toEqual(['Name:Wikinger', 'Verein:KC Jena']);
  });

  it('should mark invalid values and hide the question for an invalid form', () => {
    const element = render(form({ club: 'KC Jena', contact: 'keine-mail' }));

    expect(element.querySelector('p')).toBeNull();
    expect(element.querySelector('h4')).toBeNull();
    expect(Array.from(element.querySelectorAll('li.text-danger')).map(item => item.textContent)).toEqual([
      'Name ist ungültig',
      'Kontakt ist ungültig',
    ]);
    expect(listItems(element)).toContain('Verein:KC Jena');
  });
});
