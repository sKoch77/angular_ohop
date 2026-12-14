interface PackageManifest {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  overrides?: Record<string, unknown>;
  scripts?: Record<string, string>;
}

describe('UC-003: Third-Party Libraries Upgrade', () => {
  let manifest: PackageManifest;

  beforeAll(async () => {
    manifest = await (await fetch('/package.json')).json();
  });

  describe('Pre-1: Target Angular and matching NgRx versions', () => {
    it('should keep Angular packages on the Angular 22 target', () => {
      expect(manifest.dependencies?.['@angular/core']).toBe('^22.3.3');
      expect(manifest.dependencies?.['@angular/cli']).toBeUndefined();
    });

    it('should keep NgRx packages on the matching major version', () => {
      expect(manifest.dependencies?.['@ngrx/store']).toMatch(/^\^22\./);
      expect(manifest.dependencies?.['@ngrx/effects']).toMatch(/^\^22\./);
    });
  });

  describe('Step 6 and Step 7: Verification workflow', () => {
    it('should provide a third-party outdated check', () => {
      expect(manifest.scripts?.['check:third-party']).toBe('node scripts/check-third-party.mjs');
    });

    it('should provide a third-party test command', () => {
      expect(manifest.scripts?.['test:third-party']).toBe('node --test scripts/check-third-party.spec.mjs');
    });

    it('should verify build, tests and lint after an upgrade', () => {
      expect(manifest.scripts?.['verify:third-party']).toBe(
        'npm run build && npm test -- --watch=false --browsers=ChromeHeadless && npm run lint'
      );
    });
  });

  describe('BR-001: Library without compatible release', () => {
    it('should keep ngx-toastr at the newest installed Angular-21-compatible release', () => {
      expect(manifest.dependencies?.['ngx-toastr']).toBe('^20.0.5');
    });

    it('should keep the Angular peer overrides for ngx-toastr', () => {
      expect(manifest.overrides).toEqual({
        'ngx-toastr': {
          '@angular/common': '$@angular/common',
          '@angular/core': '$@angular/core',
        },
      });
    });

    it('should not silently remove the supported-peer override', () => {
      expect(manifest.overrides?.['ngx-toastr']).not.toBeUndefined();
    });
  });

  describe('BR-002: Development tooling counts as library', () => {
    it('should keep TypeScript at the newest Angular-22-compatible release', () => {
      expect(manifest.devDependencies?.['typescript']).toBe('~6.0.3');
    });

    it('should keep jasmine-core at the Angular-22-compatible release', () => {
      expect(manifest.devDependencies?.['jasmine-core']).toBe('~6.3.0');
    });

    it('should keep @types/jasmine aligned with jasmine-core', () => {
      expect(manifest.devDependencies?.['@types/jasmine']).toBe('~6.0.0');
    });

    it('should reject TypeScript 7 because Angular 22 declares a compatible 6.x range', () => {
      expect(manifest.devDependencies?.['typescript']).not.toMatch(/^~?7\./);
    });

    it('should reject jasmine-core 7 while the 6.x Angular/Karma combination is retained', () => {
      expect(manifest.devDependencies?.['jasmine-core']).not.toMatch(/^~?7\./);
    });
  });
});
