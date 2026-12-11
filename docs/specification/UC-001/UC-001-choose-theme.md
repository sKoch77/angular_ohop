# Use Case: Choose Theme

## Overview

**Use Case ID:** UC-001  
**Use Case Name:** Choose Theme (Theme wählen)  
**Primary Actor:** Visitor  
**Goal:** The visitor reads the website in the theme whose colour scheme they find more pleasant.  
**Trigger:** The visitor requests a change of the active theme in the theme selection.  
**Layers:** UI

## Preconditions

- A page of the website is open in the visitor's browser.
- The theme selection in the header marks the active theme, which was determined according to BR-002 when the page was called.

## Main Success Scenario

1. The visitor chooses a theme in the theme selection in the header that is not active.
2. The system displays the website in the chosen theme without reloading the page; inputs and position on the page are preserved.
3. The system marks the chosen theme as active in the theme selection.
4. The system stores the theme choice according to BR-004.

## Alternative Flows

### A1: No cookie consent for functional cookies

**Trigger:** The visitor has not given cookie consent for functional cookies (step 4)  
**Flow:**

1. The system remembers the theme choice according to BR-004 for the browser tab only.
2. The use case ends.

### A2: Browser does not allow storing

**Trigger:** Despite cookie consent for functional cookies, the browser does not allow the theme choice to be stored (step 4)  
**Flow:**

1. The system remembers the theme choice only until the browser tab is closed, without informing the visitor.
2. The use case ends.

## Postconditions

### Success

- The website is displayed in the chosen theme in the current browser tab.
- The theme selection marks the chosen theme as active.
- With cookie consent for functional cookies, the theme choice is stored in the browser and applies every time a page is called in the same browser until its period according to BR-004 expires or the visitor withdraws the cookie consent (BR-006); unless the browser does not allow storing (A2).
- Without cookie consent for functional cookies, the theme choice applies only until the browser tab is closed; beyond that, no theme choice is stored in the browser.
- If the browser does not allow storing (A2), the theme choice applies only until the browser tab is closed.

### Failure

- The system stores a theme choice beyond the closing of the browser tab only if cookie consent for functional cookies has been given.

## Business Rules

### BR-001: Available themes

The theme selection offers the themes defined by C-002: Theme Dark and Theme Light. Their colour schemes are defined by C-003 and C-004.

### BR-002: Theme when a page is called

When a page is called, a theme choice stored persistently for the browser applies if cookie consent for functional cookies has been given. If there is no persistent theme choice, the theme choice of the current browser tab applies, if one exists there; otherwise Theme Dark applies. A theme choice stored only for one browser tab is not transferred to other tabs. NFR-005 applies to the first rendered frame. Navigation within the website is not a page call and does not change the theme.

### BR-003: Scope of the theme choice

The theme choice applies to all pages of the website to the extent and with the exceptions defined by FR-003.

### BR-004: Storage period of the theme choice

If cookie consent for functional cookies has been given at the time of the theme choice, the theme choice remains stored in the browser for 1 year from the latest theme choice; every new theme choice restarts the period. Otherwise, the theme choice applies only until the browser tab is closed. A cookie consent that is given only after the theme choice does not make this theme choice persistent; only the next theme choice is stored in the browser.

### BR-005: Other open browser tabs

A theme choice changes the display only in the browser tab in which it was made. Other already open browser tabs of the same browser keep their current theme, also when navigating within the website, until a page is called in them; then BR-002 applies.

### BR-006: Withdrawal of the cookie consent

If the visitor withdraws the cookie consent for functional cookies, the system deletes the persistently stored theme choice. The current theme of the browser tab in which the visitor withdraws the consent becomes the theme choice of this browser tab; the tab therefore keeps it until the browser tab is closed, even when a page is called in it (BR-002). Other open browser tabs keep their current theme until a page is called in them; then BR-002 applies.
