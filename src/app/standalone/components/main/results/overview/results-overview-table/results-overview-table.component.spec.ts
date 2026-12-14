import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { Result } from '../../../../../../models/results/results.model';
import { ResultsOverviewTableComponent } from './results-overview-table.component';

describe('ResultsOverviewTableComponent', () => {
  describe('UC-001: Theme wählen', () => {
    const initialTheme = document.documentElement.getAttribute('data-theme');
    let fixture: ComponentFixture<ResultsOverviewTableComponent>;

    const results: Result[] = ['Drachenjäger', 'Saalepiraten', 'Bleilochpaddler', 'Kloster Kanuten'].map(
      (teamName, index) => ({
        teamId: `team-${index + 1}`,
        teamName,
        time: `01:0${index}:00`,
        raceId: 'race-2026',
      })
    );

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        providers: [provideTranslateService()],
        imports: [ResultsOverviewTableComponent],
      }).compileComponents();

      fixture = TestBed.createComponent(ResultsOverviewTableComponent);
      fixture.componentRef.setInput('results', results);
      fixture.detectChanges();
    });

    afterEach(() => {
      if (initialTheme) {
        document.documentElement.setAttribute('data-theme', initialTheme);
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    });

    function styleIn(theme: string, selector: string): CSSStyleDeclaration {
      document.documentElement.setAttribute('data-theme', theme);
      const elements = fixture.nativeElement.querySelectorAll(selector);
      return getComputedStyle(elements[elements.length - 1] as HTMLElement);
    }

    function channels(color: string): number[] {
      return (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
    }

    it('BR-003: should show a table in Theme Light with a light surface and dark text (C-004)', () => {
      expect(channels(styleIn('light', '.result-table').backgroundColor)).toEqual([255, 255, 255]);
      expect(channels(styleIn('light', '.team-time').color)).toEqual([51, 65, 85]);
    });

    it('BR-003: should show a table in Theme Dark with its previous colours (C-003)', () => {
      expect(channels(styleIn('dark', '.result-table').backgroundColor)).toEqual([0, 15, 40]);
      expect(channels(styleIn('dark', '.team-time').color)).toEqual([202, 202, 220]);
    });
  });
});
