import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { Team } from '../../../../../../../models/teams/teams.model';
import { TeamListComponent } from './team-list.component';

describe('TeamListComponent', () => {
  const wikinger: Team = {
    id: 'team-1',
    name: 'Wikinger',
    club: 'KC Jena',
    registered: 'true',
    coefficient: 1.256,
    arrivalDistance: 120,
  };
  const piraten: Team = { id: 'team-2', name: 'Piraten', club: 'SV Gera', registered: 'false', coefficient: 0.9 };
  const adler: Team = {
    id: 'team-3',
    name: 'Adler',
    club: 'Kanu Erfurt',
    registered: 'true',
    coefficient: 1.1,
    arrivalDistance: 30,
  };

  let fixture: ComponentFixture<TeamListComponent>;
  let teamsFacade: jasmine.SpyObj<TeamsFacade>;
  let modalService: NgbModal;
  let teams$: BehaviorSubject<Team[]>;

  beforeEach(async () => {
    teamsFacade = jasmine.createSpyObj<TeamsFacade>('TeamsFacade', ['deleteTeam', 'updateTeam']);

    await TestBed.configureTestingModule({
      imports: [TeamListComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: TeamsFacade, useValue: teamsFacade },
      ],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'teams.management.delete.modal.description': 'Team <b>{{name}}</b> löschen?',
    });
    translateService.use('de_DE');
    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
    teams$ = new BehaviorSubject<Team[]>([piraten, wikinger, adler]);

    fixture = TestBed.createComponent(TeamListComponent);
    fixture.componentRef.setInput('teams$', teams$);
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function rows(): HTMLTableRowElement[] {
    return Array.from(element().querySelectorAll<HTMLTableRowElement>('tbody tr'));
  }

  function cells(row: HTMLTableRowElement): string[] {
    return Array.from(row.querySelectorAll('td'))
      .slice(0, 4)
      .map(cell => cell.textContent?.trim() ?? '');
  }

  function names(): string[] {
    return rows().map(row => row.querySelector('td')?.textContent?.trim() ?? '');
  }

  function header(index: number): HTMLTableCellElement {
    return element().querySelectorAll<HTMLTableCellElement>('thead th')[index];
  }

  function sortBy(index: number): void {
    header(index).click();
    fixture.detectChanges();
  }

  function search(term: string): void {
    const input = element().querySelector('#table-filtering-search') as HTMLInputElement;
    input.value = term;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function actionButton(row: number, title: string): HTMLButtonElement {
    return rows()[row].querySelector(`button[title="${title}"]`) as HTMLButtonElement;
  }

  function modal(): HTMLElement | null {
    return document.querySelector('ngb-modal-window');
  }

  function openDeleteDialog(row: number): void {
    actionButton(row, 'teams.management.delete.button.tooltip').click();
    TestBed.inject(ApplicationRef).tick();
  }

  function manyTeams(count: number): Team[] {
    return Array.from({ length: count }, (_, index) => ({
      id: `team-${index + 1}`,
      name: `Team ${String(index + 1).padStart(2, '0')}`,
      club: 'KC Jena',
      registered: 'false',
    }));
  }

  describe('table', () => {
    it('should show the teams with formatted coefficient and arrival distance', () => {
      expect(rows().map(cells)).toEqual([
        ['Piraten', 'SV Gera', '0.9', ''],
        ['Wikinger', 'KC Jena', '1.26', '120'],
        ['Adler', 'Kanu Erfurt', '1.1', '30'],
      ]);
    });

    it('should show a hint when there are no teams', () => {
      teams$.next([]);
      fixture.detectChanges();

      expect(rows().length).toBe(1);
      expect(rows()[0].textContent?.trim()).toBe('teams.management.search.filter.not-found');
    });

    it('should span the hint across all columns', () => {
      teams$.next([]);
      fixture.detectChanges();

      expect(rows()[0].querySelector('td')?.colSpan).toBe(element().querySelectorAll('thead th').length);
    });

    it('should update the table when the teams change', () => {
      teams$.next([adler]);
      fixture.detectChanges();

      expect(names()).toEqual(['Adler']);
    });
  });

  describe('filter', () => {
    it('should filter the teams by name case-insensitively and highlight the term', () => {
      search('pira');

      expect(names()).toEqual(['Piraten']);
      expect(rows()[0].querySelector('.ngb-highlight')?.textContent).toBe('Pira');
    });

    it('should filter the teams by club', () => {
      search('jena');

      expect(names()).toEqual(['Wikinger']);
    });

    it('should show the hint when no team matches', () => {
      search('xyz');

      expect(rows()[0].textContent?.trim()).toBe('teams.management.search.filter.not-found');
    });
  });

  describe('sorting', () => {
    it('should sort ascending, descending and back to the original order by name', () => {
      sortBy(0);
      expect(names()).toEqual(['Adler', 'Piraten', 'Wikinger']);

      sortBy(0);
      expect(names()).toEqual(['Wikinger', 'Piraten', 'Adler']);

      sortBy(0);
      expect(names()).toEqual(['Piraten', 'Wikinger', 'Adler']);
    });

    it('should sort by club', () => {
      sortBy(1);

      expect(names()).toEqual(['Adler', 'Wikinger', 'Piraten']);
    });

    it('should sort by coefficient', () => {
      sortBy(2);

      expect(names()).toEqual(['Piraten', 'Adler', 'Wikinger']);
    });

    it('should sort missing arrival distances first when sorting ascending by arrival distance', () => {
      sortBy(3);

      expect(names()).toEqual(['Piraten', 'Adler', 'Wikinger']);
    });

    it('should show the sort direction icon only on the sorted column', () => {
      sortBy(1);

      expect(header(1).querySelector('i')?.classList).toContain('bi-arrow-up');
      expect(header(0).querySelector('i')?.classList).toContain('bi-arrow-down-up');

      sortBy(1);

      expect(header(1).querySelector('i')?.classList).toContain('bi-arrow-down');
    });
  });

  describe('pagination', () => {
    beforeEach(() => {
      teams$.next(manyTeams(12));
      fixture.detectChanges();
    });

    function pageLink(text: string): HTMLAnchorElement {
      return Array.from(element().querySelectorAll<HTMLAnchorElement>('ngb-pagination a.page-link')).find(
        link => link.textContent?.trim() === text
      ) as HTMLAnchorElement;
    }

    async function openPage(text: string): Promise<void> {
      pageLink(text).click();
      // ngb-pagination emits pageChange asynchronously
      await fixture.whenStable();
      fixture.detectChanges();
    }

    it('should show ten teams on the first page', () => {
      expect(names().length).toBe(10);
      expect(names()[0]).toBe('Team 01');
    });

    it('should show the remaining teams on the next page', async () => {
      await openPage('2');

      expect(names()).toEqual(['Team 11', 'Team 12']);
    });

    it('should show more teams per page after changing the page size', () => {
      const select = element().querySelector('.select-page-size') as HTMLSelectElement;

      select.selectedIndex = 1;
      select.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(names().length).toBe(12);
    });

    it('should return to the first page when filtering', async () => {
      await openPage('2');

      search('Team 0');

      expect(names()).toEqual(manyTeams(9).map(team => team.name));
    });
  });

  describe('delete', () => {
    it('should ask for confirmation before deleting a team', () => {
      openDeleteDialog(1);

      expect(modal()?.querySelector('.modal-body p')?.innerHTML).toBe('Team <b>Wikinger</b> löschen?');
      expect(teamsFacade.deleteTeam).not.toHaveBeenCalled();
    });

    it('should delete the team after confirming', async () => {
      openDeleteDialog(1);

      (modal()?.querySelector('.modal-footer .btn-primary') as HTMLButtonElement).click();
      await fixture.whenStable();

      expect(teamsFacade.deleteTeam).toHaveBeenCalledOnceWith('team-1');
      expect(modal()).toBeNull();
    });

    it('should not delete the team when deletion is rejected', async () => {
      openDeleteDialog(1);

      (modal()?.querySelector('.modal-footer .btn-outline-secondary') as HTMLButtonElement).click();
      await fixture.whenStable();

      expect(teamsFacade.deleteTeam).not.toHaveBeenCalled();
      expect(modal()).toBeNull();
    });
  });

  describe('update', () => {
    it('should show the update form for the team to edit', () => {
      actionButton(2, 'teams.management.edit.button.tooltip').click();
      fixture.detectChanges();

      expect(
        element().querySelector<HTMLInputElement>('app-update-team input[placeholder="general.name"]')?.value
      ).toBe('Adler');
    });

    it('should hide the update form when it is canceled', () => {
      actionButton(2, 'teams.management.edit.button.tooltip').click();
      fixture.detectChanges();

      (element().querySelector('app-update-team .btn-outline-secondary') as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(element().querySelector('app-update-team')).toBeNull();
    });
  });
});
