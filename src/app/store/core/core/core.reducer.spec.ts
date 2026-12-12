import { loadConfigurationsSuccessful, setLanguage } from './core.actions';
import { coreReducer } from './core.reducer';
import { getLanguages, getSelectedLanguage } from './core.selectors';

describe('coreReducer and selectors', () => {
  it('should use the loaded languages and switch the selected language without losing configuration', () => {
    const german = { id: 'de_DE', shortName: 'DE' };
    const english = { id: 'en_US', shortName: 'EN' };
    const config = { selectedLanguage: german, languages: [german, english], dataServerBaseURL: '/api' };
    const loaded = coreReducer(undefined, loadConfigurationsSuccessful({ config }));
    const changed = coreReducer(loaded, setLanguage({ language: english }));

    expect(getSelectedLanguage({ core: changed })).toEqual(english);
    expect(getLanguages({ core: changed })).toEqual([german, english]);
    expect(changed.configuration.dataServerBaseURL).toBe('/api');
  });
});
