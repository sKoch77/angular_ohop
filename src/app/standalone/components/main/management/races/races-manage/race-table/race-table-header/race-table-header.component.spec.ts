import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { Race } from '../../../../../../../../models/races/races.model';
import { RaceTableHeaderComponent } from './race-table-header.component';

describe('RaceTableHeaderComponent', () => {
  const race: Race = {
    id: 'race-2025',
    year: 2025,
    day: '17.05.',
    status: 'READY_TO_PUBLISH',
    teamsWithTheLongestJourney: [
      { teamName: 'Wikinger', distance: 420 },
      { teamName: 'Saale-Paddler', distance: 35 },
    ],
    teamsWithTheMostWoman: [{ teamName: 'Nixen', womanCount: 6 }],
    teamsWithTheHighestAverageAge: [{ teamName: 'Oldies', averageAge: 61.5 }],
  };

  let fixture: ComponentFixture<RaceTableHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [RaceTableHeaderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RaceTableHeaderComponent);
  });

  function render(currentRace: Race | undefined, attendees: number): HTMLElement {
    fixture.componentRef.setInput('currentRace', currentRace);
    fixture.componentRef.setInput('attendees', attendees);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function labels(element: HTMLElement): string[] {
    return Array.from(element.querySelectorAll('.span-label')).map(label => label.textContent?.trim() ?? '');
  }

  function values(element: HTMLElement): string[] {
    return Array.from(element.querySelectorAll('.span-value')).map(value => value.textContent?.trim() ?? '');
  }

  function rankings(element: HTMLElement): string[][] {
    return Array.from(element.querySelectorAll('ul.li-value')).map(list =>
      Array.from(list.querySelectorAll('li')).map(entry => entry.textContent?.trim() ?? '')
    );
  }

  it('should show all detail labels', () => {
    expect(labels(render(race, 12))).toEqual([
      'races.management.component.details.day.label',
      'races.management.component.details.attendees.label',
      'races.management.component.details.distance.label',
      'races.management.component.details.female.label',
      'races.management.component.details.age.label',
    ]);
  });

  it('should show the race date and the number of attendees', () => {
    expect(values(render(race, 12))).toEqual(['17.05.2025', '12']);
  });

  it('should list the special rankings of the race', () => {
    expect(rankings(render(race, 12))).toEqual([
      ['1: Wikinger (420 km)', '2: Saale-Paddler (35 km)'],
      ['1: Nixen (6)'],
      ['1: Oldies (races.management.component.details.age.value)'],
    ]);
  });

  it('should show the average age with the translated unit', () => {
    TestBed.inject(TranslateService).setTranslation('de_DE', {
      'races.management.component.details.age.value': '{{age}} Jahre',
    });
    TestBed.inject(TranslateService).use('de_DE');

    expect(rankings(render(race, 12))[2]).toEqual(['1: Oldies (61.5 Jahre)']);
  });

  it('should show empty rankings when the race has no statistics', () => {
    const element = render({ id: 'race-2026', year: 2026, day: '16.05.', status: 'NEW' }, 3);

    expect(rankings(element)).toEqual([[], [], []]);
  });

  it('should show an attendee count of zero', () => {
    expect(values(render(race, 0))).toEqual(['17.05.2025', '0']);
  });

  it('should only show the labels without race and attendees', () => {
    fixture.componentRef.setInput('currentRace', undefined);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(labels(element).length).toBe(5);
    expect(values(element)).toEqual([]);
    expect(rankings(element)).toEqual([]);
  });
});
