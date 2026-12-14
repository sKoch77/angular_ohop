import { ApplicationRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { RaceObject } from '../../../../../../../models/races/races.interface';
import { Team } from '../../../../../../../models/teams/teams.model';
import { AddTeamComponent } from './add-team.component';

describe('AddTeamComponent', () => {
  const race: RaceObject = { id: 'race-2026', year: 2026, status: 'READY_TO_START' };
  const wikinger: Team = { id: 'team-1', name: 'Wikinger', club: 'RV Gera', registered: 'false' };
  const nixen: Team = { id: 'team-2', name: 'Nixen', club: 'KC Jena', registered: 'false' };
  const paddler: Team = { id: 'team-3', name: 'Saale-Paddler', club: 'SV Halle', registered: 'false' };

  let fixture: ComponentFixture<AddTeamComponent>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let teamsFacade: jasmine.SpyObj<TeamsFacade>;
  let teams$: BehaviorSubject<Team[]>;
  let modalService: NgbModal;

  beforeEach(async () => {
    teams$ = new BehaviorSubject<Team[]>([wikinger, nixen, paddler]);
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['addTeamToRace']);
    teamsFacade = jasmine.createSpyObj<TeamsFacade>('TeamsFacade', ['loadTeams'], { teams$ });

    await TestBed.configureTestingModule({
      imports: [AddTeamComponent],
      providers: [
        provideTranslateService(),
        { provide: RacesFacade, useValue: racesFacade },
        { provide: TeamsFacade, useValue: teamsFacade },
      ],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'races.management.component.add-team.confirmation.title': '{{teamName}} hinzufügen?',
    });
    translateService.use('de_DE');

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
    fixture = TestBed.createComponent(AddTeamComponent);
    fixture.componentRef.setInput('currentRace', race);
  });

  afterEach(() => modalService.dismissAll());

  function render(): HTMLElement {
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function buttons(element: HTMLElement): HTMLButtonElement[] {
    return Array.from(element.querySelectorAll<HTMLButtonElement>('.btn-group-equal button'));
  }

  function chooseTeam(element: HTMLElement, name: string): void {
    (element.querySelector('[role="combobox"]') as HTMLElement).click();
    fixture.detectChanges();
    Array.from(element.querySelectorAll<HTMLElement>('[role="option"]'))
      .find(option => option.textContent?.trim() === name)
      ?.click();
    fixture.detectChanges();
  }

  function openConfirmation(element: HTMLElement): void {
    buttons(element)[0].click();
    TestBed.inject(ApplicationRef).tick();
  }

  function dialogButtons(): HTMLButtonElement[] {
    return Array.from(document.querySelectorAll<HTMLButtonElement>('ngb-modal-window .modal-footer button'));
  }

  function closeEmissions(): void[] {
    const emissions: void[] = [];
    fixture.componentInstance.closeComponent.subscribe(value => emissions.push(value));
    return emissions;
  }

  it('should load the teams', () => {
    render();

    expect(teamsFacade.loadTeams).toHaveBeenCalledTimes(1);
  });

  it('should offer the teams sorted by name and preselect the first one', () => {
    const element = render();

    expect(element.querySelector('.custom-select-trigger')?.textContent?.trim()).toBe('Nixen');
    (element.querySelector('[role="combobox"]') as HTMLElement).click();
    fixture.detectChanges();
    expect(Array.from(element.querySelectorAll('[role="option"]')).map(option => option.textContent?.trim())).toEqual([
      'Nixen',
      'Saale-Paddler',
      'Wikinger',
    ]);
  });

  it('should not reorder the teams provided by the store', () => {
    const teams = [wikinger, nixen, paddler];
    teams$.next(teams);

    render();

    expect(teams).toEqual([wikinger, nixen, paddler]);
  });

  it('should add the preselected team as registered team to the race after confirmation', async () => {
    const element = render();
    const closed = closeEmissions();

    openConfirmation(element);
    expect(document.querySelector('ngb-modal-window .modal-body p')?.textContent).toBe('Nixen hinzufügen?');
    expect(dialogButtons()[1].textContent?.trim()).toBe('general.add');
    dialogButtons()[1].click();
    await fixture.whenStable();

    expect(racesFacade.addTeamToRace).toHaveBeenCalledOnceWith({ ...nixen, registered: 'true' }, 'race-2026');
    expect(closed.length).toBe(1);
    expect(modalService.hasOpenModals()).toBeFalse();
  });

  it('should add the chosen team to the race', () => {
    const element = render();
    chooseTeam(element, 'Wikinger');

    openConfirmation(element);
    expect(document.querySelector('ngb-modal-window .modal-body p')?.textContent).toBe('Wikinger hinzufügen?');
    dialogButtons()[1].click();

    expect(racesFacade.addTeamToRace).toHaveBeenCalledOnceWith({ ...wikinger, registered: 'true' }, 'race-2026');
  });

  it('should not add a team when the confirmation is canceled', async () => {
    const element = render();
    const closed = closeEmissions();
    openConfirmation(element);

    dialogButtons()[0].click();
    await fixture.whenStable();

    expect(racesFacade.addTeamToRace).not.toHaveBeenCalled();
    expect(closed.length).toBe(0);
    expect(modalService.hasOpenModals()).toBeFalse();
  });

  it('should close without adding a team when canceling', () => {
    const element = render();
    const closed = closeEmissions();

    buttons(element)[1].click();

    expect(buttons(element)[1].textContent?.trim()).toBe('general.cancel');
    expect(closed.length).toBe(1);
    expect(racesFacade.addTeamToRace).not.toHaveBeenCalled();
  });

  it('should show no team selection without teams', () => {
    teams$.next([]);

    expect(render().querySelector('[role="combobox"]')).toBeNull();
  });

  it('should not offer to add a team without teams', () => {
    teams$.next([]);
    const element = render();

    expect(buttons(element)[0].disabled).toBeTrue();
    expect(() => openConfirmation(element)).not.toThrow();
    expect(modalService.hasOpenModals()).toBeFalse();
  });

  it('should keep the chosen team when the teams are emitted again', () => {
    const element = render();
    chooseTeam(element, 'Wikinger');
    const updatedWikinger: Team = { ...wikinger, club: 'RV Gera 1990' };

    teams$.next([updatedWikinger, nixen, paddler]);
    fixture.detectChanges();
    openConfirmation(element);

    expect(element.querySelector('.custom-select-trigger')?.textContent?.trim()).toBe('Wikinger');
    expect(document.querySelector('ngb-modal-window .modal-body p')?.textContent).toBe('Wikinger hinzufügen?');
    dialogButtons()[1].click();
    expect(racesFacade.addTeamToRace).toHaveBeenCalledOnceWith({ ...updatedWikinger, registered: 'true' }, 'race-2026');
  });

  it('should select the first team when the chosen team is no longer available', () => {
    const element = render();
    chooseTeam(element, 'Wikinger');

    teams$.next([nixen, paddler]);
    fixture.detectChanges();
    openConfirmation(element);
    dialogButtons()[1].click();

    expect(racesFacade.addTeamToRace).toHaveBeenCalledOnceWith({ ...nixen, registered: 'true' }, 'race-2026');
  });

  it('should preselect the first team when the teams arrive after initialization', () => {
    teams$.next([]);
    const element = render();

    teams$.next([wikinger, nixen, paddler]);
    fixture.detectChanges();

    expect(element.querySelector('.custom-select-trigger')?.textContent?.trim()).toBe('Nixen');
  });
});
