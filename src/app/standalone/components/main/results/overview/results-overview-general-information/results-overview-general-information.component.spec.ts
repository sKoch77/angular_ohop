import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AccountFacade } from '../../../../../../core/facades/account.facade';
import { RacesFacade } from '../../../../../../core/facades/races.facade';
import { Language } from '../../../../../../models/configurations/configurations.model';
import { Race } from '../../../../../../models/races/races.model';
import { Result } from '../../../../../../models/results/results.model';
import { ResultsOverviewGeneralInformationComponent } from './results-overview-general-information.component';

describe('ResultsOverviewGeneralInformationComponent', () => {
  const race2024: Race = {
    id: 'race-2024',
    year: 2024,
    status: 'FINISHED',
    distance: 12.5,
    attendees: 48,
    description_de: '<b>Rekord</b> im Jahr 2024',
    description_en: '<b>Record</b> in 2024',
  };
  const race2025: Race = {
    id: 'race-2025',
    year: 2025,
    status: 'FINISHED',
    distance: 13.1,
    attendees: 52,
    description_de: 'Beschreibung 2025',
    description_en: 'Description 2025',
  };
  const race2026: Race = { id: 'race-2026', year: 2026, status: 'READY_TO_START' };
  const german: Language = { id: 'de_DE', shortName: 'DE' };
  const english: Language = { id: 'en_US', shortName: 'EN' };
  const results: Result[] = [
    { teamId: 't1', teamName: 'Paddel Power', time: '12,500 km', raceId: 'race-2025' },
    { teamId: 't2', teamName: 'Wasserratten', time: '12,100 km', raceId: 'race-2025' },
    { teamId: 't3', teamName: 'Saale Kanuten', time: '11,900 km', raceId: 'race-2025' },
  ];

  let fixture: ComponentFixture<ResultsOverviewGeneralInformationComponent>;
  let races$: BehaviorSubject<Race[]>;
  let language$: BehaviorSubject<Language | null>;
  let selectedRaces: Race[];

  beforeEach(async () => {
    races$ = new BehaviorSubject<Race[]>([race2024, race2026, race2025]);
    language$ = new BehaviorSubject<Language | null>(german);
    const accountFacade = jasmine.createSpyObj<AccountFacade>('AccountFacade', ['getSelectedLanguage']);
    accountFacade.getSelectedLanguage.and.returnValue(language$ as Observable<Language>);

    await TestBed.configureTestingModule({
      imports: [ResultsOverviewGeneralInformationComponent],
      providers: [
        provideTranslateService(),
        { provide: RacesFacade, useValue: jasmine.createSpyObj<RacesFacade>('RacesFacade', [], { races$ }) },
        { provide: AccountFacade, useValue: accountFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ResultsOverviewGeneralInformationComponent);
    selectedRaces = [];
    fixture.componentInstance.selectedRace.subscribe(race => selectedRaces.push(race));
  });

  function render(data: Result[] | null = results, language: Language | null = german): HTMLElement {
    language$.next(language);
    fixture.componentRef.setInput('results', data);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function text(selector: string): string[] {
    return Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll(selector)).map(
      element => element.textContent?.trim() ?? ''
    );
  }

  function selectYear(index: number): void {
    fixture.nativeElement.querySelector('[role="combobox"]').click();
    fixture.detectChanges();
    fixture.nativeElement.querySelectorAll('[role="option"]')[index].click();
    fixture.detectChanges();
  }

  describe('race selection', () => {
    it('should emit the newest finished race on init', () => {
      render();

      expect(selectedRaces).toEqual([race2025]);
    });

    it('should offer only finished races sorted by year descending', () => {
      render();

      fixture.nativeElement.querySelector('[role="combobox"]').click();
      fixture.detectChanges();

      expect(text('app-page-section-title .subheader-text')[0]).toBe('general.year');
      expect(text('[role="option"]')).toEqual(['2025', '2024']);
    });

    it('should emit the race chosen in the year select box', () => {
      render();

      selectYear(1);

      expect(selectedRaces).toEqual([race2025, race2024]);
    });

    it('should neither show the year select box nor emit without finished races', () => {
      races$.next([race2026]);

      const element = render();

      expect(element.querySelector('app-results-overview-select-box')).toBeNull();
      expect(selectedRaces).toEqual([]);
    });

    it('should not reorder the races array of the store', () => {
      const storedRaces = races$.value;

      render();

      expect(storedRaces).toEqual([race2024, race2026, race2025]);
    });
  });

  describe('race details', () => {
    it('should show distance and attendees of the selected race', () => {
      render();

      expect(text('.result-slot strong')).toEqual([
        'races.create.distance.label',
        'races.management.component.details.attendees.label',
      ]);
      expect(text('.description-text')).toEqual(['13.1 km', '52']);
    });

    it('should update distance and attendees after choosing another year', () => {
      render();

      selectYear(1);

      expect(text('.description-text')).toEqual(['12.5 km', '48']);
    });

    it('should hide distance and attendees when the race has none', () => {
      races$.next([{ id: 'race-2022', year: 2022, status: 'FINISHED' }]);

      const element = render();

      expect(element.querySelector('.description-text')).toBeNull();
    });
  });

  describe('description', () => {
    function description(): HTMLElement | null {
      return fixture.nativeElement.querySelector('.result-description');
    }

    it('should show the german description for the german language', () => {
      render();

      expect(description()?.textContent).toBe('Beschreibung 2025');
    });

    it('should show the english description for other languages', () => {
      render(results, english);

      expect(description()?.textContent).toBe('Description 2025');
    });

    it('should show the description in the new language after a language switch', () => {
      render();

      language$.next(english);
      fixture.detectChanges();

      expect(description()?.textContent).toBe('Description 2025');
    });

    it('should render the description of the chosen year as html', () => {
      render();

      selectYear(1);

      expect(description()?.textContent).toBe('Rekord im Jahr 2024');
      expect(description()?.querySelector('b')?.textContent).toBe('Rekord');
    });

    it('should not show a description without a selected language', () => {
      render(results, null);

      expect(description()).toBeNull();
    });

    it('should not show a description when the race has none in the selected language', () => {
      races$.next([{ ...race2025, description_en: undefined }]);

      render(results, english);

      expect(description()).toBeNull();
    });
  });

  describe('podium', () => {
    function podium(medal: 'gold' | 'silver' | 'bronze'): string | undefined {
      return fixture.nativeElement
        .querySelector(`.podium-team-name.color-corporate-${medal}`)
        ?.textContent?.replace(/\s+/g, ' ')
        .trim();
    }

    it('should show the three best teams with their results', () => {
      render();

      expect(text('app-page-section-title .subheader-text')).toContain('general.podium');
      expect(podium('gold')).toBe('Paddel Power 12,500 km');
      expect(podium('silver')).toBe('Wasserratten 12,100 km');
      expect(podium('bronze')).toBe('Saale Kanuten 11,900 km');
    });

    it('should leave the bronze place empty with only two results', () => {
      render(results.slice(0, 2));

      expect(podium('gold')).toBe('Paddel Power 12,500 km');
      expect(podium('silver')).toBe('Wasserratten 12,100 km');
      expect(podium('bronze')).toBe('');
    });

    it('should show the winner when there is only a single result', () => {
      render(results.slice(0, 1));

      expect(podium('gold')).toBe('Paddel Power 12,500 km');
      expect(podium('silver')).toBe('');
      expect(podium('bronze')).toBe('');
    });

    it('should not show the podium without results', () => {
      expect(render(null).querySelector('.podium-container')).toBeNull();
    });
  });
});
