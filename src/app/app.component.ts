import { Component, DestroyRef, inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { HeaderComponent } from './standalone/components/header/main/header.component';
import { RouterOutlet } from '@angular/router';
import { select, Store } from '@ngrx/store';
import { CoreState } from './store/core/core/core.reducer';
import { loadConfigurations } from './store/core/core/core.actions';
import { getConfigurationState } from './store/core/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { CookiesBannerComponent } from './standalone/components/general/cookies-banner/cookies-banner.component';
import { AuthFacade } from './core/facades/auth.facade';
import { ThemeFacade } from './core/facades/theme.facade';

const importComponents = [CookiesBannerComponent, HeaderComponent];
const importModules = [RouterOutlet];

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...importComponents, ...importModules],
})
export class AppComponent implements OnInit {
  private store = inject<Store<{ core: CoreState }>>(Store);
  private translateService = inject(TranslateService);
  private authFacade = inject(AuthFacade);

  private destroyRef = inject(DestroyRef);
  private themeFacade = inject(ThemeFacade);

  constructor() {
    this.themeFacade.loadTheme();
    this.store.dispatch(loadConfigurations());
    this.store.pipe(select(getConfigurationState), takeUntilDestroyed(this.destroyRef)).subscribe(config => {
      this.translateService.use(config.selectedLanguage.id);
      this.translateService.addLangs(config.languages.map(entry => entry.id));
      this.translateService.setFallbackLang(config.selectedLanguage.id);
    });
  }

  async ngOnInit(): Promise<void> {
    // OAuth PKCE Initialisierung beim App-Start
    await this.authFacade.initKeycloak();
  }
}
