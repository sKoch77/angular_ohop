import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideTranslateService } from '@ngx-translate/core';
import { BarVerticalComponent } from '@swimlane/ngx-charts';
import { Team } from '../../../../../../models/teams/teams.model';
import { TravelDistanceComponent } from './travel-distance.component';

describe('TravelDistanceComponent', () => {
  interface ChartData {
    name: string;
    value: number;
  }

  function team(id: string, arrivalDistance?: number): Team {
    return { id, name: `Team ${id}`, club: 'JKRV', registered: 'false', arrivalDistance };
  }

  let fixture: ComponentFixture<TravelDistanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TravelDistanceComponent],
      providers: [provideTranslateService(), provideNoopAnimations()],
    }).compileComponents();

    fixture = TestBed.createComponent(TravelDistanceComponent);
  });

  function render(teams: Team[]): BarVerticalComponent | undefined {
    fixture.componentRef.setInput('teams', teams);
    fixture.detectChanges();
    return fixture.debugElement.query(By.css('ngx-charts-bar-vertical'))?.componentInstance;
  }

  // The chart adds a label to every data point, so only name and value are compared
  function bars(chart: BarVerticalComponent | undefined): ChartData[] | undefined {
    return chart?.results.map(({ name, value }: ChartData) => ({ name, value }));
  }

  it('should show the description', () => {
    render([]);

    expect(fixture.nativeElement.querySelector('p')?.textContent).toBe('statistics.travel-distance.description');
  });

  it('should show the arrival distances sorted descending', () => {
    const chart = render([team('a', 120), team('b', 450), team('c', 80)]);

    expect(bars(chart)).toEqual([
      { name: 'Team b', value: 450 },
      { name: 'Team a', value: 120 },
      { name: 'Team c', value: 80 },
    ]);
  });

  it('should label the axes', () => {
    const chart = render([team('a', 120)]);

    expect(chart?.xAxisLabel).toBe('statistics.most-wins.graph.team.label');
    expect(chart?.yAxisLabel).toBe('statistics.travel-distance.graph.distance.label');
  });

  it('should treat a missing arrival distance as zero', () => {
    const chart = render([team('a'), team('b', 30)]);

    expect(bars(chart)).toEqual([
      { name: 'Team b', value: 30 },
      { name: 'Team a', value: 0 },
    ]);
  });

  it('should limit the chart to the ten teams with the longest journey', () => {
    const chart = render(Array.from({ length: 12 }, (_, index) => team(`t${index}`, (index + 1) * 10)));

    expect(bars(chart)?.map(bar => bar.value)).toEqual([120, 110, 100, 90, 80, 70, 60, 50, 40, 30]);
  });

  it('should not show the chart without teams', () => {
    expect(render([])).toBeUndefined();
  });
});
