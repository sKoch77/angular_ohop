import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { Team } from '../../../../../../../models/teams/teams.model';
import { TeamUpdateComponent } from './team-update.component';

describe('TeamUpdateComponent', () => {
  const team: Team = {
    id: 'team-1',
    name: 'Wikinger',
    club: 'KC Jena',
    registered: 'true',
    contact: 'team@example.com',
    homepage: 'https://wikinger.de',
    coefficient: 1.25,
    arrivalDistance: 120,
  };

  let fixture: ComponentFixture<TeamUpdateComponent>;
  let teamsFacade: jasmine.SpyObj<TeamsFacade>;
  let modalService: NgbModal;

  beforeEach(async () => {
    teamsFacade = jasmine.createSpyObj<TeamsFacade>('TeamsFacade', ['updateTeam']);

    await TestBed.configureTestingModule({
      imports: [TeamUpdateComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: TeamsFacade, useValue: teamsFacade },
      ],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'teams.management.component.update.title': 'Team {{name}} bearbeiten',
    });
    translateService.use('de_DE');
    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);

    fixture = TestBed.createComponent(TeamUpdateComponent);
    fixture.componentRef.setInput('team', team);
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function input(placeholder: string): HTMLInputElement {
    return element().querySelector(`input[placeholder="${placeholder}"]`) as HTMLInputElement;
  }

  function enter(placeholder: string, value: string): void {
    input(placeholder).value = value;
    input(placeholder).dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function button(text: string): HTMLButtonElement {
    return Array.from(element().querySelectorAll<HTMLButtonElement>('.btn-group-equal button')).find(
      candidate => candidate.textContent?.trim() === text
    ) as HTMLButtonElement;
  }

  function openConfirmation(): void {
    button('general.update').click();
    TestBed.inject(ApplicationRef).tick();
  }

  function modal(): HTMLElement | null {
    return document.querySelector('ngb-modal-window');
  }

  function modalButtons(): HTMLButtonElement[] {
    return Array.from(modal()?.querySelectorAll<HTMLButtonElement>('.modal-footer button') ?? []);
  }

  function closeSlotCount(): () => number {
    let count = 0;
    fixture.componentInstance.closeSlot.subscribe(() => count++);
    return () => count;
  }

  it('should show the name of the team in the heading', () => {
    expect(element().querySelector('app-page-section-title')?.textContent?.trim()).toBe('Team Wikinger bearbeiten');
    expect(element().querySelector('.update-team-slot > p')?.textContent).toBe(
      'teams.management.component.update.description'
    );
  });

  it('should prefill the form with the team data', () => {
    expect(input('general.name').value).toBe('Wikinger');
    expect(input('teams.club').value).toBe('KC Jena');
    expect(input('general.email').value).toBe('team@example.com');
    expect(input('https://example.com').value).toBe('https://wikinger.de');
    expect(input('teams.coefficient').value).toBe('1.25');
    expect(input('teams.arrivaldistance').value).toBe('120');
  });

  it('should emit closeSlot without updating when canceling', () => {
    const closed = closeSlotCount();

    button('general.cancel').click();

    expect(closed()).toBe(1);
    expect(teamsFacade.updateTeam).not.toHaveBeenCalled();
  });

  it('should ask for confirmation before updating', () => {
    openConfirmation();

    expect(modal()?.querySelector('.confirmation-dialog-header .modal-title')?.textContent?.trim()).toBe(
      'teams.management.update.confirmation.title.success'
    );
    expect(modal()?.querySelector('app-team-confirmation-dialog p')?.textContent).toBe(
      'teams.management.update.modal.description'
    );
    expect(modalButtons().map(candidate => candidate.textContent?.trim())).toEqual([
      'general.cancel',
      'general.update',
    ]);
  });

  it('should update the team with the edited data after confirming and close the slot', async () => {
    const closed = closeSlotCount();
    enter('teams.club', 'SV Jena');
    enter('teams.coefficient', '0.9');
    openConfirmation();

    modalButtons()[1].click();
    await fixture.whenStable();

    expect(teamsFacade.updateTeam).toHaveBeenCalledOnceWith({ ...team, club: 'SV Jena', coefficient: 0.9 });
    expect(closed()).toBe(1);
    expect(modal()).toBeNull();
  });

  it('should accept a decimal comma for the coefficient and update the arrival distance', async () => {
    enter('teams.coefficient', '2,5');
    enter('teams.arrivaldistance', '300');
    openConfirmation();

    modalButtons()[1].click();
    await fixture.whenStable();

    expect(teamsFacade.updateTeam).toHaveBeenCalledOnceWith({ ...team, coefficient: 2.5, arrivalDistance: 300 });
  });

  it('should send cleared coefficient and arrival distance as null', async () => {
    enter('teams.coefficient', '');
    enter('teams.arrivaldistance', '');
    openConfirmation();

    modalButtons()[1].click();
    await fixture.whenStable();

    expect(teamsFacade.updateTeam).toHaveBeenCalledOnceWith({ ...team, coefficient: null, arrivalDistance: null });
  });

  it('should not update the team when the confirmation is canceled', async () => {
    const closed = closeSlotCount();
    openConfirmation();

    modalButtons()[0].click();
    await fixture.whenStable();

    expect(teamsFacade.updateTeam).not.toHaveBeenCalled();
    expect(closed()).toBe(0);
    expect(modal()).toBeNull();
  });

  it('should show an error dialog without update option when a required field is cleared', () => {
    enter('general.name', '');

    openConfirmation();

    expect(modal()?.querySelector('.confirmation-dialog-validation-error-header')).not.toBeNull();
    expect(modalButtons().map(candidate => candidate.textContent?.trim())).toEqual(['general.cancel']);
  });
});
