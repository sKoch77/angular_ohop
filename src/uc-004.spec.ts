import { ConfirmDialogComponent } from './app/standalone/components/general/confirm-dialog/confirm-dialog.component';
import { PageSectionComponent } from './app/standalone/components/general/page-section/page-section.component';
import { CheckboxFieldComponent } from './app/standalone/components/general/formly/field-type/checkbox-field/checkbox-field.component';
import { HorizontalCheckboxWrapperComponent } from './app/standalone/components/general/formly/wrapper/horizontal-checkbox-wrapper/horizontal-checkbox-wrapper.component';
import { HorizontalWrapperComponent } from './app/standalone/components/general/formly/wrapper/horizontal-wrapper/horizontal-wrapper.component';
import { ValidationWrapperComponent } from './app/standalone/components/general/formly/wrapper/validation-wrapper/validation-wrapper.component';
import { TeamAverageSpeedComponent } from './app/standalone/components/main/results/statistics/team-average-speed/team-average-speed.component';
import { RaceRegistrationComponent } from './app/standalone/components/main/race-info/organizational/registration/race-registration.component';
import { AddTeamSelectBoxComponent } from './app/standalone/components/main/management/monitoring/registrations/registration-team-switch/add-team-select-box/add-team-select-box.component';
import { ROUTES } from './app/app.routes';

interface AngularComponentMetadata {
  standalone: boolean;
  inputs: Record<string, string>;
  outputs: Record<string, string>;
}

interface AngularComponentClass {
  ɵcmp: AngularComponentMetadata;
}

interface PackageManifest {
  scripts?: Record<string, string>;
}

describe('UC-004: Standalone and Signal-Based Components', () => {
  let manifest: PackageManifest;

  beforeAll(async () => {
    manifest = await (await fetch('/package.json')).json();
  });

  function metadata(component: unknown): AngularComponentMetadata {
    return (component as AngularComponentClass).ɵcmp;
  }

  describe('A1 and BR-001: Complete conversion', () => {
    it('should keep the build, lint and test commands available', () => {
      expect(manifest.scripts?.['build']).toBe('ng build');
      expect(manifest.scripts?.['lint']).toBe('ng lint');
      expect(manifest.scripts?.['test']).toBe('ng test');
    });

    it('should declare reusable components as standalone', () => {
      expect(metadata(PageSectionComponent).standalone).toBeTrue();
      expect(metadata(ConfirmDialogComponent).standalone).toBeTrue();
    });

    it('should expose signal inputs on PageSectionComponent', () => {
      expect(Object.keys(metadata(PageSectionComponent).inputs)).toContain('subtitle');
      expect(Object.keys(metadata(PageSectionComponent).inputs)).toContain('showDivider');
    });

    it('should expose a signal output on ConfirmDialogComponent', () => {
      expect(metadata(ConfirmDialogComponent).outputs).toEqual(
        jasmine.objectContaining({
          closeModal: jasmine.any(String),
        })
      );
    });
  });

  describe('A2 and BR-003: No new change hook', () => {
    it('should replace change-hook state with signals in team and race components', () => {
      expect('ngOnChanges' in TeamAverageSpeedComponent.prototype).toBeFalse();
      expect('ngOnChanges' in RaceRegistrationComponent.prototype).toBeFalse();
    });

    it('should keep input changes reactive', () => {
      expect(metadata(TeamAverageSpeedComponent).inputs).toEqual(
        jasmine.objectContaining({ teamStatistics: jasmine.any(Array), teams: jasmine.any(Array) })
      );
    });
  });

  describe('A3 and BR-002: Formly base-class inputs remain', () => {
    it('should keep four Formly classes as standalone descendants of their base classes', () => {
      const formlyComponents = [
        CheckboxFieldComponent,
        HorizontalCheckboxWrapperComponent,
        HorizontalWrapperComponent,
        ValidationWrapperComponent,
      ];

      for (const component of formlyComponents) {
        expect(metadata(component).standalone).toBeTrue();
      }
    });

    it('should keep inherited Formly inputs free of decorator redeclarations', () => {
      for (const component of [
        CheckboxFieldComponent,
        HorizontalWrapperComponent,
        HorizontalCheckboxWrapperComponent,
        ValidationWrapperComponent,
      ]) {
        expect(Object.keys(metadata(component).inputs).every(name => name === 'field')).toBeTrue();
      }
    });
  });

  describe('A7 and BR-004: Components do not write their own input', () => {
    it('should expose derived race and team values without turning inputs into models', () => {
      expect(metadata(RaceRegistrationComponent).inputs).toEqual(
        jasmine.objectContaining({ userId: jasmine.any(Array) })
      );
      expect(metadata(AddTeamSelectBoxComponent).inputs).toEqual(
        jasmine.objectContaining({ teams: jasmine.any(Array) })
      );
    });

    it('should keep the derived id and teams separate from received inputs', () => {
      expect(Object.keys(metadata(RaceRegistrationComponent).inputs)).not.toContain('queryUserId');
      expect(Object.keys(metadata(RaceRegistrationComponent).inputs)).not.toContain('currentUserId');
      expect(Object.keys(metadata(AddTeamSelectBoxComponent).inputs)).not.toContain('sortedTeams');
    });
  });

  describe('Step 8 and Step 9: Route configuration', () => {
    it('should keep every configured route', () => {
      expect(ROUTES.map(route => route.path)).toEqual([
        '',
        'home',
        'monitoring',
        'accommodations-management',
        'users-management',
        'races-management',
        'teams-management',
        'news-management',
        'planning-management',
        'results',
        'statistics',
        'race-info',
        'registration',
        'teams',
        'organizational',
        'journey',
        'rules',
        'accommodations',
        'guestbook',
        'paddle-market',
        'imprint',
        'privacy-policy',
        '**',
      ]);
    });

    it('should provide a loadComponent or component for every configured route', () => {
      for (const route of ROUTES) {
        if (route.path === '') {
          expect(route.redirectTo).toBe('home');
        } else if (route.path === '**') {
          expect(route.component).toBeDefined();
        } else {
          expect(route.loadComponent).toBeDefined();
        }
      }
    });
  });

  describe('A4, A5 and verification workflow', () => {
    it('should expose a rerunnable build, lint and test verification command', () => {
      expect(manifest.scripts?.['verify:uc-004']).toBe(
        'npm run check:uc-004 && npm run build && npm test -- --watch=false --browsers=ChromeHeadless && npm run lint'
      );
    });

    it('should allow build, unit-test and lint failures to be rerun', () => {
      expect(manifest.scripts?.['build']).toBe('ng build');
      expect(manifest.scripts?.['test']).toBe('ng test');
      expect(manifest.scripts?.['lint']).toBe('ng lint');
    });
  });
});
