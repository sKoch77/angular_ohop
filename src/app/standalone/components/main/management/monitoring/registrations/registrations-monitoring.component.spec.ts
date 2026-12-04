import { ApplicationRef, Component, input, output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { jsPDF } from 'jspdf';
import { Observable, of } from 'rxjs';
import { Member, RaceRegistration } from '../../../../../../models/race-registrations/race-registrations.model';
import { Race } from '../../../../../../models/races/races.model';
import { RegistrationMemberListUpdateComponent } from './registration-member-list-update/registration-member-list-update.component';
import { RegistrationStatusUpdateComponent } from './registration-status-update/registration-status-update.component';
import { RegistrationTeamSwitchComponent } from './registration-team-switch/registration-team-switch.component';
import { RegistrationsMonitoringComponent } from './registrations-monitoring.component';

@Component({ selector: 'app-registration-status-update', standalone: true, template: '' })
class RegistrationStatusUpdateStubComponent {
  currentRaceRegistration = input<RaceRegistration>();
  currentRaceId = input<string>();
  closeSlot = output<void>();
}

@Component({ selector: 'app-registration-member-list-update', standalone: true, template: '' })
class RegistrationMemberListUpdateStubComponent {
  currentRaceRegistration = input<RaceRegistration>();
  closeSlot = output<void>();
}

@Component({ selector: 'app-registration-team-switch', standalone: true, template: '' })
class RegistrationTeamSwitchStubComponent {
  registration = input<RaceRegistration>();
  closeSlot = output<boolean>();
}

interface SavedPdf {
  fileName: string;
  content: string;
}

describe('RegistrationsMonitoringComponent', () => {
  const createMembers = (total: number, women: number, men = 'Male', woman = 'Female'): Member[] =>
    Array.from({ length: total }, (_, index) => ({
      firstName: `Vorname${index + 1}`,
      lastName: `Nachname${index + 1}`,
      gender: index < women ? woman : men,
      age: '30',
    }));
  const createRegistration = (
    id: string,
    teamName: string,
    values: Partial<RaceRegistration> = {}
  ): RaceRegistration => ({
    id,
    teamName,
    teamLeader: `Leitung ${teamName}`,
    contact: `${id}@example.com`,
    status: 'NEW',
    members: [],
    ...values,
  });

  const drachenboot = createRegistration('registration-1', 'Drachenboot Jena', {
    status: 'APPROVED',
    teamLeader: 'Max Mustermann',
    members: createMembers(15, 6),
  });
  const wasserratten = createRegistration('registration-2', 'Wasserratten', {
    status: 'OBSOLETE',
    contact: 'ratten@kanu.de',
  });
  const paddelfreunde = createRegistration('registration-3', 'Paddelfreunde', { members: undefined });
  const registrations = [drachenboot, wasserratten, paddelfreunde];
  const race: Race = { id: 'race-2026', year: 2026, status: 'READY_TO_START' };
  const pdfApi = jsPDF.API as unknown as { save?: (this: jsPDF, fileName: string) => jsPDF };

  let fixture: ComponentFixture<RegistrationsMonitoringComponent>;
  let modalService: NgbModal;
  let savedPdfs: SavedPdf[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistrationsMonitoringComponent, TranslateModule.forRoot()],
    })
      .overrideComponent(RegistrationsMonitoringComponent, {
        remove: {
          imports: [
            RegistrationStatusUpdateComponent,
            RegistrationMemberListUpdateComponent,
            RegistrationTeamSwitchComponent,
          ],
        },
        add: {
          imports: [
            RegistrationStatusUpdateStubComponent,
            RegistrationMemberListUpdateStubComponent,
            RegistrationTeamSwitchStubComponent,
          ],
        },
      })
      .compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'race.registration.status.new': 'Neu',
      'race.registration.status.approved': 'Bestätigt',
      'race.registration.status.obsolete': 'Veraltet',
      'race.registration.status.complete': 'Vollständig',
      'race.registration.status.incomplete': 'Unvollständig',
    });
    translateService.use('de_DE');
    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);

    // jsPDF copies the methods of its API object onto every new document, which replaces the download
    savedPdfs = [];
    pdfApi.save = function (fileName: string): jsPDF {
      savedPdfs.push({ fileName, content: this.output() });
      return this;
    };

    fixture = TestBed.createComponent(RegistrationsMonitoringComponent);
  });

  afterEach(() => {
    delete pdfApi.save;
    modalService.dismissAll();
  });

  function render(
    raceRegistrations$: Observable<RaceRegistration[] | undefined>,
    currentRace$: Observable<Race | undefined> = of(race)
  ): void {
    fixture.componentRef.setInput('raceRegistrations$', raceRegistrations$);
    fixture.componentRef.setInput('currentRace$', currentRace$);
    fixture.detectChanges();
  }

  function rows(): HTMLTableRowElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('tbody tr'));
  }

  function cells(): string[][] {
    return rows().map(row => Array.from(row.cells, cell => cell.textContent?.trim() ?? '').slice(0, 3));
  }

  function teamNames(): string[] {
    return cells().map(([teamName]) => teamName);
  }

  function search(term: string): void {
    const searchInput: HTMLInputElement = fixture.nativeElement.querySelector('#table-filtering-search');
    searchInput.value = term;
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function header(index: number): HTMLTableCellElement {
    return fixture.nativeElement.querySelectorAll('thead th')[index];
  }

  function sortBy(index: number): void {
    header(index).click();
    fixture.detectChanges();
  }

  function action(rowIndex: number, icon: string): HTMLButtonElement {
    return rows()[rowIndex].querySelector(`i.bi-${icon}`)?.closest('button') as HTMLButtonElement;
  }

  function clickAction(rowIndex: number, icon: string): void {
    action(rowIndex, icon).click();
    fixture.detectChanges();
  }

  function stub<T>(type: new (...args: never[]) => T): T | undefined {
    return fixture.debugElement.query(By.directive(type))?.componentInstance;
  }

  describe('table', () => {
    it('should show team name, translated status and member list status of every registration', () => {
      render(of(registrations));

      expect(cells()).toEqual([
        ['Drachenboot Jena', 'Bestätigt', 'Vollständig'],
        ['Wasserratten', 'Veraltet', 'Unvollständig'],
        ['Paddelfreunde', 'Neu', 'Unvollständig'],
      ]);
    });

    it('should color the status and the member list status', () => {
      render(of(registrations));

      expect(rows().map(row => [row.cells[1].className, row.cells[2].className])).toEqual([
        ['color-corporate-dark', 'color-corporate-green'],
        ['color-corporate-red', 'color-corporate-orange'],
        ['color-corporate', 'color-corporate-orange'],
      ]);
    });

    it('should show a hint when there are no registrations', () => {
      render(of(undefined));

      expect(cells()).toEqual([['general.table.elements.not-found']]);
    });

    it('should require more than 14 members and more than 5 women for a complete member list', () => {
      render(
        of([
          createRegistration('a', 'Zu wenige Mitglieder', { members: createMembers(14, 6) }),
          createRegistration('b', 'Zu wenige Frauen', { members: createMembers(15, 5) }),
          createRegistration('c', 'Vollständig', { members: createMembers(15, 6) }),
        ])
      );

      expect(cells().map(([, , memberStatus]) => memberStatus)).toEqual([
        'Unvollständig',
        'Unvollständig',
        'Vollständig',
      ]);
    });

    it('should count members with the stored gender "Male" as men regardless of the case', () => {
      render(
        of([
          createRegistration('a', 'Nur Männer', { members: createMembers(15, 0) }),
          createRegistration('b', 'Zu wenige Frauen', { members: createMembers(15, 5, 'MALE', 'FEMALE') }),
          createRegistration('c', 'Vollständig', { members: createMembers(15, 6, 'male', 'female') }),
        ])
      );

      expect(cells().map(([, , memberStatus]) => memberStatus)).toEqual([
        'Unvollständig',
        'Unvollständig',
        'Vollständig',
      ]);
      expect(rows()[0].cells[2].className).toBe('color-corporate-orange');
    });

    it('should use dedicated tooltips for the print and status actions', () => {
      render(of(registrations));

      expect(action(0, 'filetype-pdf').title).toBe('race.registration.table.action.print.tooltip');
      expect(action(0, 'pencil-fill').title).toBe('race.registration.select-status.title');
    });
  });

  describe('filtering', () => {
    it('should filter case-insensitively by the team name', () => {
      render(of(registrations));

      search('PADDEL');

      expect(teamNames()).toEqual(['Paddelfreunde']);
    });

    it('should filter by team leader and contact, which are not shown in the table', () => {
      render(of(registrations));

      search('mustermann');
      expect(teamNames()).toEqual(['Drachenboot Jena']);

      search('kanu.de');
      expect(teamNames()).toEqual(['Wasserratten']);
    });

    it('should filter by the translated status', () => {
      render(of(registrations));

      search('veraltet');

      expect(teamNames()).toEqual(['Wasserratten']);
    });

    it('should show a hint when no registration matches the filter', () => {
      render(of(registrations));

      search('Segeln');

      expect(cells()).toEqual([['general.table.elements.not-found']]);
    });
  });

  describe('sorting', () => {
    it('should sort by team name ascending, descending and back to the original order', () => {
      render(of(registrations));

      sortBy(0);
      expect(teamNames()).toEqual(['Drachenboot Jena', 'Paddelfreunde', 'Wasserratten']);
      expect(header(0).querySelector('i')?.classList).toContain('bi-arrow-up');

      sortBy(0);
      expect(teamNames()).toEqual(['Wasserratten', 'Paddelfreunde', 'Drachenboot Jena']);
      expect(header(0).querySelector('i')?.classList).toContain('bi-arrow-down');

      sortBy(0);
      expect(teamNames()).toEqual(['Drachenboot Jena', 'Wasserratten', 'Paddelfreunde']);
      expect(header(0).querySelector('i')?.classList).toContain('bi-arrow-down-up');
    });

    it('should sort by the translated status', () => {
      render(of(registrations));

      sortBy(1);

      expect(cells().map(([, status]) => status)).toEqual(['Bestätigt', 'Neu', 'Veraltet']);
    });

    it('should sort by the member list status', () => {
      render(of(registrations));

      sortBy(2);
      sortBy(2);

      expect(cells().map(([, , memberStatus]) => memberStatus)).toEqual([
        'Vollständig',
        'Unvollständig',
        'Unvollständig',
      ]);
      expect(header(2).querySelector('i')?.classList).toContain('bi-arrow-down');
    });
  });

  describe('paging', () => {
    const manyRegistrations = (count: number): RaceRegistration[] =>
      Array.from({ length: count }, (_, index) => createRegistration(`id-${index + 1}`, `Team ${index + 1}`));

    // ngb-pagination emits page changes asynchronously
    async function goToPage(page: string): Promise<void> {
      const links = Array.from<HTMLAnchorElement>(fixture.nativeElement.querySelectorAll('a.page-link'));
      links.find(link => link.textContent?.trim() === page)?.click();
      await fixture.whenStable();
      fixture.detectChanges();
    }

    it('should show ten registrations per page and switch to the next page', async () => {
      render(of(manyRegistrations(12)));
      expect(rows().length).toBe(10);

      await goToPage('2');

      expect(teamNames()).toEqual(['Team 11', 'Team 12']);
    });

    it('should show more registrations on the first page after changing the page size', async () => {
      render(of(manyRegistrations(17)));
      await goToPage('2');
      expect(teamNames()[0]).toBe('Team 11');
      const select: HTMLSelectElement = fixture.nativeElement.querySelector('select.select-page-size');

      select.selectedIndex = 1;
      select.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(rows().length).toBe(15);
      expect(teamNames()[0]).toBe('Team 1');
    });
  });

  describe('slots', () => {
    it('should open the status update for the registration and the current race', () => {
      render(of(registrations));

      clickAction(1, 'pencil-fill');

      expect(stub(RegistrationStatusUpdateStubComponent)?.currentRaceRegistration()).toEqual(wasserratten);
      expect(stub(RegistrationStatusUpdateStubComponent)?.currentRaceId()).toBe('race-2026');
    });

    it('should pass an empty race id to the status update without a current race', () => {
      render(of(registrations), of(undefined));

      clickAction(0, 'pencil-fill');

      expect(stub(RegistrationStatusUpdateStubComponent)?.currentRaceId()).toBe('');
    });

    it('should close the status update when it requests to close', () => {
      render(of(registrations));
      clickAction(0, 'pencil-fill');

      stub(RegistrationStatusUpdateStubComponent)?.closeSlot.emit();
      fixture.detectChanges();

      expect(stub(RegistrationStatusUpdateStubComponent)).toBeUndefined();
    });

    it('should close the open status update when editing the status of another registration', () => {
      render(of(registrations));
      clickAction(0, 'pencil-fill');

      clickAction(2, 'pencil-fill');

      expect(stub(RegistrationStatusUpdateStubComponent)).toBeUndefined();
    });

    it('should open and close the member list update for the registration', () => {
      render(of(registrations));

      clickAction(2, 'person-gear');
      expect(stub(RegistrationMemberListUpdateStubComponent)?.currentRaceRegistration()).toEqual(paddelfreunde);

      stub(RegistrationMemberListUpdateStubComponent)?.closeSlot.emit();
      fixture.detectChanges();
      expect(stub(RegistrationMemberListUpdateStubComponent)).toBeUndefined();
    });

    it('should open and close the team switch for the registration', () => {
      render(of(registrations));

      clickAction(0, 'arrow-left-right');
      expect(stub(RegistrationTeamSwitchStubComponent)?.registration()).toEqual(drachenboot);

      stub(RegistrationTeamSwitchStubComponent)?.closeSlot.emit(true);
      fixture.detectChanges();
      expect(stub(RegistrationTeamSwitchStubComponent)).toBeUndefined();
    });

    it('should not show any slot initially', () => {
      render(of(registrations));

      expect(stub(RegistrationStatusUpdateStubComponent)).toBeUndefined();
      expect(stub(RegistrationMemberListUpdateStubComponent)).toBeUndefined();
      expect(stub(RegistrationTeamSwitchStubComponent)).toBeUndefined();
    });
  });

  describe('details', () => {
    function openDetails(rowIndex: number): void {
      action(rowIndex, 'eye').click();
      TestBed.inject(ApplicationRef).tick();
    }

    it('should show the details of the registration in a dialog', () => {
      const open = spyOn(modalService, 'open').and.callThrough();
      render(of(registrations));

      openDetails(0);

      expect(open).toHaveBeenCalledOnceWith(jasmine.anything(), { centered: true });
      expect(document.querySelector('ngb-modal-window .modal-title')?.textContent?.trim()).toBe(
        'race.registration.details.title'
      );
      expect(
        Array.from(document.querySelectorAll('ngb-modal-window app-registration-details .value'), value =>
          value.textContent?.trim()
        )
      ).toEqual(['Drachenboot Jena', 'Max Mustermann', 'registration-1@example.com', '', 'Bestätigt', 'Vollständig']);
    });

    it('should close the details dialog', () => {
      const dismissAll = spyOn(modalService, 'dismissAll').and.callThrough();
      render(of(registrations));
      openDetails(1);

      const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('ngb-modal-window .modal-footer button'));
      expect(buttons.map(button => button.textContent?.trim())).toEqual(['general.close']);
      buttons[0].click();

      expect(dismissAll).toHaveBeenCalled();
    });
  });

  describe('member list export', () => {
    it('should download the member list of the team as pdf', () => {
      render(of(registrations));

      action(0, 'filetype-pdf').click();

      expect(savedPdfs.length).toBe(1);
      expect(savedPdfs[0].fileName).toBe('memberlist_Drachenboot Jena.pdf');
      expect(savedPdfs[0].content).toContain('(race.registration.form.member.label - Drachenboot Jena)');
      expect(savedPdfs[0].content).toContain('(general.name)');
      expect(savedPdfs[0].content).toContain('(Vorname1 Nachname1)');
      expect(savedPdfs[0].content).toContain('(Vorname15 Nachname15)');
    });

    it('should translate the gender of the members in the pdf', () => {
      TestBed.inject(TranslateService).setTranslation(
        'de_DE',
        { 'race.registration.gender.male': 'Mann', 'race.registration.gender.female': 'Frau' },
        true
      );
      render(of(registrations));

      action(0, 'filetype-pdf').click();

      expect(savedPdfs[0].content).toContain('(Mann)');
      expect(savedPdfs[0].content).toContain('(Frau)');
      expect(savedPdfs[0].content).not.toContain('(Male)');
      expect(savedPdfs[0].content).not.toContain('(Female)');
    });

    it('should download a pdf without member table for a registration without members', () => {
      render(of(registrations));

      action(2, 'filetype-pdf').click();

      expect(savedPdfs[0].fileName).toBe('memberlist_Paddelfreunde.pdf');
      expect(savedPdfs[0].content).toContain('(race.registration.form.member.label - Paddelfreunde)');
      expect(savedPdfs[0].content).not.toContain('(general.name)');
    });
  });
});
