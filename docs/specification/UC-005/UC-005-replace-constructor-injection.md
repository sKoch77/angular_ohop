# Use Case: Replace Constructor Injection

## Overview

**Use Case ID:** UC-005  
**Use Case Name:** Replace Constructor Injection  
**Primary Actor:** Developer  
**Goal:** The developer replaces constructor injection by field-based injection, so that injection is uniform and no class needs a constructor only for its dependencies.  
**Trigger:** The developer requests the replacement of the constructor injection in the project.  
**Status:** Reviewed

## Preconditions

- The project builds without errors.
- All unit tests of the test baseline pass.

## Requirements

- As a developer, I want every dependency injected with `inject()` instead of constructor parameters, including dependencies needed only in the constructor, so that injection is uniform and classes need no constructor just for injection.
- `npm run build` must complete with 0 errors after the migration.
- 100% of the unit tests that pass on `develop` before must pass after the migration (`npm test`); tests may be adapted to API changes but not removed.
- `npm run lint` must report 0 errors after the migration.
- The lint rule that flags constructor-injected dependencies is enabled again before the final lint check of this use case. The final lint check must pass with the rule enabled.
- changes have to commit to the new branch 'feat/uc-005_replace_constructor_injection', this branch based of the current remote status of the develop branch

## Main Success Scenario

1. The developer requests the classes that receive dependencies as constructor parameters.
2. The system lists these classes with their injected dependencies.
3. The developer replaces every dependency injected by Angular dependency injection through a constructor parameter with field-based injection, including dependencies needed only in the constructor.
4. The developer removes every constructor that is left without a purpose.
5. The developer restores lint checking for constructor injection, builds the project, runs the unit tests and runs the lint check.
6. The system completes the build and the lint check without errors, and all unit tests of the test baseline pass.

## Alternative Flows

### A1: Build or lint check fails

**Trigger:** The build or the lint check reports an error (step 6)  
**Flow:**

1. The developer corrects the reported errors.
2. Use case continues at step 5.

### A2: Unit test fails

**Trigger:** A unit test of the test baseline fails (step 6)  
**Flow:**

1. The developer adapts the unit test to the field-based injection.
2. Use case continues at step 5.

### A3: Route shows a new error

**Trigger:** A route shows a new error in the browser console (step 8)  
**Flow:**

1. The developer corrects the cause of the error.
2. Use case continues at step 7.

## Business Rules

### BR-001: Replace all constructor-injected dependencies

Every dependency injected through a constructor by Angular dependency injection is replaced by field-based injection, including dependencies needed only in the constructor.
Plain classes that are instantiated directly with `new` and receive constructor arguments are not Angular dependency injection and are outside this rule.

### BR-002: Constructor-injection lint rule

The lint rule that flags constructor-injected dependencies is enabled again before the final lint check of this use case. The final lint check must pass with the rule enabled.
