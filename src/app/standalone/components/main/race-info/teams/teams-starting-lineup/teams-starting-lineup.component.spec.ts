import { Component, input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../models/teams/teams.model';
import { TeamsStartingLineupComponent } from './teams-starting-lineup.component';
import { TeamsTileComponent } from './teams-tile/teams-tile.component';

@Component({
  selector: 'app-teams-tile',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '{{ position() }}:{{ team().name }}',
})
class TeamsTileStubComponent implements OnInit {
  team = input.required<Team>();
  position = input.required<number>();
  teamStatistics = input.required<TeamStatistics[]>();
  // like the real tile, which derives the statistics of its team only on initialization
  initialTeamName?: string;

  ngOnInit(): void {
    this.initialTeamName = this.team().name;
  }
}

describe('TeamsStartingLineupComponent', () => {
  const statistics: TeamStatistics[] = [
    {
      teamId: 'team-1',
      participation: 1,
      drivenDistance: 10,
      averageRank: 1,
      bestRanking: { rank: '1', years: ['2024'] },
      places: [{ year: '2024', place: 1, averageSpeed: 10 }],
    },
  ];

  let fixture: ComponentFixture<TeamsStartingLineupComponent>;
  let teams$: BehaviorSubject<Team[]>;
  let teamStatistics$: Subject<TeamStatistics[]>;

  function team(index: number, coefficient: number, registered = 'true'): Team {
    return { id: `team-${index}`, name: `Team ${index}`, club: `Club ${index}`, registered, coefficient };
  }

  beforeEach(async () => {
    teams$ = new BehaviorSubject<Team[]>([]);
    teamStatistics$ = new Subject<TeamStatistics[]>();

    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [TeamsStartingLineupComponent],
    })
      .overrideComponent(TeamsStartingLineupComponent, {
        remove: { imports: [TeamsTileComponent] },
        add: { imports: [TeamsTileStubComponent] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(TeamsStartingLineupComponent);
    fixture.componentRef.setInput('teams$', teams$.asObservable());
    fixture.componentRef.setInput('teamStatistics$', teamStatistics$.asObservable());
  });

  function render(teams: Team[]): void {
    teams$.next(teams);
    fixture.detectChanges();
    teamStatistics$.next(statistics);
    fixture.detectChanges();
  }

  function rows(): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll(':scope > .row'));
  }

  function tiles(row: HTMLElement): string[] {
    return Array.from(row.querySelectorAll('app-teams-tile')).map(tile => tile.textContent ?? '');
  }

  function emptyTiles(count: number, start = 1): string[] {
    return Array.from({ length: count }, (_, index) => `${start + index}:empty`);
  }

  it('should not show the starting lineup before the statistics are available', () => {
    teams$.next([team(1, 5)]);

    fixture.detectChanges();

    expect(rows().length).toBe(0);
  });

  it('should show both rows with their headings', () => {
    render([team(1, 5)]);

    expect(rows().map(row => row.querySelector('.subheader-text')?.textContent)).toEqual([
      'teams.starting-position.row 1',
      'teams.starting-position.row 2',
    ]);
  });

  it('should place the registered teams by descending coefficient and fill the free places', () => {
    render([team(1, 2), team(2, 9), team(3, 5, 'false'), { ...team(4, 0), coefficient: undefined }]);

    expect(tiles(rows()[0])).toEqual(['1:Team 2', '2:Team 1', '3:Team 4', ...emptyTiles(7, 4)]);
    expect(tiles(rows()[1])).toEqual(emptyTiles(10));
  });

  it('should move the teams after the tenth place to the second row', () => {
    const teams = Array.from({ length: 12 }, (_, index) => team(index + 1, 100 - index));

    render(teams);

    expect(tiles(rows()[0])).toEqual(teams.slice(0, 10).map((entry, index) => `${index + 1}:${entry.name}`));
    expect(tiles(rows()[1])).toEqual(['1:Team 11', '2:Team 12', ...emptyTiles(8, 3)]);
  });

  it('should pass the statistics to the tiles', () => {
    const teams = Array.from({ length: 11 }, (_, index) => team(index + 1, 100 - index));
    render(teams);

    const stubs = fixture.debugElement
      .queryAll(By.directive(TeamsTileStubComponent))
      .map(debugElement => debugElement.componentInstance as TeamsTileStubComponent);

    expect(stubs.every(stub => stub.teamStatistics() === statistics)).toBeTrue();
  });

  it('should show only free places when no team is registered', () => {
    render([team(1, 5, 'false')]);

    expect(tiles(rows()[0])).toEqual(emptyTiles(10));
    expect(tiles(rows()[1])).toEqual(emptyTiles(10));
  });

  it('should not show any places for an empty team list', () => {
    render([]);

    expect(tiles(rows()[0])).toEqual([]);
    expect(tiles(rows()[1])).toEqual([]);
  });

  it('should update the lineup when the teams change', () => {
    render([team(1, 5)]);

    teams$.next([team(1, 5), team(2, 7)]);
    fixture.detectChanges();

    expect(tiles(rows()[0]).slice(0, 3)).toEqual(['1:Team 2', '2:Team 1', '3:empty']);
  });

  it('should initialize a new tile when another team takes a place', () => {
    render([team(1, 5)]);

    teams$.next([team(1, 5), team(2, 7)]);
    fixture.detectChanges();

    const firstTile = fixture.debugElement.query(By.directive(TeamsTileStubComponent))
      .componentInstance as TeamsTileStubComponent;
    expect(firstTile.initialTeamName).toBe('Team 2');
  });
});
