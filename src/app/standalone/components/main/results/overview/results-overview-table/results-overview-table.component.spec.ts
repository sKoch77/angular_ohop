import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { Result } from '../../../../../../models/results/results.model';
import { ResultsOverviewTableComponent } from './results-overview-table.component';

describe('ResultsOverviewTableComponent', () => {
  const results: Result[] = ['Paddel Power', 'Wasserratten', 'Saale Kanuten', 'Kanu Kids', 'Ruderfreunde'].map(
    (teamName, index) => ({
      teamId: `t${index + 1}`,
      teamName,
      time: `${12 - index},000 km`,
      raceId: 'race-2025',
    })
  );

  let fixture: ComponentFixture<ResultsOverviewTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResultsOverviewTableComponent, TranslateModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(ResultsOverviewTableComponent);
  });

  function render(data: Result[] = results): HTMLElement {
    fixture.componentRef.setInput('results', data);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function rows(): HTMLElement[] {
    return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.result-table-row'));
  }

  function rowText(row: HTMLElement, selector: string): string | undefined {
    return row.querySelector(selector)?.textContent?.trim();
  }

  it('should show the translated table header', () => {
    const header = render().querySelector('.result-table-header');

    expect(Array.from(header?.querySelectorAll('span, .table-header-left') ?? []).map(e => e.textContent)).toEqual([
      'general.place',
      'teams.management.table.header.name',
      'general.team',
      'races.results.table.subtitle.time',
      'general.time',
    ]);
  });

  it('should show one row per result with team name and time in the given order', () => {
    render();

    expect(rows().map(row => rowText(row, '.team-name'))).toEqual(results.map(result => result.teamName));
    expect(rows().map(row => rowText(row, '.table-cell .team-time'))).toEqual(results.map(result => result.time));
  });

  it('should show medal icons with the medal colors for the first three places', () => {
    render();

    const medals = rows()
      .slice(0, 3)
      .map(row => row.querySelector<HTMLElement>('.icon-wrapper'));

    expect(medals.map(medal => medal?.textContent?.trim())).toEqual(['1', '2', '3']);
    expect(medals.map(medal => medal?.style.getPropertyValue('--medal-color'))).toEqual([
      '#f59e0b',
      '#c0c0c0',
      '#b45309',
    ]);
    expect(medals.map(medal => medal?.style.getPropertyValue('--medal-color-light'))).toEqual([
      '#fbbf24',
      '#dcdcdc',
      '#d97706',
    ]);
    expect(rows().map(row => row.querySelector('.vertical-divider') !== null)).toEqual([
      true,
      true,
      true,
      false,
      false,
    ]);
  });

  it('should show plain positions from the fourth place on', () => {
    render();

    expect(rows().map(row => rowText(row, '.position-text'))).toEqual([undefined, undefined, undefined, '4', '5']);
    expect(rows()[3].querySelector('.icon-wrapper')).toBeNull();
  });

  it('should color team name and time of the podium places', () => {
    render();

    const colorClasses = rows().map(row =>
      Array.from(row.querySelector('.team-name')?.classList ?? []).filter(name => name.startsWith('color-corporate'))
    );

    expect(colorClasses).toEqual([
      ['color-corporate-gold'],
      ['color-corporate-silver'],
      ['color-corporate-bronze'],
      [],
      [],
    ]);
    expect(rows()[0].querySelectorAll('.team-time.color-corporate-gold').length).toBe(2);
  });

  it('should mark only the first team as winner', () => {
    render();

    expect(rows().map(row => rowText(row, '.badge'))).toEqual([
      'general.winner',
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
  });

  it('should only show the header without results', () => {
    const element = render([]);

    expect(element.querySelector('.result-table-header')).not.toBeNull();
    expect(rows().length).toBe(0);
  });
});
