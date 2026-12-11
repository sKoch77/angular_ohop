import { inject, Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';

import { ThemeId } from '../../models/theme/theme.model';
import { chooseTheme, getActiveTheme, getThemes, loadTheme } from '../../store/core/theme';
import { ThemeState } from '../../store/core/theme/theme.reducer';

@Injectable({ providedIn: 'root' })
export class ThemeFacade {
  private store: Store<{ theme: ThemeState }> = inject(Store);

  themes$ = this.store.pipe(select(getThemes));
  activeTheme$ = this.store.pipe(select(getActiveTheme));

  loadTheme() {
    this.store.dispatch(loadTheme());
  }

  chooseTheme(theme: ThemeId) {
    this.store.dispatch(chooseTheme({ theme }));
  }
}
