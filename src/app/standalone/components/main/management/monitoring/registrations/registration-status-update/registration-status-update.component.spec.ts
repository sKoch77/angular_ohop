import { ApplicationRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { RaceRegistration } from '../../../../../../../models/race-registrations/race-registrations.model';
import { RegistrationStatusUpdateComponent } from './registration-status-update.component';

describe('RegistrationStatusUpdateComponent', () => {
  const registration: RaceRegistration = {
    id: 'registration-1',
    teamName: 'Drachenboot Jena',
    teamLeader: 'Max Mustermann',
    contact: 'max@example.com',
    status: 'NEW',
    members: [{ firstName: 'Erika', lastName: 'Musterfrau', gender: 'Female', age: '30' }],
  };

  let fixture: ComponentFixture<RegistrationStatusUpdateComponent>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let modalService: NgbModal;
  let emittedCloseSlots: number;

  beforeEach(async () => {
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['updateRaceRegistration']);

    await TestBed.configureTestingModule({
      imports: [RegistrationStatusUpdateComponent],
      providers: [provideTranslateService(), { provide: RacesFacade, useValue: racesFacade }],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'race.registration.select-status.confirmation.title': 'Status <b>{{status}}</b> setzen?',
      'race.registration.status.new': 'Neu',
      'race.registration.status.approved': 'Genehmigt',
    });
    translateService.use('de_DE');
    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);

    fixture = TestBed.createComponent(RegistrationStatusUpdateComponent);
    fixture.componentRef.setInput('currentRaceRegistration', registration);
    fixture.componentRef.setInput('currentRaceId', 'race-2026');
    emittedCloseSlots = 0;
    fixture.componentInstance.closeSlot.subscribe(() => emittedCloseSlots++);
    fixture.detectChanges();
  });

  afterEach(() => {
    modalService.dismissAll();
    fixture.destroy();
  });

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function selectStatus(index: number): void {
    element().querySelector<HTMLElement>('.custom-select')?.click();
    fixture.detectChanges();
    element().querySelectorAll<HTMLElement>('.custom-option')[index].click();
    fixture.detectChanges();
  }

  function openConfirmation(): void {
    element().querySelector<HTMLButtonElement>('button.btn-primary')?.click();
    TestBed.inject(ApplicationRef).tick();
  }

  function dialogButton(text: string): HTMLButtonElement {
    const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.modal-footer button'));
    return buttons.find(item => item.textContent?.trim() === text) as HTMLButtonElement;
  }

  it('should show the title, the description and the current status of the registration', () => {
    expect(element().querySelector('app-page-section-title')?.textContent?.trim()).toBe(
      'race.registration.select-status.title'
    );
    expect(element().querySelector('p')?.innerHTML).toBe('race.registration.select-status.description');
    expect(element().querySelector('.custom-select-trigger')?.textContent?.trim()).toBe('Neu');
  });

  it('should ask for confirmation with the translated status before changing the status', () => {
    const open = spyOn(modalService, 'open').and.callThrough();
    selectStatus(1);

    openConfirmation();

    expect(open).toHaveBeenCalledOnceWith(jasmine.anything(), { centered: true });
    expect(document.querySelector('.modal-body p')?.innerHTML).toBe('Status <b>Genehmigt</b> setzen?');
    expect(racesFacade.updateRaceRegistration).not.toHaveBeenCalled();
  });

  it('should update the status for the current race and close the slot after confirmation', () => {
    const dismissAll = spyOn(modalService, 'dismissAll').and.callThrough();
    selectStatus(1);
    openConfirmation();

    dialogButton('general.yes').click();

    expect(racesFacade.updateRaceRegistration).toHaveBeenCalledOnceWith(
      { ...registration, status: 'APPROVED', raceId: 'race-2026' },
      undefined,
      'NEW'
    );
    expect(emittedCloseSlots).toBe(1);
    expect(dismissAll).toHaveBeenCalled();
  });

  it('should neither update the status nor close the slot when the confirmation is declined', () => {
    const dismissAll = spyOn(modalService, 'dismissAll').and.callThrough();
    selectStatus(2);
    openConfirmation();

    dialogButton('general.no').click();

    expect(racesFacade.updateRaceRegistration).not.toHaveBeenCalled();
    expect(emittedCloseSlots).toBe(0);
    expect(dismissAll).toHaveBeenCalled();
  });

  it('should close the slot when canceling', () => {
    element().querySelector<HTMLButtonElement>('button.btn-outline-secondary')?.click();

    expect(emittedCloseSlots).toBe(1);
    expect(racesFacade.updateRaceRegistration).not.toHaveBeenCalled();
  });

  it('should keep the current status when saving without selecting a status', () => {
    openConfirmation();
    expect(document.querySelector('.modal-body p')?.innerHTML).toBe('Status <b>Neu</b> setzen?');

    dialogButton('general.yes').click();

    expect(racesFacade.updateRaceRegistration).toHaveBeenCalledOnceWith(
      { ...registration, status: 'NEW', raceId: 'race-2026' },
      undefined,
      'NEW'
    );
  });
});
