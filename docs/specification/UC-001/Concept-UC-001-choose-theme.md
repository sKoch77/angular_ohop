# Technical Concept: UC-001 Choose Theme

## 1. Purpose and Scope

This document describes how the use case [UC-001 Choose Theme](./UC-001-choose-theme.md) is implemented in the
Angular frontend of "One Hour of Power". It explains the building blocks, the data flow, the storage strategy and
the styling mechanism.

## 2. Solution Overview

The active theme is expressed by a single attribute on the root element:

```html
<html data-theme="dark">
  …
</html>
```

All colours of the site are CSS custom properties whose values depend on this attribute. Switching the theme
therefore means changing one attribute; the browser re-renders the page with the new colours without a reload
(FR-002, NFR-001).

| Concern                       | Building block                                                                |
| ----------------------------- | ----------------------------------------------------------------------------- |
| Theme catalogue               | `THEMES` in `src/app/models/theme/theme.model.ts`                             |
| Theme before Angular starts   | Script `src/theme-init.js`, loaded by `src/index.html`                        |
| Resolve, apply and store      | `ThemeService` (`src/app/services/theme/theme.service.ts`)                    |
| State and orchestration       | NgRx feature `theme` (`src/app/store/core/theme/`) and `ThemeFacade`          |
| Theme selection in the header | `ThemeSwitchComponent` (`src/app/standalone/components/header/theme-switch/`) |
| Consent handling              | `CookiesService` (`src/app/services/cookies/cookies.service.ts`)              |
| Colour definitions per theme  | `src/assets/styles/themes.scss`, `src/assets/styles/theme-definitions.scss`   |
| Texts                         | `header.theme-switch.*` in `src/assets/i18n/de_DE.json` and `en_US.json`      |

```mermaid
flowchart LR
  subgraph Browser
    IDX[theme-init.js]
    HTML[(html data-theme)]
    CK[(Cookie preferredTheme)]
    SS[(sessionStorage preferredTheme)]
  end
  TS[ThemeSwitchComponent] --> TF[ThemeFacade]
  APP[AppComponent] --> TF
  TF --> ST[NgRx Store: theme]
  ST --> EF[ThemeEffects]
  EF --> SV[ThemeService]
  SV --> HTML
  SV --> CK
  SV --> SS
  CS[CookiesService] -- functionalConsentRevoked$ --> EF
  SV --> CS
  IDX --> HTML
  IDX -. reads .-> CK
  IDX -. reads .-> SS
  CSS[theme-definitions.scss] -. "[data-theme] selectors" .-> HTML
```

## 3. Domain Model

`theme.model.ts` is the single source of truth for the available themes (BR-001, C-002):

```ts
export const THEMES = [
  { id: 'dark', nameKey: 'header.theme-switch.dark.label', isDefault: true, iconClass: 'bi-moon-stars-fill' },
  { id: 'light', nameKey: 'header.theme-switch.light.label', isDefault: false, iconClass: 'bi-sun-fill' },
] as const satisfies readonly ThemeDefinition[];

export type ThemeId = (typeof THEMES)[number]['id']; // 'dark' | 'light'
```

| Element             | Meaning                                                                                |
| ------------------- | -------------------------------------------------------------------------------------- |
| `ThemeId`           | Union type derived from `THEMES`, so a further theme needs only a new entry (NFR-007). |
| `DEFAULT_THEME_ID`  | Theme flagged `isDefault` – Theme Dark (FR-005).                                       |
| `THEME_STORAGE_KEY` | `preferredTheme` – name of the cookie and of the sessionStorage entry.                 |
| `THEME_ATTRIBUTE`   | `data-theme` – attribute on `<html>` that selects the active colour set.               |
| `isThemeId()`       | Type guard used to reject unknown or manipulated stored values.                        |

## 4. Storage Strategy

The theme choice is held in two places, depending on the visitor's cookie consent (BR-004, C-007):

| Storage                         | Written when                             | Lifetime                                 | Rule           |
| ------------------------------- | ---------------------------------------- | ---------------------------------------- | -------------- |
| `sessionStorage.preferredTheme` | Every theme choice                       | Until the browser tab is closed, per tab | BR-004, A1     |
| Cookie `preferredTheme`         | Theme choice **with** functional consent | 1 year from the latest choice            | BR-004, FR-006 |

Cookie attributes come from `CookiesService.put()`: path = base href, `SameSite=Strict` (or `None` inside an
iframe), `secure` on HTTPS, `expires` = now + 1 year. Every new choice rewrites the cookie and therefore restarts
the period.

`sessionStorage` is scoped to a single tab, which gives the tab isolation required by BR-002 and BR-005 for free.
Neither storage notifies other tabs, so already open tabs keep their theme until a page is called in them.

### 4.1 Resolution order on page call (BR-002)

```mermaid
flowchart TD
  A[Page is called] --> B{Functional consent<br/>and valid cookie?}
  B -- yes --> D[Use cookie value]
  B -- no --> C{Valid value in<br/>sessionStorage?}
  C -- yes --> E[Use tab value]
  C -- no --> F[Use Theme Dark]
```

A cookie that exists without functional consent is ignored and deleted by `ThemeService.resolveInitialTheme()`
(entity `THEME_CHOICE`, C-007).

## 5. Runtime Behaviour

### 5.1 First frame without flashing (NFR-005)

Angular boots only after the bundles are loaded, so it cannot set the theme early enough. The script
`src/theme-init.js` is therefore loaded without `async`/`defer` in the `<head>` of `src/index.html` and runs
synchronously before the first paint. It is a separate file instead of an inline script, so that the Content Security
Policy can restrict scripts to `script-src 'self'`:

1. Parse `document.cookie` and the `cookieConsent` cookie.
2. Read `sessionStorage.preferredTheme` (guarded by `try/catch`).
3. Apply the resolution order of section 4.1 against the hard-coded list `['dark', 'light']`.
4. Set `data-theme` on `<html>`.

Any error falls back to Theme Dark. In addition, `theme-definitions.scss` emits the default theme on `:root`, so the
site shows Theme Dark colours even before the attribute is set.

> The script duplicates the resolution logic of `ThemeService` and the theme list of `THEMES`, because it must run
> without Angular. Both places carry a comment to keep them in sync.

### 5.2 Application start

`AppComponent` calls `ThemeFacade.loadTheme()` in its constructor. The `loadTheme$` effect resolves the theme with
`ThemeService.resolveInitialTheme()` (same rules as `theme-init.js`), re-applies it and stores it in the NgRx state
with `loadThemeSuccessful`. From then on the store is the source of truth for the UI. Navigation within the single
page application does not dispatch `loadTheme` again, so it never changes the theme (BR-002).

### 5.3 Choosing a theme (main success scenario)

```mermaid
sequenceDiagram
  actor V as Visitor
  participant C as ThemeSwitchComponent
  participant F as ThemeFacade
  participant S as Store
  participant E as ThemeEffects
  participant T as ThemeService
  participant B as Browser (DOM, sessionStorage, cookie)

  V->>C: select inactive theme (step 1)
  C->>F: chooseTheme(theme)
  F->>S: dispatch chooseTheme
  S->>E: chooseTheme
  E->>T: applyTheme(theme)
  T->>B: set html[data-theme] (step 2)
  E->>T: saveThemeChoice(theme)
  T->>B: sessionStorage.setItem
  alt functional consent
    T->>B: cookie preferredTheme, expires +1 year (step 4)
  end
  E->>S: chooseThemeSuccessful
  S-->>C: activeTheme$ emits, radio checked (step 3)
```

- The theme is applied **before** it is stored, so slow or failing storage never delays the visual switch (NFR-001).
- The component is a native radio group; the `change` event fires only for a theme that is not active, so choosing
  the active theme dispatches nothing.

### 5.4 Alternative flows

| Flow | Situation                          | Implementation                                                                                          |
| ---- | ---------------------------------- | ------------------------------------------------------------------------------------------------------- |
| A1   | No functional consent              | `saveThemeChoice()` writes only `sessionStorage`; no cookie is written.                                 |
| A2   | Browser refuses the cookie         | The cookie write fails silently; the tab value written before still applies. No message to the visitor. |
| –    | Browser offers no `sessionStorage` | Read and write are wrapped in `try/catch`; the theme stays applied until the page is called again.      |

### 5.5 Revoking the cookie consent (BR-006)

`CookiesService.setCookiesConsentFor()` emits `functionalConsentRevoked$` when a previously given functional consent is
withdrawn – **before** it deletes cookies and reloads the page. The non-dispatching effect
`keepThemeOnConsentRevocation$` then calls `ThemeService.keepThemeForTab()`, which

1. removes the `preferredTheme` cookie (it is listed in `allowedCookies` and would otherwise survive the cleanup), and
2. writes the current `data-theme` value into `sessionStorage`.

After the reload `theme-init.js` finds no consent, falls back to the tab value, and the revoking tab keeps its
theme. Other open tabs fall back to BR-002 the next time a page is called in them.

Giving consent after a choice does not make that choice persistent (BR-004): the cookie is only written by the next
`chooseTheme`.

## 6. State Management (NgRx)

The feature follows the project's data flow `Component → Facade → Store → Effects → Service`.

| Artifact     | Content                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------ |
| Actions      | `loadTheme`, `loadThemeSuccessful`, `chooseTheme`, `chooseThemeSuccessful` (`[DB Event Action] …`)     |
| State        | `{ themes: readonly Theme[]; activeTheme: ThemeId }`, initialised with `THEMES` and `DEFAULT_THEME_ID` |
| Reducer      | Both success actions set `activeTheme` from `action.payload.theme`.                                    |
| Selectors    | `getThemes`, `getActiveTheme`                                                                          |
| Effects      | `loadTheme$`, `chooseTheme$`, `keepThemeOnConsentRevocation$` (no dispatch)                            |
| Facade       | `themes$`, `activeTheme$`, `loadTheme()`, `chooseTheme(theme)`                                         |
| Registration | `theme: themeReducer` and `ThemeEffects` in `src/app/app.config.ts`                                    |

There are no `Fail` actions: no HTTP call is made, and the storage errors described in section 5.4 are handled inside
`ThemeService` without affecting the visitor.

## 7. User Interface

`ThemeSwitchComponent` is placed in the header next to the language selection (C-001) in
`header.component.html`. It is a standalone `OnPush` component that combines `themes$` and `activeTheme$` from the
facade into a list of options and renders them with the `async` pipe.

| Aspect        | Implementation                                                                                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Markup        | Bootstrap `btn-group` with `role="radiogroup"`; each theme is an `input.btn-check` plus a `label.btn`.                                      |
| Active marker | `[checked]` bound to the active theme; checked style with surface `primary` and border `primary`/`control` (FR-004).                        |
| Icons         | Bootstrap Icons from `iconClass` (`bi-moon-stars-fill`, `bi-sun-fill`), `aria-hidden`.                                                      |
| Accessibility | Group name via `aria-label`, visually hidden theme name per option, `title` tooltip, native keyboard handling of one radio group (NFR-006). |
| Size          | Default Bootstrap button size, so the selection has the same height as the language selection.                                              |
| Texts         | `header.theme-switch.label`, `.dark.label`, `.light.label` in German and English (C-006).                                                   |

## 8. Styling Mechanism

### 8.1 Palette, roles and themes

`themes.scss` defines

- `$ohop-palette` – every colour of the site as it existed before themes (Theme Dark uses it unchanged, C-003),
- `$ohop-theme-roles` – the role in which a colour is used: `text`, `surface`, `line`, `control`,
- `$ohop-themes` – per theme only the colours that differ per role, plus non-colour `tokens` (for example image
  filters and the lightness of guest book replies).

Theme Light replaces dark surfaces with light ones and light text with dark text, and darkens accent colours used as
text (`#1d6f83` for Primärblau, `#00788a` for Sekundärblau). Controls keep the Primärblau surface `#2aa3c1` with a
`#1d6f83` border (C-004, NFR-002 – NFR-004).

### 8.2 CSS custom properties

`theme-definitions.scss` (imported once by `main.scss`) emits, for every palette entry and role, a custom property
holding an RGB triplet:

```scss
:root, [data-theme="dark"] { --ohop-white-text: 255, 255, 255; … }
[data-theme="light"]       { --ohop-white-text: 13, 20, 26;    … }
```

The default theme is emitted on `:root` as well; other themes only override what differs.

### 8.3 Usage in components

Components never use a palette colour or hex value directly. They call the SCSS functions from `themes.scss`, made
available everywhere through `variables.scss`:

```scss
color: theme-color('blue-grey-3', 'text'); // rgb(var(--ohop-blue-grey-3-text))
background: theme-color('dark-blue-1', 'surface', 0.72); // rgba(var(--ohop-dark-blue-1-surface), 0.72)
filter: theme-token('hero-image-filter'); // var(--ohop-hero-image-filter)
```

`theme-color()` fails the build for an unknown colour or role. Because the values are resolved at runtime, all
component styles, dialogs, forms, tables and charts follow the active theme (FR-003, BR-003). Values computed in
TypeScript use the same variables, for example the reply background in `ChatItemComponent`
(`var(--ohop-reply-lightness-base)`). PDF exports (jsPDF) and embedded Google Maps do not use these variables and keep
their colours in every theme, as FR-003 requires.
