import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, tap } from 'rxjs';

import { CookiesService } from '../../../services/cookies/cookies.service';
import { ThemeService } from '../../../services/theme/theme.service';
import { chooseTheme, chooseThemeSuccessful, loadTheme, loadThemeSuccessful } from './theme.actions';

@Injectable()
export class ThemeEffects {
  private actions$ = inject(Actions);
  private themeService = inject(ThemeService);
  private cookiesService = inject(CookiesService);

  loadTheme$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadTheme),
      map(() => this.themeService.resolveInitialTheme()),
      tap(theme => this.themeService.applyTheme(theme)),
      map(theme => loadThemeSuccessful({ theme }))
    )
  );

  chooseTheme$ = createEffect(() =>
    this.actions$.pipe(
      ofType(chooseTheme),
      map(action => action.payload.theme),
      tap(theme => {
        this.themeService.applyTheme(theme);
        this.themeService.saveThemeChoice(theme);
      }),
      map(theme => chooseThemeSuccessful({ theme }))
    )
  );

  keepThemeOnConsentRevocation$ = createEffect(
    () => this.cookiesService.functionalConsentRevoked$.pipe(tap(() => this.themeService.keepThemeForTab())),
    { dispatch: false }
  );
}
