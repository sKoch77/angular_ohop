import { ApplicationRef, Component, input, output, Type, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import jsPDF from 'jspdf';
import { BehaviorSubject, of } from 'rxjs';
import { RacesFacade } from '../../../../../core/facades/races.facade';
import { ResultFacade } from '../../../../../core/facades/result.facade';
import { Race } from '../../../../../models/races/races.model';
import { Result } from '../../../../../models/results/results.model';
import { RacesManagementComponent } from './races-management.component';
import { AddTeamComponent } from './races-manage/add-team/add-team.component';
import { RaceCreateComponent } from './races-manage/race-create/race-create.component';
import { RacePublishComponent } from './races-manage/race-publish/race-publish.component';
import { RaceTableComponent } from './races-manage/race-table/race-table.component';
import { RaceUpdateComponent } from './races-manage/race-update/race-update.component';

@Component({
  selector: 'app-race-create',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class RaceCreateStubComponent {
  terminated = output<boolean>();
}

@Component({
  selector: 'app-race-update',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class RaceUpdateStubComponent {
  currentRace = input<Race>();
  closeComponent = output<void>();
}

@Component({ selector: 'app-add-team', standalone: true, changeDetection: ChangeDetectionStrategy.Eager, template: '' })
class AddTeamStubComponent {
  currentRace = input<Race>();
  closeComponent = output<void>();
}

@Component({
  selector: 'app-race-publish',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class RacePublishStubComponent {
  currentRace = input<Race>();
  closeComponent = output<void>();
}

@Component({
  selector: 'app-race-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class RaceTableStubComponent {
  currentRace = input<Race>();
}

type ClosableStub = RaceUpdateStubComponent | AddTeamStubComponent | RacePublishStubComponent;

interface AutoTableDocument extends jsPDF {
  lastAutoTable: { body: { raw: unknown }[] };
}

describe('RacesManagementComponent', () => {
  const finishedRace: Race = { id: 'race-2025', year: 2025, location: 'SEZ Kloster', status: 'FINISHED' };
  const currentRace: Race = { id: 'race-2026', year: 2026, location: 'SEZ Kloster', status: 'READY_TO_START' };
  const results: Result[] = [
    { id: 'result-1', teamId: 'team-1', teamName: 'Wikinger', time: '01:02:10', rank: 2, raceId: 'race-2026' },
    { id: 'result-2', teamId: 'team-3', teamName: 'Saale-Paddler', time: '01:10:00', raceId: 'race-2026' },
    { id: 'result-3', teamId: 'team-2', teamName: 'Nixen', time: '00:58:12', rank: 1, raceId: 'race-2026' },
  ];

  let fixture: ComponentFixture<RacesManagementComponent>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let resultFacade: jasmine.SpyObj<ResultFacade>;
  let races$: BehaviorSubject<Race[]>;
  let modalService: NgbModal;

  beforeEach(async () => {
    races$ = new BehaviorSubject<Race[]>([finishedRace, currentRace]);
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['loadRaces', 'deleteRace'], { races$ });
    resultFacade = jasmine.createSpyObj<ResultFacade>('ResultFacade', ['loadResultsOfRace', 'results$']);
    resultFacade.results$.and.returnValue(of(results));

    await TestBed.configureTestingModule({
      imports: [RacesManagementComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        { provide: RacesFacade, useValue: racesFacade },
        { provide: ResultFacade, useValue: resultFacade },
      ],
    })
      .overrideComponent(RacesManagementComponent, {
        remove: {
          imports: [
            AddTeamComponent,
            RaceCreateComponent,
            RaceUpdateComponent,
            RaceTableComponent,
            RacePublishComponent,
          ],
        },
        add: {
          imports: [
            AddTeamStubComponent,
            RaceCreateStubComponent,
            RaceUpdateStubComponent,
            RaceTableStubComponent,
            RacePublishStubComponent,
          ],
        },
      })
      .compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'races.management.component.delete.description': 'Rennen {{year}} löschen?',
    });
    translateService.use('de_DE');

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
  });

  afterEach(() => modalService.dismissAll());

  function render(): HTMLElement {
    fixture = TestBed.createComponent(RacesManagementComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function button(element: HTMLElement, key: string): HTMLButtonElement {
    return Array.from(element.querySelectorAll<HTMLButtonElement>('app-page-header button')).find(
      entry => entry.textContent?.trim() === `races.management.button.${key}`
    ) as HTMLButtonElement;
  }

  function click(element: HTMLElement, key: string): void {
    button(element, key).click();
    fixture.detectChanges();
  }

  function stub<T>(component: Type<T>): T | undefined {
    return fixture.debugElement.query(By.directive(component))?.componentInstance;
  }

  function dialogButtons(): HTMLButtonElement[] {
    return Array.from(document.querySelectorAll<HTMLButtonElement>('ngb-modal-window .modal-footer button'));
  }

  describe('races', () => {
    it('should load the races', () => {
      render();

      expect(racesFacade.loadRaces).toHaveBeenCalledTimes(1);
    });

    it('should load the results of the first unfinished race and show it in the table', () => {
      render();

      expect(resultFacade.loadResultsOfRace).toHaveBeenCalledOnceWith('race-2026');
      expect(stub(RaceTableStubComponent)?.currentRace()).toEqual(currentRace);
    });

    it('should not load results when all races are finished', () => {
      races$.next([finishedRace]);
      render();

      expect(resultFacade.loadResultsOfRace).not.toHaveBeenCalled();
      expect(stub(RaceTableStubComponent)?.currentRace()).toBeUndefined();
    });

    it('should show the page header with all actions', () => {
      const element = render();

      expect(element.querySelector('app-page-header h1')?.textContent).toBe('races.management.heading');
      expect(
        Array.from(element.querySelectorAll('app-page-header button')).map(entry => entry.textContent?.trim())
      ).toEqual([
        'races.management.button.create',
        'races.management.button.update',
        'races.management.button.add-team',
        'races.management.button.print',
        'races.management.button.delete',
        'races.management.button.publish',
      ]);
    });
  });

  describe('child components', () => {
    it('should toggle the race creation', () => {
      const element = render();
      expect(stub(RaceCreateStubComponent)).toBeUndefined();

      click(element, 'create');
      expect(stub(RaceCreateStubComponent)).toBeDefined();

      stub(RaceCreateStubComponent)?.terminated.emit(true);
      fixture.detectChanges();
      expect(stub(RaceCreateStubComponent)).toBeUndefined();
    });

    const closableChildren: { key: string; component: Type<ClosableStub> }[] = [
      { key: 'update', component: RaceUpdateStubComponent },
      { key: 'add-team', component: AddTeamStubComponent },
      { key: 'publish', component: RacePublishStubComponent },
    ];

    closableChildren.forEach(({ key, component }) => {
      it(`should show the ${key} component with the current race until it is closed`, () => {
        const element = render();
        expect(stub(component)).toBeUndefined();

        click(element, key);
        expect(stub(component)?.currentRace()).toEqual(currentRace);

        stub(component)?.closeComponent.emit();
        fixture.detectChanges();
        expect(stub(component)).toBeUndefined();
      });
    });
  });

  describe('delete', () => {
    function openDeleteDialog(element: HTMLElement): void {
      click(element, 'delete');
      TestBed.inject(ApplicationRef).tick();
    }

    it('should ask to delete the current race', () => {
      openDeleteDialog(render());

      expect(document.querySelector('ngb-modal-window .modal-body p')?.textContent).toBe('Rennen 2026 löschen?');
      expect(dialogButtons().map(entry => entry.textContent?.trim())).toEqual(['general.no', 'general.yes']);
    });

    it('should delete the current race after confirmation', async () => {
      openDeleteDialog(render());

      dialogButtons()[1].click();
      await fixture.whenStable();

      expect(racesFacade.deleteRace).toHaveBeenCalledOnceWith('race-2026');
      expect(modalService.hasOpenModals()).toBeFalse();
    });

    it('should keep the race when the confirmation is declined', async () => {
      openDeleteDialog(render());

      dialogButtons()[0].click();
      await fixture.whenStable();

      expect(racesFacade.deleteRace).not.toHaveBeenCalled();
      expect(modalService.hasOpenModals()).toBeFalse();
    });

    it('should not offer to delete a race when all races are finished', () => {
      races$.next([finishedRace]);
      const element = render();

      expect(button(element, 'delete').disabled).toBeTrue();
      button(element, 'delete').click();

      expect(modalService.hasOpenModals()).toBeFalse();
      expect(racesFacade.deleteRace).not.toHaveBeenCalled();
    });
  });

  describe('print', () => {
    const pluginApi = jsPDF.API as unknown as Record<string, unknown>;
    let savedDocuments: { pdf: AutoTableDocument; fileName: string }[];

    beforeEach(() => {
      savedDocuments = [];
      // jsPDF copies its plugin API onto every new document, so this replaces the download
      pluginApi['save'] = function (this: AutoTableDocument, fileName: string): void {
        savedDocuments.push({ pdf: this, fileName });
      };
      jasmine.clock().install();
      jasmine.clock().mockDate(new Date('2026-05-16T12:00:00Z'));
    });

    afterEach(() => {
      jasmine.clock().uninstall();
      delete pluginApi['save'];
    });

    function print(): { pdf: AutoTableDocument; fileName: string } {
      click(render(), 'print');
      return savedDocuments[0];
    }

    it('should download the results of the current race as pdf', () => {
      const { pdf, fileName } = print();

      expect(resultFacade.results$).toHaveBeenCalledWith('race-2026');
      expect(savedDocuments.length).toBe(1);
      expect(fileName).toBe('race_2026_results_2026-05-16.pdf');
      expect(pdf.output()).toContain('(2026 - SEZ Kloster) Tj');
    });

    it('should list the results sorted by rank with unranked teams last', () => {
      const { pdf } = print();

      expect(pdf.lastAutoTable.body.map(row => row.raw)).toEqual([
        ['1', 'Nixen', '00:58:12'],
        ['2', 'Wikinger', '01:02:10'],
        ['-', 'Saale-Paddler', '01:10:00'],
      ]);
    });

    it('should add the special rankings of the race', () => {
      races$.next([
        {
          ...currentRace,
          teamsWithTheHighestAverageAge: [{ teamName: 'Oldies', averageAge: 61.5 }],
          teamsWithTheLongestJourney: [{ teamName: 'Wikinger', distance: 420 }],
          teamsWithTheMostWoman: [{ teamName: 'Nixen', womanCount: 6 }],
        },
      ]);

      const { pdf } = print();

      const output = pdf.output();
      expect(output).toContain('general.special-ranking: races.management.component.details.age.label');
      expect(output).toContain('(61.50) Tj');
      expect(output).toContain('general.special-ranking: races.management.component.details.distance.label');
      expect(output).toContain('(420 km) Tj');
      expect(output).toContain('general.special-ranking: races.management.component.details.female.label');
      expect(pdf.lastAutoTable.body.map(row => row.raw)).toEqual([['Nixen', '6']]);
    });

    it('should not offer to print when all races are finished', () => {
      races$.next([finishedRace]);
      const element = render();

      expect(button(element, 'print').disabled).toBeTrue();
    });

    it('should not print anything when all races are finished', () => {
      races$.next([finishedRace]);
      render();

      expect(() => fixture.componentInstance.printRace()).not.toThrow();

      expect(resultFacade.results$).not.toHaveBeenCalled();
      expect(savedDocuments).toEqual([]);
    });

    it('should not add special rankings without statistics', () => {
      const { pdf } = print();

      expect(pdf.output()).not.toContain('general.special-ranking');
    });
  });
});
