import { ApplicationRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { RaceRegistration } from '../../../../../../../models/race-registrations/race-registrations.model';
import { Team } from '../../../../../../../models/teams/teams.model';
import { RegistrationTeamSwitchComponent } from './registration-team-switch.component';

describe('RegistrationTeamSwitchComponent', () => {
  const registration: RaceRegistration = {
    id: 'registration-1',
    teamName: 'Neues Team',
    teamLeader: 'Max Mustermann',
    contact: 'max@example.com',
    status: 'NEW',
  };
  const wasserratten: Team = { id: 'team-3', name: 'Wasserratten', club: 'SV Jena', registered: 'true' };
  const drachenboot: Team = { id: 'team-1', name: 'Drachenboot Jena', club: 'JKRV', registered: 'true' };
  const paddelfreunde: Team = { id: 'team-2', name: 'Paddelfreunde', club: 'TKV', registered: 'false' };

  let fixture: ComponentFixture<RegistrationTeamSwitchComponent>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let modalService: NgbModal;
  let emittedCloseSlots: number;
  let storeTeams: Team[];

  beforeEach(async () => {
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['updateRaceRegistration']);
    storeTeams = [wasserratten, drachenboot, paddelfreunde];

    await TestBed.configureTestingModule({
      imports: [RegistrationTeamSwitchComponent],
      providers: [
        provideTranslateService(),
        { provide: RacesFacade, useValue: racesFacade },
        {
          provide: TeamsFacade,
          useValue: { teams$: of(storeTeams) as TeamsFacade['teams$'] },
        },
      ],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'race.registration.assign-team.confirmation.title': 'Team <b>{{teamName}}</b> zuweisen?',
    });
    translateService.use('de_DE');
    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);

    fixture = TestBed.createComponent(RegistrationTeamSwitchComponent);
    fixture.componentRef.setInput('registration', registration);
    emittedCloseSlots = 0;
    fixture.componentInstance.closeSlot.subscribe(() => emittedCloseSlots++);
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function button(selector: string): HTMLButtonElement {
    return element().querySelector(`button${selector}`) as HTMLButtonElement;
  }

  function selectTeam(index: number): void {
    element().querySelector<HTMLElement>('.custom-select')?.click();
    fixture.detectChanges();
    element().querySelectorAll<HTMLElement>('.custom-option')[index].click();
    fixture.detectChanges();
  }

  function openConfirmation(): void {
    button('.btn-primary').click();
    TestBed.inject(ApplicationRef).tick();
  }

  function dialogButton(text: string): HTMLButtonElement {
    const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.modal-footer button'));
    return buttons.find(item => item.textContent?.trim() === text) as HTMLButtonElement;
  }

  it('should show the title, the description and the teams to choose from', () => {
    expect(element().querySelector('app-page-section-title')?.textContent?.trim()).toBe(
      'race.registration.assign-team.title'
    );
    expect(element().querySelector('p')?.innerHTML).toBe('race.registration.assign-team.description');
    expect(element().querySelector('app-add-team-select-box .custom-select-trigger')?.textContent?.trim()).toBe(
      'Drachenboot Jena'
    );
  });

  it('should ask for confirmation before assigning the selected team', () => {
    const open = spyOn(modalService, 'open').and.callThrough();
    selectTeam(1);

    openConfirmation();

    expect(open).toHaveBeenCalledOnceWith(jasmine.anything(), { centered: true });
    expect(document.querySelector('.modal-body p')?.innerHTML).toBe('Team <b>Paddelfreunde</b> zuweisen?');
    expect(racesFacade.updateRaceRegistration).not.toHaveBeenCalled();
  });

  it('should assign the selected team and close the slot after confirmation', () => {
    const dismissAll = spyOn(modalService, 'dismissAll').and.callThrough();
    selectTeam(1);
    openConfirmation();

    dialogButton('general.yes').click();

    expect(racesFacade.updateRaceRegistration).toHaveBeenCalledOnceWith(registration, paddelfreunde);
    expect(emittedCloseSlots).toBe(1);
    expect(dismissAll).toHaveBeenCalled();
  });

  it('should neither assign the team nor close the slot when the confirmation is declined', () => {
    const dismissAll = spyOn(modalService, 'dismissAll').and.callThrough();
    selectTeam(2);
    openConfirmation();

    dialogButton('general.no').click();

    expect(racesFacade.updateRaceRegistration).not.toHaveBeenCalled();
    expect(emittedCloseSlots).toBe(0);
    expect(dismissAll).toHaveBeenCalled();
  });

  it('should close the slot when canceling', () => {
    button('.btn-outline-secondary').click();

    expect(emittedCloseSlots).toBe(1);
    expect(racesFacade.updateRaceRegistration).not.toHaveBeenCalled();
  });

  it('should assign the team that the select box shows as default selection', () => {
    openConfirmation();

    dialogButton('general.yes').click();

    expect(element().querySelector('.custom-select-trigger')?.textContent?.trim()).toBe('Drachenboot Jena');
    expect(racesFacade.updateRaceRegistration).toHaveBeenCalledOnceWith(registration, drachenboot);
  });

  it('should not reorder the teams of the store', () => {
    expect(storeTeams.map(team => team.id)).toEqual(['team-3', 'team-1', 'team-2']);
  });
});
