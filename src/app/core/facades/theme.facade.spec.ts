import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { firstValueFrom } from 'rxjs';

import { THEMES } from '../../models/theme/theme.model';
import { chooseTheme, getActiveTheme, getThemes, loadTheme } from '../../store/core/theme';
import { ThemeFacade } from './theme.facade';

describe('ThemeFacade', () => {
  describe('UC-001: Theme wählen', () => {
    let store: MockStore;
    let facade: ThemeFacade;

    beforeEach(() => {
      TestBed.configureTestingModule({ providers: [provideMockStore()] });
      store = TestBed.inject(MockStore);
      facade = TestBed.inject(ThemeFacade);
    });

    afterEach(() => store.resetSelectors());

    it('should load the theme that applies when the page is called', () => {
      const dispatch = spyOn(store, 'dispatch');

      facade.loadTheme();

      expect(dispatch).toHaveBeenCalledOnceWith(loadTheme());
    });

    it('step 1: should request the chosen theme', () => {
      const dispatch = spyOn(store, 'dispatch');

      facade.chooseTheme('light');

      expect(dispatch).toHaveBeenCalledOnceWith(chooseTheme({ theme: 'light' }));
    });

    it('should expose the themes and the active theme', async () => {
      store.overrideSelector(getThemes, THEMES);
      store.overrideSelector(getActiveTheme, 'light');
      store.refreshState();

      expect(await firstValueFrom(facade.themes$)).toEqual(THEMES);
      expect(await firstValueFrom(facade.activeTheme$)).toBe('light');
    });
  });
});
