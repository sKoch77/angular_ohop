import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideTranslateService } from '@ngx-translate/core';
import { NumberCardComponent } from '@swimlane/ngx-charts';
import { RaceStatistics } from '../../../../../../models/statistics/races/race-statistics.model';
import { RaceData, TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../models/teams/teams.model';
import { GeneralNumbersComponent } from './general-numbers.component';

describe('GeneralNumbersComponent', () => {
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

  function teamStatistics(teamId: string, drivenDistance: number, places: number[]): TeamStatistics {
    return {
      teamId,
      drivenDistance,
      participation: places.length,
      averageRank: 2,
      bestRanking: { years: ['2024'], rank: '1' },
      places: places.map((place, index): RaceData => ({ place, averageSpeed: 10, year: `${2023 + index}` })),
    };
  }

  function team(id: string): Team {
    return { id, name: `Team ${id}`, club: 'JKRV', registered: 'false' };
  }

  let fixture: ComponentFixture<GeneralNumbersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GeneralNumbersComponent],
      providers: [provideTranslateService(), provideNoopAnimations()],
    }).compileComponents();

    fixture = TestBed.createComponent(GeneralNumbersComponent);
  });

  function render(races: RaceStatistics[], teams: TeamStatistics[], allTeams: Team[]): NumberCardComponent {
    fixture.componentRef.setInput('raceStatistics', races);
    fixture.componentRef.setInput('teamStatistics', teams);
    fixture.componentRef.setInput('teams', allTeams);
    fixture.detectChanges();
    return fixture.debugElement.query(By.css('ngx-charts-number-card')).componentInstance;
  }

  // The chart adds a label to every card, so only name and value are compared
  function cardData(cards: NumberCardComponent): { name: string; value: number }[] {
    return cards.results.map(({ name, value }: { name: string; value: number }) => ({ name, value }));
  }

  it('should show the description', () => {
    render([], [], []);

    expect(fixture.nativeElement.querySelector('p')?.textContent).toBe('statistics.general-numbers.description');
  });

  it('should show the number of races, teams, winners and the total distance', () => {
    const cards = render(
      [raceStatistics(2023), raceStatistics(2024)],
      [teamStatistics('a', 24.5, [1, 2]), teamStatistics('b', 23, [2, 1]), teamStatistics('c', 11.25, [3])],
      [team('a'), team('b'), team('c'), team('d')]
    );

    expect(cardData(cards)).toEqual([
      { name: 'statistics.general-numbers.card.races', value: 2 },
      { name: 'statistics.general-numbers.card.teams', value: 4 },
      { name: 'statistics.general-numbers.card.winners', value: 2 },
      { name: 'statistics.general-numbers.card.distance', value: 58.75 },
    ]);
    expect(cards.cardColor).toBe('#2aa3c1');
  });

  it('should count a team with several wins only once as winner', () => {
    const cards = render([raceStatistics(2023)], [teamStatistics('a', 10, [1, 1, 1])], [team('a')]);

    expect(cardData(cards)[2]).toEqual({ name: 'statistics.general-numbers.card.winners', value: 1 });
  });

  it('should show zeros without any statistics', () => {
    const cards = render([], [], []);

    expect(cardData(cards).map(card => card.value)).toEqual([0, 0, 0, 0]);
  });
});
