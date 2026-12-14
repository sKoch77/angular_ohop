import {
  HTTP_INTERCEPTORS,
  HttpClient,
  provideHttpClient,
  withInterceptorsFromDi,
  withXhr,
} from '@angular/common/http';
import { ApplicationConfig, importProvidersFrom, Optional, provideZoneChangeDetection, SkipSelf } from '@angular/core';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideRouterStore } from '@ngrx/router-store';
import { provideStore } from '@ngrx/store';
import { OAuthModule } from 'angular-oauth2-oidc';
import { provideToastr } from 'ngx-toastr';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { ROUTES } from './app.routes';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { provideEffects } from '@ngrx/effects';
import { TeamEffects } from './store/core/team/team.effects';
import { TasksEffects } from './store/core/tasks/tasks.effects';
import { MessageEffects } from './store/core/messages/messages.effects';
import { RacesEffects } from './store/core/races/races.effects';
import { ResultsEffects } from './store/core/results/results.effects';
import { coreReducer } from './store/core/core/core.reducer';
import { CoreEffects } from './store/core/core/core.effects';
import { teamReducer } from './store/core/team/team.reducer';
import { ReactiveFormsModule } from '@angular/forms';
import { provideFormlyCore } from '@ngx-formly/core';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';

import { chatReducer } from './store/core/chats/chats.reducer';
import { ChatsEffects } from './store/core/chats/chats.effects';
import { ArticlesEffects } from './store/core/articles/articles.effects';
import { articlesReducer } from './store/core/articles/articles.reducer';
import { HttpTokenInterceptor } from './core/interceptors/http-token.interceptor';
import { keycloakReducer } from './store/core/keycloak/keycloak.reducer';
import { KeycloakEffects } from './store/core/keycloak/keycloak.effects';
import { resultsReducer } from './store/core/results/results.reducer';
import { raceReducer } from './store/core/races/races.reducer';
import { statisticsReducer } from './store/core/statistics/statistics.reducer';
import { StatisticsEffects } from './store/core/statistics/statistics.effects';
import { accommodationsReducer } from './store/core/accommodations/accommodations.reducer';
import { AccommodationsEffects } from './store/core/accommodations/accommodations.effects';
import { APP_BASE_HREF, PlatformLocation } from '@angular/common';
import { taskReducer } from './store/core/tasks/tasks.reducer';
import { projectReducer } from './store/core/projects/projects.reducer';
import { ProjectsEffects } from './store/core/projects/projects.effects';
import { metricsReducer } from './store/core/metrics/metrics.reducer';
import { MetricsEffects } from './store/core/metrics/metrics.effects';
import { themeReducer } from './store/core/theme/theme.reducer';
import { ThemeEffects } from './store/core/theme/theme.effects';
import { HorizontalWrapperComponent } from './standalone/components/general/formly/wrapper/horizontal-wrapper/horizontal-wrapper.component';
import { ValidationWrapperComponent } from './standalone/components/general/formly/wrapper/validation-wrapper/validation-wrapper.component';
import { HorizontalCheckboxWrapperComponent } from './standalone/components/general/formly/wrapper/horizontal-checkbox-wrapper/horizontal-checkbox-wrapper.component';

const httpLoaderFactory: (http: HttpClient) => TranslateHttpLoader = (http: HttpClient) =>
  new TranslateHttpLoader(http, './assets/i18n/', '.json');

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(
      ROUTES,
      withInMemoryScrolling({
        scrollPositionRestoration: 'enabled', // Scrollposition wiederherstellen
        anchorScrolling: 'enabled', // Fragment-Scrolling aktivieren
      })
    ),
    provideHttpClient(withXhr(), withInterceptorsFromDi()),
    importProvidersFrom(ReactiveFormsModule),
    importProvidersFrom(FormlyBootstrapModule),
    provideFormlyCore({
      wrappers: [
        { name: 'form-field-horizontal', component: HorizontalWrapperComponent },
        { name: 'form-field-checkbox-horizontal', component: HorizontalCheckboxWrapperComponent },
        { name: 'validation', component: ValidationWrapperComponent },
      ],
    }),
    importProvidersFrom(OAuthModule.forRoot()),
    provideStore({
      core: coreReducer,
      keycloak: keycloakReducer,
      teams: teamReducer,
      chats: chatReducer,
      articles: articlesReducer,
      results: resultsReducer,
      races: raceReducer,
      statistics: statisticsReducer,
      accommodations: accommodationsReducer,
      projects: projectReducer,
      tasks: taskReducer,
      metrics: metricsReducer,
      theme: themeReducer,
    }),
    provideRouterStore(),
    provideStoreDevtools(),
    provideEffects([
      AccommodationsEffects,
      ArticlesEffects,
      CoreEffects,
      KeycloakEffects,
      ChatsEffects,
      TeamEffects,
      MessageEffects,
      ResultsEffects,
      RacesEffects,
      StatisticsEffects,
      TasksEffects,
      ProjectsEffects,
      MetricsEffects,
      ThemeEffects,
    ]),
    provideAnimations(),
    provideToastr(), // Toastr providers
    importProvidersFrom(
      TranslateModule.forRoot({
        defaultLanguage: 'de_DE',
        loader: {
          provide: TranslateLoader,
          useFactory: httpLoaderFactory,
          deps: [HttpClient],
        },
      })
    ),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpTokenInterceptor,
      multi: true,
    },
    {
      provide: APP_BASE_HREF,
      useFactory: (s: PlatformLocation, baseHref: string) => baseHref || s.getBaseHrefFromDOM(),
      deps: [PlatformLocation, [new Optional(), new SkipSelf(), APP_BASE_HREF]],
    },
  ],
};
