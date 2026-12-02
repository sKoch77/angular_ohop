---
description: 'Conventions for the NgRx store (actions, reducers, selectors, effects) and facades'
applyTo: 'src/app/store/**,src/app/core/facades/**'
---

# NgRx Store and Facades

## Files per Feature

Each feature lives in `src/app/store/core/<feature>/` and consists of:

| File                     | Content                                                                                         |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| `<feature>.actions.ts`   | Action creators                                                                                 |
| `<feature>.reducer.ts`   | State type, entity adapter, reducer                                                             |
| `<feature>.selectors.ts` | Selectors (spell the file name correctly, not `seletors`)                                       |
| `<feature>.effects.ts`   | Effects class                                                                                   |
| `index.ts`               | Public API: `export * from './<feature>.actions';` and `export * from './<feature>.selectors';` |

Register new reducers in `app.config.ts` in `provideStore({ <feature>: <feature>Reducer })` and new effects in `provideEffects([...])`.

## Actions

- Type string format `'[DB Event Action] <Description>'`, e.g. `'[DB Event Action] Create Race'`.
- Always three actions per operation: `createRace`, `createRaceSuccessful`, `createRaceFail`.
- Payload via the `payload<{ ... }>()` helper from `src/app/utils/ngrx-creators.ts`:

  ```ts
  export const createRace = createAction('[DB Event Action] Create Race', payload<{ race: RaceObject }>());
  ```

- Failure actions with `httpError()` or explicitly `(props: { error: HttpError }) => ({ payload: { error: props.error } })`.
- Do not use `props<>()` directly – data always lives under `action.payload`.

## Reducers

- State via `createEntityAdapter<T>({ selectId: x => x.id })`; state type as `export type XxxState = EntityState<T>` (extend via intersection for additional fields).
- Loading/error handling exclusively with the helpers:

  ```ts
  setLoadingOn(loadRaces, createRace, updateRace, deleteRace),
  unsetLoadingAndErrorOn(loadRacesSuccessful, createRaceSuccessful, updateRaceSuccessful, deleteRaceSuccessful),
  setErrorOn(loadRacesFail, createRaceFail, updateRaceFail, deleteRaceFail),
  ```

- Change state only via adapter methods (`setAll`, `addOne`, `upsertOne`, `updateOne`, `removeOne`); declare the return type of `on(...)` handlers explicitly (`(state, action): XxxState => ...`).
- Reducers stay pure: no side effects, no service calls, no mutation.

## Selectors

- Feature selector as a function on the root state: `(state: { races: RaceState }) => state.races`.
- Rename the standard selectors from `adapter.getSelectors(...)` (`selectAll: getAllRaces`); custom selectors use the prefix `get`.
- Parameterized selectors as factory functions: `getRaceRegistration(id)`.
- Use `createSelector` for derived data so results are memoized.

## Effects

- Class with `@Injectable()` (without `providedIn`), effects as properties with a `$` suffix.
- Standard structure:

  ```ts
  createRace$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createRace),
      map(action => action.payload),
      switchMap(payload =>
        this.racesService.createRace(payload.race).pipe(
          mergeMap(race => [createRaceSuccessful({ race }), successMessage({ message: 'races.create.success' })]),
          mapErrorToAction(createRaceFail)
        )
      )
    )
  );
  ```

- **Always** catch errors inside the inner observable with `mapErrorToAction(xxxFail)` so the effect stream does not terminate.
- Success notifications via `successMessage({ message: '<translate-key>' })` from `store/core/messages`; the message is a translate key (add it to `de_DE.json` and `en_US.json`). Toasts are created exclusively in `messages.effects.ts`.
- Choose the operator deliberately: `switchMap` for loading, `concatMap`/`mergeMap` for write operations when parallel requests must not be cancelled.
- Effects only call services, never `HttpClient` or `ApiService` directly.

## Facades (`src/app/core/facades/`)

- `@Injectable({ providedIn: 'root' })`, file name `<feature>.facade.ts`, class name `<Feature>Facade`.
- The only access point from components to the store:
  - Data as observable properties with a `$` suffix: `races$ = this.store.pipe(select(getAllRaces));`
  - Parameterized data as a function: `raceRegistration$ = (id: string) => this.store.pipe(select(getRaceRegistration(id)));`
  - Commands as methods without return value that dispatch exactly one action: `createRace(race: RaceObject) { this.store.dispatch(createRace({ race })); }`
- Import actions/selectors via the feature's `index.ts`.
- No HTTP calls and no business logic in facades – at most combining selectors.
