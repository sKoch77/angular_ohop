import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { LineChartComponent } from '@swimlane/ngx-charts';
import { RaceData, TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../models/teams/teams.model';
import { TeamAverageSpeedComponent } from './team-average-speed.component';

describe('TeamAverageSpeedComponent', () => {
  function teamStatistics(teamId: string, places: RaceData[]): TeamStatistics {
    return {
      teamId,
      places,
      participation: places.length,
      drivenDistance: 24,
      averageRank: 2,
      bestRanking: { years: ['2024'], rank: '1' },
    };
  }

  const teams: Team[] = [
    { id: 'a', name: 'Paddel Power', club: 'JKRV', registered: 'true' },
    { id: 'b', name: 'Wasserratten', club: 'TKV', registered: 'false' },
    { id: 'c', name: 'Saale Kanuten', club: 'TKV', registered: 'false' },
  ];
  const statistics: TeamStatistics[] = [
    teamStatistics('a', [
      { year: '2024', place: 1, averageSpeed: 12.4 },
      { year: '2023', place: 2, averageSpeed: 11.8 },
    ]),
    teamStatistics('b', [{ year: '2024', place: 3, averageSpeed: 10.1 }]),
  ];

  let fixture: ComponentFixture<TeamAverageSpeedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamAverageSpeedComponent],
      providers: [provideTranslateService(), provideNoopAnimations()],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'statistics.team-average-speed.label.title': 'Durchschnittsgeschwindigkeit {{teamName}}',
    });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(TeamAverageSpeedComponent);
  });

  async function render(teamList: Team[] = teams, teamStatisticList: TeamStatistics[] = statistics): Promise<void> {
    fixture.componentRef.setInput('teamStatistics', teamStatisticList);
    fixture.componentRef.setInput('teams', teamList);
    fixture.detectChanges();
    await fixture.whenStable();
  }

  function select(): HTMLSelectElement {
    return fixture.nativeElement.querySelector('select');
  }

  async function selectTeam(id: string): Promise<void> {
    select().value = id;
    select().dispatchEvent(new Event('change'));
    fixture.detectChanges();
    await fixture.whenStable();
  }

  function chart(): LineChartComponent | undefined {
    return fixture.debugElement.query(By.css('ngx-charts-line-chart'))?.componentInstance;
  }

  it('should offer all teams for selection after a disabled placeholder', async () => {
    await render();

    const options = Array.from(select().options);
    expect(options.map(option => option.textContent?.trim())).toEqual([
      'teams.search.filter.placeholder',
      'Paddel Power',
      'Wasserratten',
      'Saale Kanuten',
    ]);
    expect(options[0].disabled).toBeTrue();
  });

  it('should preselect the first team and show its average speed per year in ascending order', async () => {
    await render();

    expect(select().value).toBe('a');
    expect(chart()?.results).toEqual([
      {
        name: 'Durchschnittsgeschwindigkeit Paddel Power',
        series: [
          { name: '2023', value: 11.8 },
          { name: '2024', value: 12.4 },
        ],
      },
    ]);
  });

  it('should label the axes', async () => {
    await render();

    expect(chart()?.xAxisLabel).toBe('statistics.average-speed.graph.year.label');
    expect(chart()?.yAxisLabel).toBe('statistics.average-speed.graph.velocity.label');
  });

  it('should show the average speeds of the selected team', async () => {
    await render();

    await selectTeam('b');

    expect(chart()?.results).toEqual([
      { name: 'Durchschnittsgeschwindigkeit Wasserratten', series: [{ name: '2024', value: 10.1 }] },
    ]);
  });

  it('should preselect the first team when the teams arrive later', async () => {
    await render([]);
    expect(chart()).toBeUndefined();

    fixture.componentRef.setInput('teams', teams);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(select().value).toBe('a');
    expect(chart()?.results[0].name).toBe('Durchschnittsgeschwindigkeit Paddel Power');
  });

  it('should not show a chart without team statistics', async () => {
    await render(teams, []);

    expect(chart()).toBeUndefined();
  });

  // Known issue: selecting a team without statistics keeps the chart of the previously selected team
  it('should keep the previous chart when the selected team has no statistics', async () => {
    await render();

    await selectTeam('c');

    expect(chart()?.results[0].name).toBe('Durchschnittsgeschwindigkeit Paddel Power');
  });
});
