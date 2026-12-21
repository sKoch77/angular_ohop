---
description: 'Conventions for ngx-formly models, field types, wrappers and validators'
applyTo: 'src/app/models/formly/**,src/app/standalone/components/general/formly/**'
---

# Forms with ngx-formly

## Formly Models (`src/app/models/formly/<feature>/`)

- File `<feature>-formly.model.ts`, class `<Feature>Model`.
- The class holds the form values as properties (with sensible defaults) and injects `TranslateService` into a private field: `readonly #translateService = inject(TranslateService);`. Use a `#` field, not a TypeScript `private` property: ngx-formly deep-clones the model, and a service in an enumerable property ends in a `Maximum call stack size exceeded` error.
- `inject()` needs an injection context: create the model with `new <Feature>Model()` in a field initializer or the constructor of the component (or of another model), never in `ngOnInit` or another method. Data that is only available later (e.g. from an input) goes in via `fullFillModel(...)`. In specs, create the model with `TestBed.runInInjectionContext(() => new <Feature>Model())`.
- `fullFillModel(data)` populates the model from an existing domain object (for update forms); fill missing values with defaults.
- Field configurations via methods `get<Section>FormFields(): FormlyFieldConfig[]`, e.g. `getMainFormFields()`.
- Texts (label, placeholder, validation messages, headings) always via `this.getTranslation('<key>')` – add the keys to `de_DE.json` and `en_US.json`; `getTranslation` reads `this.#translateService`.
- Type return values explicitly as `FormlyFieldConfig[]`.

## Field Configuration

- Layout via the Bootstrap grid: `fieldGroupClassName: 'row'` and `className: 'col-md-6'` etc.
- Section headings as a template field with the class `section-label`.
- Required fields with `props.required: true` and a matching message under `validation.messages.required`.
- Custom checks under `validators: { <name>: { expression, message } }`; allow empty values in the expression if the field is optional (`!control.value || ...`).
- Reusable validators belong in `general/formly/validator/special-validators.ts` (`SpecialValidators`) and are wired up via `formlyValidation(name, validator)`.

## Registered Extensions (in `app.config.ts` → `provideFormlyCore`)

| Kind    | Name                             | Component                            |
| ------- | -------------------------------- | ------------------------------------ |
| Wrapper | `form-field-horizontal`          | `HorizontalWrapperComponent`         |
| Wrapper | `form-field-checkbox-horizontal` | `HorizontalCheckboxWrapperComponent` |
| Wrapper | `validation`                     | `ValidationWrapperComponent`         |

There are no custom field types registered; use the ngx-formly Bootstrap types (`input`, `textarea`, `select`, `checkbox` …). Multi-line text such as email content uses `textarea`.

Reuse existing wrappers and types before creating new ones.

## Custom Field Types and Wrappers (`general/formly/`)

- Field types under `field-type/<name>-field/`, wrappers under `wrapper/<name>-wrapper/`.
- Standalone component with `ChangeDetectionStrategy.OnPush`, `extends FieldType<FieldTypeConfig>` or `extends FieldWrapper`.
- The inputs inherited from ngx-formly (`field` …) stay unchanged – this is the exception to the signal input rule.
- Document supported `@props`, `@defaultWrappers` and `@usageNotes` in JSDoc (reference: `CheckboxFieldComponent`).
- Register new types/wrappers in `app.config.ts` under `provideFormlyCore({ types, wrappers })`.
- Accessibility: link `id`/`for` via `field.id`, support `aria-label` from `props.ariaLabel`.
