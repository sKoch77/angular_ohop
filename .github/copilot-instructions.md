# Copilot Instructions – angular_ohop

Frontend of the event platform "One Hour of Power" (races, teams, registrations, results, accommodations, articles, guest book, administration). These instructions apply to every Copilot request in this repository.

Reply to the user in the language they write in (usually German). UI texts are maintained in German and English (see Translations).

## Tech Stack

- Angular 17 (standalone components, no NgModule-based feature setup), TypeScript 5.3, RxJS 7
- State management: NgRx (`store`, `effects`, `entity`, `router-store`, `store-devtools`)
- UI: Bootstrap 5, ng-bootstrap (modals, tooltips), Bootstrap Icons, ngx-toastr
- Forms: ngx-formly (Bootstrap theme) with custom field types/wrappers/validators
- Translations: ngx-translate (`src/assets/i18n/de_DE.json`, `src/assets/i18n/en_US.json`)
- Authentication: Keycloak via `keycloak-js`, encapsulated in `KeycloakService`
- Other libraries: ngx-echarts / ngx-charts (charts), jsPDF + jspdf-autotable (PDF export), ng-gallery, @fontsource (locally served fonts, no Google Fonts)
- Tests: Jasmine + Karma
- Deployment: Docker image (nginx); the manually triggered workflow `release.yml` merges `develop` into `master`, pushes the image to GHCR and creates the tag/GitHub release

## Branching

- Work on feature branches (`feat/...`, `fix/...`) created from `develop`; changes reach `develop` only via pull request. Never commit directly to `develop` or `master` – `master` is updated exclusively by the release workflow (details in `.github/instructions/docker-ci.instructions.md`).

## Architecture and Data Flow

```
Component → Facade → NgRx Store (Actions → Effects → Service → ApiService) → Reducer → Selectors → Facade → Component
```

- **Components** access data exclusively through **facades** (`src/app/core/facades/*.facade.ts`) – never directly via `Store`, services or `HttpClient`.
- **Facades** wrap `store.dispatch(...)` and expose selectors as observables (suffix `$`, e.g. `races$`).
- **Effects** call services and map the result to `xxxSuccessful`, errors via `mapErrorToAction(xxxFail)` (`src/app/utils/operators.ts`). Success notifications use the `successMessage` action from `store/core/messages`.
- **Services** (`src/app/services/<feature>/`) only contain HTTP calls through the central `ApiService` (never `HttpClient` directly) and map API data to domain models via mappers. No state in services.
- **Reducers** use `createEntityAdapter` and the helpers `setLoadingOn`, `unsetLoadingAndErrorOn`, `setErrorOn` from `src/app/utils/ngrx-creators.ts`.
- New reducers and effects are registered in `src/app/app.config.ts` (`provideStore` / `provideEffects`).

## Project Structure

| Path                                                 | Content                                                                                                         |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `src/app/core/facades/`                              | One facade per feature                                                                                          |
| `src/app/core/guards/`, `src/app/core/interceptors/` | `authGuard`, `roleGuard`, `HttpTokenInterceptor` (bearer token for backend/Keycloak + token refresh on 401)     |
| `src/app/store/core/<feature>/`                      | `<feature>.actions.ts`, `.reducer.ts`, `.selectors.ts`, `.effects.ts`, `index.ts` (exports actions + selectors) |
| `src/app/services/<feature>/`                        | REST services based on `ApiService`                                                                             |
| `src/app/models/<feature>/`                          | `<feature>.interface.ts` (API data), `<feature>.model.ts` (domain model), `<feature>.mapper.ts` (mapping)       |
| `src/app/models/formly/<feature>/`                   | `*-formly.model.ts` with Formly field configurations                                                            |
| `src/app/standalone/components/general/`             | Reusable components (dialogs, page header/section, Formly extensions …)                                         |
| `src/app/standalone/components/header/`              | Header, navigation, login, language switch                                                                      |
| `src/app/standalone/components/main/`                | Pages/features; administration under `main/management/<feature>/`                                               |
| `src/app/utils/`                                     | NgRx helpers, RxJS operators, other utilities                                                                   |
| `src/environments/`                                  | `environment.ts` (defaults + runtime values from `window.__env`), `environment.model.ts`                        |
| `docker/`                                            | `Dockerfile`, `env-config.sh` (generates `assets/env-config.js` at runtime)                                     |

## NgRx Conventions

- Action types use the format `'[DB Event Action] <Description>'`; each operation has a trio `xxx`, `xxxSuccessful`, `xxxFail`.
- Payloads via the helper `payload<{ ... }>()`; failure actions carry `{ payload: { error: HttpError } }`.
- Access data in reducers/effects via `action.payload`.
- Selectors are exported from the store folder only and used exclusively in facades.
- Name new files correctly (`*.selectors.ts`, not `*.seletors.ts`); fix existing file name typos only as part of an explicit refactoring.

## Component Conventions

- Always `standalone: true`, selector prefix `app-` (kebab-case), directive prefix `app` (camelCase) – see ESLint.
- Separate files for template (`.html`) and styles (`.scss`).
- New templates use the control flow syntax (`@if`, `@for` with `track`, `@switch`) instead of `*ngIf`/`*ngFor`.
- Prefer the `async` pipe for data in templates; always end manual subscriptions with `takeUntilDestroyed(this.destroyRef)`.
- Dependency injection: prefer `inject()` in new code; do not refactor constructor injection in existing code without a reason.
- Modals via `NgbModal`, confirmations via the existing `ConfirmDialogComponent`; page layout with `PageHeaderComponent` / `PageSectionComponent`.
- Keep components small; business logic belongs in effects, services or utils, not in templates.

### Inputs and Outputs: Signal-Based Only

- Use the signal APIs exclusively: `input()`, `input.required()`, `model()` (two-way binding) and `output()`.
- **No** `@Input()` / `@Output()` decorators and no `EventEmitter` in new or modified code.
- All components use signal-based inputs/outputs; the ESLint rules `@angular-eslint/prefer-signals` and `@angular-eslint/prefer-output-emitter-ref` reject `@Input()`/`@Output()`. A component never writes its own input – keep a changed value as `computed()` or as its own field.
- Derived values with `computed()` instead of setter inputs or `ngOnChanges`; side effects on input changes with `effect()`. Do not introduce new `ngOnChanges`.
- Input transformations via the `transform` option (e.g. `input(false, { transform: booleanAttribute })`), aliases via `alias`.
- Create outputs from observables with `outputFromObservable()` (`@angular/core/rxjs-interop`) when needed.
- Exception: Formly field types and wrappers (`extends FieldType` / `FieldWrapper`) keep the inputs defined by the ngx-formly base class.

## Forms (ngx-formly)

- Field configurations live in a model class under `src/app/models/formly/<feature>/` (methods like `getXxxFormFields()`, `fullFillModel(...)` for populating).
- Labels, placeholders and validation messages always via `TranslateService` / translate keys.
- Reuse existing wrappers (`form-field-horizontal`, `form-field-checkbox-horizontal`, `validation`), the ngx-formly Bootstrap field types (e.g. `input`, `textarea`, `select`) and validators from `standalone/components/general/formly/`; new ones are registered in `app.config.ts` in `provideFormlyCore`.

## Translations (ngx-translate)

- No hard-coded UI texts – not even in TypeScript (e.g. PDF export, toasts): use `| translate` in templates or `translateService.instant(...)`.
- Flat keys in dot notation, lower case: `<area>.<component>.<element>.<kind>`, e.g. `races.management.component.details.age.label`; shared texts under `general.*`.
- **Always** add every new key to **both** `de_DE.json` and `en_US.json`; reuse existing `general.*` keys instead of duplicating them.

## Authentication and Configuration

- Login/token logic exclusively via `KeycloakService` (`src/app/services/keycloak/`); protect routes with `authGuard`, routes for certain roles (administration) with `roleGuard('admin', ...)`. The guards only complement the authorization of the backend.
- Do not attach tokens to requests manually – `HttpTokenInterceptor` does that, and only for requests to the backend (`dataServerBaseURL`) and Keycloak.
- Runtime configuration (backend URL, locales, Keycloak) comes from `window.__env` (`src/assets/env-config.js`, generated in Docker by `docker/env-config.sh`). Add new configuration values consistently to `environment.model.ts`, `environment.ts` (defaults + `window.__env` type) and `env-config.sh`.
- Never write secrets, passwords or real credentials into code, `environment*.ts` or `env-config.js`.

## Code Style

- Strict TypeScript typing, avoid `any` (exception: existing generic NgRx helpers).
- Formatting according to `.prettierrc.json` (e.g. `printWidth` 120, single quotes, `arrowParens: avoid`, `trailingComma: es5`); linting according to `eslint.config.js` including template accessibility rules.
- No deprecated APIs: `@typescript-eslint/no-deprecated` rejects them (type-aware). The only exceptions are `provideAnimations`/`provideNoopAnimations`, which ngx-charts and ng-gallery still need; use native `animate.enter`/`animate.leave` or the Web Animations API instead of `@angular/animations`.
- Name observables with a `$` suffix.
- Add comments only where they add real value; match the comment language of the surrounding file.

## Tests

- Cover new logic (reducers, selectors, effects, facades, mappers, utils) with Jasmine specs (`*.spec.ts` next to the file).
- Test the store in component/facade tests with `provideMockStore`, effects with `provideMockActions`, HTTP with `HttpTestingController`.

## Commands

- Development: `npm start`
- Build: `npm run build`
- Tests: `npm test`
- Lint: `npm run lint`
- Format: `npm run format`
- Pre-commit hook (husky + lint-staged, `.husky/pre-commit`): ESLint and Prettier on the staged files, then the affected unit tests via `scripts/run-related-tests.mjs` (`--list` shows them). Do not bypass it with `--no-verify`.

## Git

- Commit messages follow Conventional Commits in English, e.g. `feat: add race publish dialog`, `fix: calculate counter via current race date`.
