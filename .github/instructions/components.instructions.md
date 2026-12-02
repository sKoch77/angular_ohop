---
description: 'Conventions for standalone components and templates'
applyTo: 'src/app/standalone/**'
---

# Standalone Components

## Location

- `general/` – reusable, domain-neutral building blocks (dialogs, page header/section, Formly extensions, images …).
- `header/` – header, navigation, login, language switch.
- `main/<feature>/` – domain pages; administration UI under `main/management/<feature>/`.
- One folder per component containing `<name>.component.ts`, `.html` and `.scss` (omit the `.scss` file if no styling is needed).

## Component Structure

```ts
@Component({
  selector: 'app-race-table',
  standalone: true,
  templateUrl: './race-table.component.html',
  styleUrls: ['./race-table.component.scss'],
  imports: [CommonModule, TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RaceTableComponent {
  private racesFacade = inject(RacesFacade);

  race = input.required<Race>();
  editable = input(false, { transform: booleanAttribute });
  deleted = output<string>();

  races$ = this.racesFacade.races$;
}
```

- Selector prefix `app-` (kebab-case).
- New components use `ChangeDetectionStrategy.OnPush`.
- Dependencies via `inject()`; only inject facades, `TranslateService`, `NgbModal`, `Router`/`ActivatedRoute` and similar UI services – never `Store`, domain services or `HttpClient`.
- Inputs/outputs are signal-based only (`input()`, `input.required()`, `model()`, `output()`), see the global instructions.

## Data and Subscriptions

- Prefer consuming facade data directly in the template with the `async` pipe.
- Trigger load actions (`facade.loadXxx()`) in the constructor or in `ngOnInit`.
- End necessary manual subscriptions with `takeUntilDestroyed(this.destroyRef)`; use `first()` / `take(1)` for one-off values.
- No nested `subscribe` calls – use RxJS operators instead (`switchMap`, `combineLatest` …).

## Templates

- Control flow syntax: `@if`, `@else`, `@for (item of items; track item.id)`, `@switch`; no `*ngIf`/`*ngFor` in new code.
- All texts via `| translate`; translate attributes as well (`[attr.aria-label]="'key' | translate"`, `[placeholder]`, `title`).
- Bootstrap 5 classes for layout and spacing, icons via `<i class="bi bi-..."></i>`.
- Accessibility (ESLint template accessibility rules): buttons with `type`, meaningful `aria-label` on icon buttons, `alt` on images, labels for form fields.
- No logic and no computing function calls in templates – use `computed()` or observables in the component instead.

## Recurring UI Patterns

- Page frame with `PageHeaderComponent` and `PageSectionComponent` from `general/`.
- Dialogs via `NgbModal` (`modalService.open(template, { centered: true, scrollable: true })`); confirmations with `ConfirmDialogComponent`.
- Administration features follow the `<feature>-management` structure with child components for list/table, create, update, delete and a confirmation dialog (reference: `main/management/races/`).
- No `ToastrService` in components – notifications are created via the `successMessage`/`failureMessage` actions in effects.
- Forms with ngx-formly (`<formly-form>`), field configuration from `src/app/models/formly/<feature>/`.
