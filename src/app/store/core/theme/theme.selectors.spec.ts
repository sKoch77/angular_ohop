import { chooseThemeSuccessful } from './theme.actions';
import { themeReducer } from './theme.reducer';
import { getActiveTheme, getThemes } from './theme.selectors';

describe('theme selectors', () => {
  it('should expose the available themes and the active choice', () => {
    const theme = themeReducer(undefined, chooseThemeSuccessful({ theme: 'light' }));

    expect(getActiveTheme({ theme })).toBe('light');
    expect(getThemes({ theme }).map(item => item.id)).toEqual(['dark', 'light']);
  });
});
