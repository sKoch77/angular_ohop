import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { BehaviorSubject, of } from 'rxjs';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { ResultFacade } from '../../../../../../../core/facades/result.facade';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { Race } from '../../../../../../../models/races/races.model';
import { Result } from '../../../../../../../models/results/results.model';
import { Team } from '../../../../../../../models/teams/teams.model';
import { RaceTableComponent } from './race-table.component';

describe('RaceTableComponent', () => {
  const race: Race = { id: 'race-2026', year: 2026, day: '16.05.', status: 'READY_TO_START' };
  const nixen: Team = { id: 'team-2', name: 'Nixen', club: 'KC Jena', registered: 'true' };

  let fixture: ComponentFixture<RaceTableComponent>;
  let resultFacade: jasmine.SpyObj<ResultFacade>;
  let teamsFacade: jasmine.SpyObj<TeamsFacade>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let modalService: NgbModal;

  beforeEach(async () => {
    resultFacade = jasmine.createSpyObj<ResultFacade>('ResultFacade', ['results$', 'setResult']);
    teamsFacade = jasmine.createSpyObj<TeamsFacade>('TeamsFacade', ['getTeamById', 'loadTeams']);
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['removeTeamFromRace']);
    teamsFacade.getTeamById.and.returnValue(of(nixen));

    await TestBed.configureTestingModule({
      imports: [RaceTableComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: ResultFacade, useValue: resultFacade },
        { provide: TeamsFacade, useValue: teamsFacade },
        { provide: RacesFacade, useValue: racesFacade },
      ],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'races.management.component.unassign-team.description': '{{teamName}} vom Rennen {{year}} abmelden?',
    });
    translateService.use('de_DE');

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
    fixture = TestBed.createComponent(RaceTableComponent);
  });

  afterEach(() => modalService.dismissAll());

  function createResults(): Result[] {
    return [
      { id: 'result-1', teamId: 'team-1', teamName: 'Wikinger', time: '01:02:10', raceId: 'race-2026' },
      { id: 'result-2', teamId: 'team-2', teamName: 'Nixen', time: '00:58:12', raceId: 'race-2026' },
      { id: 'result-3', teamId: 'team-3', teamName: 'Saale-Paddler', time: '00:59:01', raceId: 'race-2026' },
    ];
  }

  function createManyResults(count: number): Result[] {
    return Array.from({ length: count }, (_, index) => ({
      id: `result-${index + 1}`,
      teamId: `team-${index + 1}`,
      teamName: `Team ${index + 1}`,
      time: `00:${String(10 + index).padStart(2, '0')}:00`,
      raceId: 'race-2026',
    }));
  }

  function render(results: Result[], currentRace: Race | null = race): HTMLElement {
    resultFacade.results$.and.returnValue(of(results));
    fixture.componentRef.setInput('currentRace', currentRace);
    // The attendee count changes while the first change detection runs (see NG0100 test below)
    fixture.detectChanges(false);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function rows(element: HTMLElement): string[][] {
    return Array.from(element.querySelectorAll('tbody tr')).map(row =>
      Array.from(row.querySelectorAll('td'))
        .slice(0, 3)
        .map(cell => cell.textContent?.trim() ?? '')
    );
  }

  function rowButton(element: HTMLElement, rowIndex: number, buttonIndex: number): HTMLButtonElement {
    return element.querySelectorAll('tbody tr')[rowIndex].querySelectorAll('button')[buttonIndex];
  }

  function openUnassignDialog(element: HTMLElement, rowIndex: number): void {
    rowButton(element, rowIndex, 0).click();
    TestBed.inject(ApplicationRef).tick();
  }

  function dialogButtons(): HTMLButtonElement[] {
    return Array.from(document.querySelectorAll<HTMLButtonElement>('ngb-modal-window .modal-footer button'));
  }

  function pageLinks(element: HTMLElement): HTMLElement[] {
    return Array.from(element.querySelectorAll<HTMLElement>('ngb-pagination .page-link')).filter(link =>
      /\d/.test(link.textContent ?? '')
    );
  }

  function pageNumbers(element: HTMLElement): string[] {
    return pageLinks(element).map(link => link.textContent?.replace(/\D/g, '') ?? '');
  }

  describe('results', () => {
    it('should list the results of the race sorted by time', () => {
      const element = render(createResults());

      expect(resultFacade.results$).toHaveBeenCalledWith('race-2026');
      expect(rows(element)).toEqual([
        ['1', 'Nixen', '00:58:12'],
        ['2', 'Saale-Paddler', '00:59:01'],
        ['3', 'Wikinger', '01:02:10'],
      ]);
    });

    it('should not reorder the results provided by the store', () => {
      const results = createResults();

      render(results);

      expect(results.map(result => result.id)).toEqual(['result-1', 'result-2', 'result-3']);
    });

    it('should show the column headers', () => {
      const headers = Array.from(render([]).querySelectorAll('th')).map(header => header.textContent?.trim());

      expect(headers).toEqual([
        'races.management.component.table.subtitle.place',
        'races.management.component.table.subtitle.name',
        'races.management.component.table.subtitle.time',
        'general.actions',
      ]);
    });

    it('should pass the race to the table header', () => {
      const element = render(createResults());

      expect(element.querySelector('app-race-table-header .span-value')?.textContent?.trim()).toBe('16.05.2026');
    });

    it('should show the number of attendees in the table header', () => {
      const element = render(createResults());

      const values = Array.from(element.querySelectorAll('app-race-table-header .span-value'));
      expect(values.map(value => value.textContent?.trim())).toEqual(['16.05.2026', '3']);
    });

    it('should change the attendee count during the first change detection (NG0100 in dev mode)', () => {
      resultFacade.results$.and.returnValue(of(createResults()));
      fixture.componentRef.setInput('currentRace', race);

      expect(() => fixture.detectChanges()).toThrowError(/NG0100/);
    });

    it('should show an empty table without results', () => {
      expect(rows(render([]))).toEqual([]);
    });

    it('should show an empty table without race', () => {
      const element = render(createResults(), null);

      expect(resultFacade.results$).not.toHaveBeenCalled();
      expect(rows(element)).toEqual([]);
    });
  });

  describe('paging', () => {
    it('should show the first ten results', () => {
      const element = render(createManyResults(12));

      expect(rows(element).length).toBe(10);
      expect(rows(element)[9]).toEqual(['10', 'Team 10', '00:19:00']);
    });

    it('should show more results after increasing the page size', () => {
      const element = render(createManyResults(12));
      const select = element.querySelector('select.select-page-size') as HTMLSelectElement;

      select.selectedIndex = 1;
      select.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(rows(element).length).toBe(12);
    });

    it('should offer a page for every ten results', () => {
      const element = render(createManyResults(12));

      expect(pageNumbers(element)).toEqual(['1', '2']);
    });

    it('should continue the places on the next page', async () => {
      const element = render(createManyResults(12));

      pageLinks(element)[1].click();
      // ngb-pagination emits pageChange asynchronously
      await fixture.whenStable();
      fixture.detectChanges();

      expect(rows(element)).toEqual([
        ['11', 'Team 11', '00:20:00'],
        ['12', 'Team 12', '00:21:00'],
      ]);
    });
  });

  describe('time', () => {
    it('should open the time slot for the chosen result', () => {
      const element = render(createResults());

      rowButton(element, 2, 1).click();
      fixture.detectChanges();

      expect(rowButton(element, 2, 1).title).toBe('races.management.time.button.tooltip');
      expect((element.querySelector('app-race-manage-time form input') as HTMLInputElement).value).toBe('01:02:10');
    });

    it('should close the time slot when the time management is canceled', () => {
      const element = render(createResults());
      rowButton(element, 0, 1).click();
      fixture.detectChanges();

      (element.querySelector('app-race-manage-time .btn-outline-secondary') as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(element.querySelector('app-race-manage-time')).toBeNull();
    });

    it('should not show a time slot initially', () => {
      expect(render(createResults()).querySelector('app-race-manage-time')).toBeNull();
    });
  });

  describe('unassign team', () => {
    it('should ask to unassign the team of the chosen result', () => {
      const element = render(createResults());

      openUnassignDialog(element, 0);

      expect(rowButton(element, 0, 0).title).toBe('races.management.unassign.button.tooltip');
      expect(teamsFacade.getTeamById).toHaveBeenCalledOnceWith('team-2');
      expect(document.querySelector('ngb-modal-window .modal-body p')?.textContent).toBe(
        'Nixen vom Rennen 2026 abmelden?'
      );
      expect(dialogButtons().map(button => button.textContent?.trim())).toEqual(['general.no', 'general.yes']);
    });

    it('should unassign the team after confirmation', async () => {
      const element = render(createResults());
      openUnassignDialog(element, 0);

      dialogButtons()[1].click();
      await fixture.whenStable();

      expect(racesFacade.removeTeamFromRace).toHaveBeenCalledOnceWith(nixen, 'result-2', 'race-2026');
      expect(modalService.hasOpenModals()).toBeFalse();
    });

    it('should load the teams', () => {
      render(createResults());

      expect(teamsFacade.loadTeams).toHaveBeenCalledTimes(1);
    });

    it('should stop listening to the team once it has been received', () => {
      const team$ = new BehaviorSubject<Team | undefined>(nixen);
      teamsFacade.getTeamById.and.returnValue(team$);
      const element = render(createResults());

      openUnassignDialog(element, 0);

      expect(team$.observed).toBeFalse();
    });

    it('should show the team name of the result until the team is loaded', async () => {
      const team$ = new BehaviorSubject<Team | undefined>(undefined);
      teamsFacade.getTeamById.and.returnValue(team$);
      const element = render(createResults());

      openUnassignDialog(element, 0);
      expect(document.querySelector('ngb-modal-window .modal-body p')?.textContent).toBe(
        'Nixen vom Rennen 2026 abmelden?'
      );

      team$.next(nixen);
      dialogButtons()[1].click();
      await fixture.whenStable();

      expect(racesFacade.removeTeamFromRace).toHaveBeenCalledOnceWith(nixen, 'result-2', 'race-2026');
    });

    it('should keep the team when the confirmation is declined', async () => {
      const element = render(createResults());
      openUnassignDialog(element, 0);

      dialogButtons()[0].click();
      await fixture.whenStable();

      expect(racesFacade.removeTeamFromRace).not.toHaveBeenCalled();
      expect(modalService.hasOpenModals()).toBeFalse();
    });
  });
});
