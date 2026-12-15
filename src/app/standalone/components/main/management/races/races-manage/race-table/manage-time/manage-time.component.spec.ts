import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore, ɵclone as clone } from '@ngx-formly/core';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { ResultFacade } from '../../../../../../../../core/facades/result.facade';
import { Result } from '../../../../../../../../models/results/results.model';
import { ManageTimeComponent } from './manage-time.component';

describe('ManageTimeComponent', () => {
  const result: Result = {
    id: 'result-1',
    teamId: 'team-1',
    teamName: 'Wikinger',
    time: '00:58:12',
    raceId: 'race-2025',
  };

  let fixture: ComponentFixture<ManageTimeComponent>;
  let resultFacade: jasmine.SpyObj<ResultFacade>;
  let modalService: NgbModal;

  beforeEach(async () => {
    resultFacade = jasmine.createSpyObj<ResultFacade>('ResultFacade', ['setResult']);

    await TestBed.configureTestingModule({
      imports: [ManageTimeComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: ResultFacade, useValue: resultFacade },
      ],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'races.management.component.time.title': 'Zeit von {{teamName}}',
      'races.management.component.time.confirmation.success': 'Zeit von {{teamName}} speichern?',
      'races.management.component.time.confirmation.failure': 'Zeit von {{teamName}} ist ungültig',
    });
    translateService.use('de_DE');

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
    fixture = TestBed.createComponent(ManageTimeComponent);
    fixture.componentRef.setInput('result', result);
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function timeInput(): HTMLInputElement {
    return element().querySelector('form input') as HTMLInputElement;
  }

  function enterTime(time: string): void {
    timeInput().value = time;
    timeInput().dispatchEvent(new Event('input'));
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

  function dialogText(): string | undefined {
    return document.querySelector('ngb-modal-window .modal-body p')?.textContent?.trim();
  }

  function dialogButtons(): HTMLButtonElement[] {
    return Array.from(document.querySelectorAll<HTMLButtonElement>('ngb-modal-window .modal-footer button'));
  }

  function closeEmissions(): void[] {
    const emissions: void[] = [];
    fixture.componentInstance.closeModal.subscribe(value => emissions.push(value));
    return emissions;
  }

  it('should show the team name in the title', () => {
    expect(element().querySelector('.subheader-text')?.textContent).toBe('Zeit von Wikinger');
  });

  it('should prefill the time of the result', () => {
    expect(timeInput().value).toBe('00:58:12');
    expect(timeInput().placeholder).toBe('hh:mm:ss');
  });

  it('should keep the translate service out of the model copy of ngx-formly', () => {
    const copy = clone(fixture.componentInstance.timeFormlyModel);

    expect(Object.values(copy).some(value => value instanceof TranslateService)).toBeFalse();
    expect(copy.time).toBe('00:58:12');
  });

  it('should save the changed time after confirmation and close the time slot', async () => {
    const closed = closeEmissions();
    enterTime('00:59:30');

    openConfirmation();
    expect(dialogText()).toBe('Zeit von Wikinger speichern?');
    expect(dialogButtons().map(button => button.textContent?.trim())).toEqual(['general.no', 'general.yes']);
    dialogButtons()[1].click();
    await fixture.whenStable();

    expect(resultFacade.setResult).toHaveBeenCalledOnceWith({ ...result, time: '00:59:30' });
    expect(closed.length).toBe(1);
    expect(modalService.hasOpenModals()).toBeFalse();
  });

  it('should not save the time when the confirmation is declined', async () => {
    const closed = closeEmissions();
    openConfirmation();

    dialogButtons()[0].click();
    await fixture.whenStable();

    expect(resultFacade.setResult).not.toHaveBeenCalled();
    expect(closed.length).toBe(0);
    expect(modalService.hasOpenModals()).toBeFalse();
  });

  it('should only allow canceling for an empty time', () => {
    enterTime('');

    openConfirmation();

    expect(dialogText()).toBe('Zeit von Wikinger ist ungültig');
    expect(dialogButtons().map(button => button.textContent?.trim())).toEqual(['general.no']);
  });

  it('should show the time validation message for an empty time', () => {
    enterTime('');

    openConfirmation();
    fixture.detectChanges();

    expect(element().querySelector('.invalid-feedback')?.textContent?.trim()).toBe(
      'races.management.component.time.validation.required'
    );
  });

  it('should not save a time that does not match the hh:mm:ss format', async () => {
    enterTime('fast');

    openConfirmation();
    fixture.detectChanges();

    expect(dialogText()).toBe('Zeit von Wikinger ist ungültig');
    expect(dialogButtons().map(button => button.textContent?.trim())).toEqual(['general.no']);
    expect(element().querySelector('.invalid-feedback')?.textContent?.trim()).toBe(
      'races.management.component.time.validation.pattern'
    );
    dialogButtons()[0].click();
    await fixture.whenStable();
    expect(resultFacade.setResult).not.toHaveBeenCalled();
  });

  it('should reject minutes above 59', () => {
    enterTime('00:60:00');

    openConfirmation();

    expect(dialogText()).toBe('Zeit von Wikinger ist ungültig');
  });

  it('should close the time slot without saving when canceling', () => {
    const closed = closeEmissions();

    buttons()[1].click();

    expect(buttons()[1].textContent?.trim()).toBe('general.cancel');
    expect(closed.length).toBe(1);
    expect(resultFacade.setResult).not.toHaveBeenCalled();
  });
});
