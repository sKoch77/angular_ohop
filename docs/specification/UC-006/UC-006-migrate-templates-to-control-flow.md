# Use Case: Migrate Templates to Control Flow

## Overview

**Use Case ID:** UC-006  
**Use Case Name:** Migrate Templates to Control Flow  
**Primary Actor:** Developer  
**Goal:** The developer migrates all existing templates to the built-in control flow, so that all templates of the project use the current syntax.  
**Trigger:** The developer requests the migration of the templates of the project.  
**Status:** Draft

**Requirements:** [FR-008, NFR-001, NFR-002, NFR-003, NFR-005](../requirements.md)  
**Layers:** UI

## Preconditions

- The project builds without errors.
- All unit tests of the test baseline (UC-002 BR-004) pass.

## Requirements

- As a developer, I want the existing templates migrated from `*ngIf`, `*ngFor` and `*ngSwitch` to the built-in control flow so that all templates use the current syntax.
- `npm run build` must complete with 0 errors after the migration.
- 100% of the unit tests that pass on `develop` before must pass after the migration (`npm test`); tests may be adapted to API changes but not removed.
- `npm run lint` must report 0 errors after the migration.
- changes have to commit to the new branch 'feat/uc-006_migrate-templates-to-control-flow', this branch based of the current remote status of the develop branch

## Main Success Scenario

1. The developer requests the templates that still use `*ngIf`, `*ngFor` or `*ngSwitch`.
2. The system lists these templates with the affected places.
3. The developer replaces each conditional, loop and case distinction by the built-in control flow.
4. The developer gives every loop an identity expression that identifies its items.
5. The developer removes the imports of the old structural directives that are no longer used.
6. The developer builds the project, runs the unit tests and runs the lint check.
7. The system completes the build and the lint check without errors, and all unit tests of the test baseline pass.

## Alternative Flows

### A1: Conditional has an else branch

**Trigger:** A conditional refers to a template for the else case (step 3)  
**Flow:**

1. The developer replaces the conditional and its else template by a conditional with an else branch.
2. Use case continues at step 4.

### A2: Loop items have no unique identity

**Trigger:** The items of a loop have no property that identifies them uniquely (step 4)  
**Flow:**

1. The developer identifies the items by their position in the list.
2. Use case continues at step 5.

### A3: Build or lint check fails

**Trigger:** The build or the lint check reports an error (step 7)  
**Flow:**

1. The developer corrects the reported errors.
2. Use case continues at step 6.

### A4: Unit test fails

**Trigger:** A unit test of the test baseline fails (step 7)  
**Flow:**

1. The developer corrects the template, or adapts the unit test to the migrated template.
2. Use case continues at step 6.

### A5: Route shows a new error

**Trigger:** A route shows a new error in the browser console (step 9)  
**Flow:**

1. The developer corrects the cause of the error.
2. Use case continues at step 8.

## Postconditions

### Success Postconditions

- No template of the project uses `*ngIf`, `*ngFor` or `*ngSwitch`.
- Every loop has an identity expression.
- The build and the lint check report no errors, and all unit tests of the test baseline pass.

### Failure Postconditions

- The project is never left in a state for which the build or the lint check reports errors.
- No unit test of the test baseline is removed to make the unit tests pass.

## Business Rules

### BR-001: Unchanged behaviour

The migration of a template does not change what the template displays or how it reacts.
