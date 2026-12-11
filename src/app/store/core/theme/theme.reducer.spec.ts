import { chooseThemeSuccessful, loadThemeSuccessful } from './theme.actions';
import { themeReducer } from './theme.reducer';

describe('themeReducer', () => {
  describe('UC-001: Theme wählen', () => {
    it('BR-001: should offer exactly Theme Dark and Theme Light (C-002)', () => {
      const state = themeReducer(undefined, { type: 'init' });

      expect(state.themes.map(theme => theme.id)).toEqual(['dark', 'light']);
    });

    it('BR-002: should mark Theme Dark as the theme of the first visit', () => {
      const state = themeReducer(undefined, { type: 'init' });

      expect(state.activeTheme).toBe('dark');
      expect(state.themes.filter(theme => theme.isDefault).map(theme => theme.id)).toEqual(['dark']);
    });

    it('should mark the theme determined when the page was called as active (precondition, BR-002)', () => {
      const state = themeReducer(undefined, loadThemeSuccessful({ theme: 'light' }));

      expect(state.activeTheme).toBe('light');
    });

    it('step 3: should mark the chosen theme as active', () => {
      const loaded = themeReducer(undefined, loadThemeSuccessful({ theme: 'dark' }));

      const state = themeReducer(loaded, chooseThemeSuccessful({ theme: 'light' }));

      expect(state.activeTheme).toBe('light');
      expect(state.themes).toBe(loaded.themes);
    });
  });
});
