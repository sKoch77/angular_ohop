import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { LineChartComponent } from '@swimlane/ngx-charts';
import { Observable, of, Subject } from 'rxjs';
import { StatisticsFacade } from '../../../../../core/facades/statistics.facade';
import { TeamsFacade } from '../../../../../core/facades/teams.facade';
import { RaceStatistics } from '../../../../../models/statistics/races/race-statistics.model';
import { TeamStatistics } from '../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../models/teams/teams.model';
import { GeneralNumbersComponent } from './general-numbers/general-numbers.component';
import { ResultsStatisticsComponent } from './results-statistics.component';
import { TeamPlacesComponent } from './team-places/team-places.component';

describe('ResultsStatisticsComponent', () => {
  function raceStatistics(year: number): RaceStatistics {
    return {
      id: `statistics-${year}`,
      raceId: `race-${year}`,
      year,
      attendees: 40,
      distance: 12,
      averageSpeed: 10,
      speedFirst: 12,
      speedLast: 8,
      speedDifferenceFirstSecond: 0.2,
      speedDifferenceFirstLast: 4,
      speedDifferenceFirstAverage: 2,
    };
  }

  const teams: Team[] = [{ id: 'a', name: 'Paddel Power', club: 'JKRV', registered: 'true', arrivalDistance: 80 }];
  const teamStatistics: TeamStatistics[] = [
    {
      teamId: 'a',
      participation: 2,
      drivenDistance: 24,
      averageRank: 1,
      bestRanking: { years: ['2024'], rank: '1' },
      places: [{ year: '2024', place: 1, averageSpeed: 12 }],
    },
  ];

  let fixture: ComponentFixture<ResultsStatisticsComponent>;
  let statisticsFacade: jasmine.SpyObj<StatisticsFacade>;
  let teamsFacade: jasmine.SpyObj<TeamsFacade>;
  let storedRaceStatistics: RaceStatistics[];

  async function setup(teams$: Observable<Team[]> = of(teams)): Promise<void> {
    storedRaceStatistics = [raceStatistics(2025), raceStatistics(2023), raceStatistics(2024)];
    statisticsFacade = jasmine.createSpyObj<StatisticsFacade>('StatisticsFacade', ['loadStatistics'], {
      raceStatistics$: of(storedRaceStatistics),
      teamStatistics$: of(teamStatistics),
    });
    teamsFacade = jasmine.createSpyObj<TeamsFacade>('TeamsFacade', ['loadTeams'], { teams$ });

    await TestBed.configureTestingModule({
      imports: [ResultsStatisticsComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        provideNoopAnimations(),
        { provide: StatisticsFacade, useValue: statisticsFacade },
        { provide: TeamsFacade, useValue: teamsFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ResultsStatisticsComponent);
    fixture.detectChanges();
  }

  function sectionTitles(): string[] {
    return Array.from<HTMLElement>(
      fixture.nativeElement.querySelectorAll('section app-page-section > div > app-page-section-title .subheader-text')
    ).map(element => element.textContent ?? '');
  }

  it('should load the statistics and the teams', async () => {
    await setup();

    expect(statisticsFacade.loadStatistics).toHaveBeenCalledTimes(1);
    expect(teamsFacade.loadTeams).toHaveBeenCalledTimes(1);
  });

  it('should show the page header for the statistics', async () => {
    await setup();

    expect(fixture.nativeElement.querySelector('app-page-header h1')?.textContent).toBe('statistics.title');
  });

  it('should show all statistics sections in order', async () => {
    await setup();

    expect(sectionTitles()).toEqual([
      'statistics.general-numbers.title',
      'statistics.most-wins.title',
      'statistics.most-participations.title',
      'statistics.travel-distance.title',
      'statistics.average-speed.title',
      'statistics.speed-difference.title',
      'statistics.team-average-speed.title',
      'statistics.team-places.title',
    ]);
  });

  it('should pass the race statistics sorted by year to the statistics', async () => {
    await setup();

    const generalNumbers: GeneralNumbersComponent = fixture.debugElement.query(
      By.directive(GeneralNumbersComponent)
    ).componentInstance;
    const averageSpeedChart: LineChartComponent = fixture.debugElement.query(
      By.css('app-statistics-average-speed ngx-charts-line-chart')
    ).componentInstance;

    expect(generalNumbers.raceStatistics().map(statistic => statistic.year)).toEqual([2023, 2024, 2025]);
    expect(averageSpeedChart.results[0].series.map((point: { name: string }) => point.name)).toEqual([
      '2023',
      '2024',
      '2025',
    ]);
  });

  it('should not reorder the race statistics array of the store', async () => {
    await setup();

    expect(storedRaceStatistics.map(statistic => statistic.year)).toEqual([2025, 2023, 2024]);
  });

  it('should pass the teams and team statistics to the team statistics', async () => {
    await setup();

    const teamPlaces: TeamPlacesComponent = fixture.debugElement.query(
      By.directive(TeamPlacesComponent)
    ).componentInstance;

    expect(teamPlaces.teams()).toBe(teams);
    expect(teamPlaces.teamStatistics()).toBe(teamStatistics);
  });

  it('should not show any statistics before the teams are loaded', async () => {
    await setup(new Subject<Team[]>());

    expect(fixture.nativeElement.querySelector('section')).toBeNull();
  });
});
