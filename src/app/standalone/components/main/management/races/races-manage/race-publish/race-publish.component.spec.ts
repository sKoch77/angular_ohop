import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { RaceObject } from '../../../../../../../models/races/races.interface';
import { RacePublishComponent } from './race-publish.component';

describe('RacePublishComponent', () => {
  const race: RaceObject = {
    id: 'race-2026',
    year: 2026,
    day: '16.05.',
    location: 'SEZ Kloster',
    distance: 7,
    description_de: 'Das Rennen',
    description_en: 'The race',
    status: 'READY_TO_PUBLISH',
  };

  let fixture: ComponentFixture<RacePublishComponent>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let modalService: NgbModal;

  beforeEach(async () => {
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['updateRace']);

    await TestBed.configureTestingModule({
      imports: [RacePublishComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: RacesFacade, useValue: racesFacade },
      ],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'races.management.component.publish.title': 'Rennen {{year}} veröffentlichen',
      'races.management.publish.modal.description': 'Ergebnisse {{year}} veröffentlichen?',
    });
    translateService.use('de_DE');

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
    fixture = TestBed.createComponent(RacePublishComponent);
    fixture.componentRef.setInput('currentRace', race);
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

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
    expect(element().querySelector('.subheader-text')?.textContent).toBe('Rennen 2026 veröffentlichen');
  });

  it('should prefill the form with the race', () => {
    expect(field('day').value).toBe('16.05.');
    expect(field('year').value).toBe('2026');
    expect(field('location').value).toBe('SEZ Kloster');
    expect(field('description_en').value).toBe('The race');
  });

  it('should publish the race as finished with the entered values after confirmation', async () => {
    const closed = closeEmissions();
    enter('description_de', 'Ein tolles Rennen');

    openConfirmation();
    expect(dialogTitle()).toBe('races.management.publish.confirmation.title.success');
    expect(document.querySelector('ngb-modal-window .question')?.textContent).toBe('Ergebnisse 2026 veröffentlichen?');
    expect(dialogButtons()[1].textContent?.trim()).toBe('general.publish');
    dialogButtons()[1].click();
    await fixture.whenStable();

    expect(racesFacade.updateRace).toHaveBeenCalledOnceWith({
      ...race,
      description_de: 'Ein tolles Rennen',
      status: 'FINISHED',
    });
    expect(closed.length).toBe(1);
    expect(modalService.hasOpenModals()).toBeFalse();
  });

  it('should only allow canceling when a required value is missing', () => {
    enter('location', '');

    openConfirmation();

    expect(dialogTitle()).toBe('general.form.invalid.title');
    expect(dialogButtons().map(button => button.textContent?.trim())).toEqual(['general.cancel']);
  });

  it('should not publish when the confirmation is canceled', async () => {
    const closed = closeEmissions();
    openConfirmation();

    dialogButtons()[0].click();
    await fixture.whenStable();

    expect(racesFacade.updateRace).not.toHaveBeenCalled();
    expect(closed.length).toBe(0);
    expect(modalService.hasOpenModals()).toBeFalse();
  });

  it('should close without publishing when canceling', () => {
    const closed = closeEmissions();

    buttons()[1].click();

    expect(closed.length).toBe(1);
    expect(racesFacade.updateRace).not.toHaveBeenCalled();
  });
});
