interface ThemeDefinition {
  id: string;
  nameKey: string;
  isDefault: boolean;
  iconClass: string;
}

// UC-001 BR-001: The theme selection offers Theme Dark and Theme Light (C-002).
export const THEMES = [
  { id: 'dark', nameKey: 'header.theme-switch.dark.label', isDefault: true, iconClass: 'bi-moon-stars-fill' },
  { id: 'light', nameKey: 'header.theme-switch.light.label', isDefault: false, iconClass: 'bi-sun-fill' },
] as const satisfies readonly ThemeDefinition[];

// Derived from THEMES, so a further theme only needs its entry there (NFR-007).
export type ThemeId = (typeof THEMES)[number]['id'];

export interface Theme extends ThemeDefinition {
  id: ThemeId;
}

export const DEFAULT_THEME_ID: ThemeId = THEMES.find(theme => theme.isDefault)?.id ?? 'dark';

/** Name of the functional cookie and of the tab storage entry that hold the theme choice. */
export const THEME_STORAGE_KEY = 'preferredTheme';

/** Attribute on the <html> element that selects the CSS custom properties of the active theme. */
export const THEME_ATTRIBUTE = 'data-theme';

export function isThemeId(value: unknown): value is ThemeId {
  return THEMES.some(theme => theme.id === value);
}
