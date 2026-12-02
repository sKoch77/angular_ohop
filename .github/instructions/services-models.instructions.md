---
description: 'Conventions for REST services, API interfaces, domain models and mappers'
applyTo: 'src/app/services/**,src/app/models/**'
---

# Services and Models

> The Formly instructions additionally apply to `src/app/models/formly/**`.

## Models (`src/app/models/<feature>/`)

Three files per feature with clearly separated responsibilities:

| File                     | Content                                                             | Example                                                     |
| ------------------------ | ------------------------------------------------------------------- | ----------------------------------------------------------- |
| `<feature>.interface.ts` | Shape of the API data (request/response), including `data` wrappers | `RaceObject`, `RaceData`, `RacesData`                       |
| `<feature>.model.ts`     | Domain model as used in the store and UI                            | `Race`                                                      |
| `<feature>.mapper.ts`    | Static mapper class API → domain                                    | `RacesMapper.mapCollection()`, `RacesMapper.fromRaceData()` |

- Models and interfaces as `interface` (no classes with logic); status values as string literal unions (`'NEW' | 'FINISHED'`).
- Mark optional API fields with `?`, no `any`.
- Transformations (e.g. map → sorted array, parsing numbers) only in the mapper, not in the service, reducer or component.
- Error objects via `HttpError` from `models/http-error/`.

## Services (`src/app/services/<feature>/`)

- `@Injectable({ providedIn: 'root' })`, class name `<Feature>Service`.
- HTTP **only** via the central `ApiService` (`get`, `post`, `put`, `patch`, `delete`) – never `HttpClient` directly. `ApiService` adds base URL and headers; `HttpTokenInterceptor` adds the token.
- Relative paths with a leading slash (`'/races'`, `` `/races/${id}` ``); query parameters via `HttpParams`.
- Every method types the API response in the call and maps it to the domain model:

  ```ts
  getRaceList(): Observable<Race[]> {
    return this.apiService.get<RacesData>('/races').pipe(map(races => RacesMapper.mapCollection(races)));
  }
  ```

- Services are stateless: no caching, no store access, no subscriptions, no toasts. Error handling happens in effects (`mapErrorToAction`).
- Add a short JSDoc to public methods if the purpose is not obvious from the name.
- File name for new services: `<feature>.service.ts` (rename existing `*.services.ts` files only as part of an explicit refactoring).
