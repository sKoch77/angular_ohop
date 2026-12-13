import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { RaceObject } from '../../../../../../../models/races/races.interface';
import { RaceUpdateComponent } from './race-update.component';

describe('RaceUpdateComponent', () => {
  const race: RaceObject = {
    id: 'race-2026',
    year: 2026,
    day: '16.05.',
    location: 'Stausee Hohenfelden',
    distance: 7,
    description_de: 'Das Rennen',
    description_en: 'The race',
    status: 'READY_TO_START',
  };

  let fixture: ComponentFixture<RaceUpdateComponent>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let modalService: NgbModal;

  beforeEach(async () => {
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['updateRace']);

    await TestBed.configureTestingModule({
      imports: [RaceUpdateComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: RacesFacade, useValue: racesFacade },
      ],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', { 'races.management.component.update.title': 'Rennen {{year}} ändern' });
    translateService.use('de_DE');

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
    fixture = TestBed.createComponent(RaceUpdateComponent);
  });

  afterEach(() => modalService.dismissAll());

  function render(currentRace: RaceObject = race): HTMLElement {
    fixture.componentRef.setInput('currentRace', currentRace);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function field(key: string): HTMLInputElement | HTMLTextAreaElement {
    return element().querySelector(`form [id*="_${key}_"]`) as HTMLInputElement;
  }

  function enter(key: string, value: string): void {
    field(key).value = value;
    field(key).dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function buttons(): HTMLButtonElement[] {
    return Array.from(element().querySelectorAll<HTMLButtonElement>('.btn-group-equal button'));
  }

  function openConfirmation(): void {
    buttons()[0].click();
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
  }

  function dialogTitle(): string | undefined {
    return document.querySelector('ngb-modal-window .modal-title')?.textContent?.trim();
  }

  function dialogButtons(): HTMLButtonElement[] {
    return Array.from(document.querySelectorAll<HTMLButtonElement>('ngb-modal-window .modal-footer button'));
  }

  function closeEmissions(): void[] {
    const emissions: void[] = [];
    fixture.componentInstance.closeComponent.subscribe(value => emissions.push(value));
    return emissions;
  }

  it('should show the year of the race in the title', () => {
    expect(render().querySelector('.subheader-text')?.textContent).toBe('Rennen 2026 ändern');
  });

  it('should prefill the form with the race', () => {
    render();

    expect(field('day').value).toBe('16.05.');
    expect(field('year').value).toBe('2026');
    expect(field('description_de').value).toBe('Das Rennen');
    expect(field('description_en').value).toBe('The race');
    expect(field('location').value).toBe('Stausee Hohenfelden');
    expect(field('distance').value).toBe('7');
  });

  it('should prefill defaults for missing optional values', () => {
    render({ id: 'race-2027', year: 2027, status: 'NEW' });

    expect(field('day').value).toBe('');
    expect(field('location').value).toBe('SEZ Kloster');
    expect(field('distance').value).toBe('0');
    expect(field('description_de').value).toBe('');
  });

  it('should update the race with the changed values after confirmation', async () => {
    render();
    const closed = closeEmissions();
    enter('location', 'SEZ Kloster');
    enter('day', '23.05.');

    openConfirmation();
    expect(dialogTitle()).toBe('races.management.update.confirmation.title.success');
    expect(document.querySelector('ngb-modal-window app-race-confirmation-dialog .question')).not.toBeNull();
    dialogButtons()[1].click();
    await fixture.whenStable();

    expect(racesFacade.updateRace).toHaveBeenCalledOnceWith({ ...race, day: '23.05.', location: 'SEZ Kloster' });
    expect(closed.length).toBe(1);
    expect(modalService.hasOpenModals()).toBeFalse();
  });

  it('should only allow canceling for an invalid day and show the validation errors', () => {
    render();
    enter('day', '23.5.');

    openConfirmation();
    fixture.detectChanges();

    expect(dialogTitle()).toBe('general.form.invalid.title');
    expect(dialogButtons().map(button => button.textContent?.trim())).toEqual(['general.cancel']);
    expect(document.querySelector('ngb-modal-window li.text-danger')).not.toBeNull();
    expect(element().querySelector('.invalid-feedback')?.textContent?.trim()).toBe(
      'races.create.validation.day.format'
    );
  });

  it('should keep the form open without updating when the confirmation is canceled', async () => {
    render();
    const closed = closeEmissions();
    openConfirmation();

    dialogButtons()[0].click();
    await fixture.whenStable();

    expect(racesFacade.updateRace).not.toHaveBeenCalled();
    expect(closed.length).toBe(0);
    expect(modalService.hasOpenModals()).toBeFalse();
  });

  it('should close without updating when canceling', () => {
    render();
    const closed = closeEmissions();

    buttons()[1].click();

    expect(closed.length).toBe(1);
    expect(racesFacade.updateRace).not.toHaveBeenCalled();
  });
});
