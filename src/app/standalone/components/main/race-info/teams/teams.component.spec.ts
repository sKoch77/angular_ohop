import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject, firstValueFrom, Observable } from 'rxjs';
import { StatisticsFacade } from '../../../../../core/facades/statistics.facade';
import { TeamsFacade } from '../../../../../core/facades/teams.facade';
import { TeamStatistics } from '../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../models/teams/teams.model';
import { TeamsStartingLineupComponent } from './teams-starting-lineup/teams-starting-lineup.component';
import { TeamsComponent } from './teams.component';

@Component({
  selector: 'app-teams-starting-lineup',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class TeamsStartingLineupStubComponent {
  teams$ = input.required<Observable<Team[]>>();
  teamStatistics$ = input.required<Observable<TeamStatistics[]>>();
}

describe('TeamsComponent', () => {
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

  let fixture: ComponentFixture<TeamsComponent>;
  let statisticsFacade: jasmine.SpyObj<StatisticsFacade>;
  let teamsFacade: jasmine.SpyObj<TeamsFacade>;
  let teamStatistics$: BehaviorSubject<TeamStatistics[]>;
  let teams$: BehaviorSubject<Team[]>;

  function team(index: number, registered: string): Team {
    return { id: `team-${index}`, name: `Team ${index}`, club: `Club ${index}`, registered };
  }

  beforeEach(async () => {
    teamStatistics$ = new BehaviorSubject<TeamStatistics[]>([]);
    teams$ = new BehaviorSubject<Team[]>([]);
    statisticsFacade = jasmine.createSpyObj<StatisticsFacade>('StatisticsFacade', ['loadStatistics'], {
      teamStatistics$: teamStatistics$.asObservable(),
    });
    teamsFacade = jasmine.createSpyObj<TeamsFacade>('TeamsFacade', ['loadTeams'], { teams$: teams$.asObservable() });

    await TestBed.configureTestingModule({
      imports: [TeamsComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        { provide: StatisticsFacade, useValue: statisticsFacade },
        { provide: TeamsFacade, useValue: teamsFacade },
      ],
    })
      .overrideComponent(TeamsComponent, {
        remove: { imports: [TeamsStartingLineupComponent] },
        add: { imports: [TeamsStartingLineupStubComponent] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(TeamsComponent);
    fixture.detectChanges();
  });

  function attendeeNumbers(): string[] {
    return Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.race-info-slot .number')).map(
      number => number.textContent ?? ''
    );
  }

  function lineup(): TeamsStartingLineupStubComponent {
    return fixture.debugElement.query(By.directive(TeamsStartingLineupStubComponent)).componentInstance;
  }

  it('should load the statistics and the teams', () => {
    expect(statisticsFacade.loadStatistics).toHaveBeenCalledTimes(1);
    expect(teamsFacade.loadTeams).toHaveBeenCalledTimes(1);
  });

  it('should show the page header', () => {
    expect(fixture.nativeElement.querySelector('app-page-header h1')?.textContent).toBe('teams.registered.header');
  });

  it('should show the registered, free and overall starting places', () => {
    teams$.next([team(1, 'true'), team(2, 'false'), team(3, 'true')]);
    teamStatistics$.next(statistics);

    fixture.detectChanges();

    expect(attendeeNumbers()).toEqual(['2', '18', '20']);
    expect(
      Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.race-info-slot')).map(slot =>
        slot.textContent?.trim()
      )
    ).toEqual([
      '2teams.registered.race.registered',
      '18teams.registered.race.free',
      '20teams.registered.race.over-all',
    ]);
  });

  it('should not show the starting places before the statistics are loaded', () => {
    teams$.next([team(1, 'true')]);

    fixture.detectChanges();

    expect(attendeeNumbers()).toEqual([]);
  });

  it('should show all starting places as free when no team is registered', () => {
    teams$.next([team(1, 'false')]);
    teamStatistics$.next(statistics);

    fixture.detectChanges();

    expect(attendeeNumbers()).toEqual(['0', '20', '20']);
  });

  it('should pass the statistics to the starting lineup', async () => {
    teamStatistics$.next(statistics);

    expect(await firstValueFrom(lineup().teamStatistics$())).toBe(statistics);
  });

  it('should pass the teams to the starting lineup once the statistics are loaded', () => {
    const teams = [team(1, 'true')];
    teams$.next(teams);
    let received: Team[] | undefined;
    lineup()
      .teams$()
      .subscribe(value => (received = value));

    expect(received).toBeUndefined();

    teamStatistics$.next(statistics);

    expect(received).toBe(teams);
  });

  it('should show the explanation of the starting blocks calculation', () => {
    const examples = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.example-slot')).map(slot =>
      slot.querySelector('.subtitle-example-text')?.textContent?.trim()
    );

    expect(examples).toEqual([
      'starting-blocks.calculation.example',
      'starting-blocks.calculation.further_example',
      'starting-blocks.calculation.last_example',
    ]);
  });
});
