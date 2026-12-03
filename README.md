# angular

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 17.1.2.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Pre-commit hook

`npm install` activates a Git pre-commit hook via [husky](https://typicode.github.io/husky/) (`.husky/pre-commit`). For the staged files it runs [lint-staged](https://github.com/lint-staged/lint-staged) (`lint-staged.config.mjs`):

1. `eslint --fix` on staged `src/**/*.{ts,html}` files
2. `prettier --write` on all staged files (fixes are added to the commit automatically)
3. `scripts/run-related-tests.mjs`: runs the staged `*.spec.ts` files and all existing specs that import a staged file directly or transitively (including components referencing a staged template/style via `templateUrl`/`styleUrl(s)`) in ChromeHeadless. Staged changes to `package.json`, `package-lock.json`, `angular.json`, `tsconfig.json`, `tsconfig.spec.json` or `karma.conf.js` run all unit tests.

Run `node scripts/run-related-tests.mjs --list` to see which specs are affected by the currently staged files. Skip the hook in exceptional cases with `git commit --no-verify`.

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.
