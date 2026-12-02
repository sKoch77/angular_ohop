---
description: 'Conventions for unit tests with Jasmine and Karma'
applyTo: '**/*.spec.ts'
---

# Unit Tests (Jasmine + Karma)

## General

- The spec file lives next to the file under test: `races.reducer.ts` → `races.reducer.spec.ts`.
- `describe` uses the class/file name, `it` describes the expected behavior (`it('should map HttpErrorResponse to createRaceFail', ...)`).
- One behavior per test; clearly separate Arrange – Act – Assert.
- No real backend, no real Keycloak, no `TranslateHttpLoader`: always mock dependencies (`jasmine.createSpyObj`, `provideMockStore`, `HttpTestingController`).
- Create typed test data (`const race: Race = { ... }`), no `any`.
- Handle async code with `async`/`await` + `firstValueFrom(...)` or the `done` callback; no `setTimeout` workarounds.

## Running

- All tests once: `npm test -- --watch=false --browsers=ChromeHeadless`
- Single file: `npm test -- --watch=false --browsers=ChromeHeadless --include=src/app/store/core/races/races.reducer.spec.ts`

## What to Test and How

| Target                   | Approach                                                                                  |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| Reducers                 | Call the pure function directly: `raceReducer(undefined, loadRacesSuccessful({ races }))` |
| Selectors                | Call with a constructed state: `getAllRaces({ races: state })`                            |
| Effects                  | `provideMockActions` + mocked service (see below)                                         |
| Facades                  | `provideMockStore`, `overrideSelector`, `spyOn(store, 'dispatch')`                        |
| Services                 | Mock `ApiService` as a spy, verify path and mapping                                       |
| `ApiService`/interceptor | `provideHttpClient()` + `provideHttpClientTesting()` + `HttpTestingController`            |
| Mappers/utils            | Test pure functions directly, cover edge cases (empty/missing fields)                     |
| Components               | `TestBed` with standalone import, mocked facades and `TranslateModule.forRoot()`          |

## Effects

```ts
let actions$: ReplaySubject<Action>;
let racesService: jasmine.SpyObj<RacesService>;

beforeEach(() => {
  actions$ = new ReplaySubject(1);
  racesService = jasmine.createSpyObj<RacesService>('RacesService', ['createRace']);
  TestBed.configureTestingModule({
    providers: [RacesEffects, provideMockActions(() => actions$), { provide: RacesService, useValue: racesService }],
  });
});

it('should map HttpErrorResponse to createRaceFail', done => {
  const error = new HttpErrorResponse({ status: 500 });
  racesService.createRace.and.returnValue(throwError(() => error));
  TestBed.inject(RacesEffects).createRace$.subscribe(action => {
    expect(action).toEqual(createRaceFail({ error }));
    done();
  });
  actions$.next(createRace({ race }));
});
```

- **Always** create errors as `new HttpErrorResponse(...)`: `mapErrorToAction` only handles errors with `name === 'HttpErrorResponse'` and rethrows everything else.
- Effects never complete – verify results via `subscribe` + `done` or `take(n)`, not with `toArray()` without `take`.
- For multiple result actions (e.g. `createRaceSuccessful` + `successMessage`) verify the complete order.

## Facades

```ts
beforeEach(() => {
  TestBed.configureTestingModule({ providers: [provideMockStore()] });
  store = TestBed.inject(MockStore);
  facade = TestBed.inject(RacesFacade);
});

afterEach(() => store.resetSelectors());

it('should dispatch loadRaces', () => {
  const dispatch = spyOn(store, 'dispatch');
  facade.loadRaces();
  expect(dispatch).toHaveBeenCalledWith(loadRaces());
});

it('should expose races from the store', async () => {
  store.overrideSelector(getAllRaces, [race]);
  store.refreshState();
  expect(await firstValueFrom(facade.races$)).toEqual([race]);
});
```

## Services and `ApiService`

- Test domain services against an `ApiService` spy (`api.get.and.returnValue(of(apiData))`) and verify the path and the mapped result.
- Test `ApiService` itself with `HttpTestingController`; mock `ConfigurationsFacade` with `{ baseURL$: of('http://api') }`. Call `httpTestingController.verify()` after each test.

## Components

```ts
await TestBed.configureTestingModule({
  imports: [RaceTableComponent, TranslateModule.forRoot()],
  providers: [
    { provide: RacesFacade, useValue: jasmine.createSpyObj('RacesFacade', ['loadRaces'], { races$: of([race]) }) },
  ],
}).compileComponents();

const fixture = TestBed.createComponent(RaceTableComponent);
fixture.componentRef.setInput('race', race);
fixture.detectChanges();
```

- Set signal inputs only via `fixture.componentRef.setInput(...)` (not via `componentInstance`).
- Verify outputs via `fixture.componentInstance.<output>.subscribe(...)`.
- `TranslateModule.forRoot()` without a loader renders the keys themselves – assert the translate key in the DOM, not the translated text.
- Test through the DOM (`fixture.nativeElement.querySelector(...)`), not through private fields.
- Provide `NgbModal` and the router as spies when needed; do not open real dialogs.
