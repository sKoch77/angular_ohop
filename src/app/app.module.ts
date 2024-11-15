import { HTTP_INTERCEPTORS, HttpClient, HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AppComponent } from './app.component';
import { DbEventFooterComponent } from './components/footer/db-event-footer.component';
import { AppRoutingModule } from './modules/app-routing.module';

import { CoreStoreModule } from './store/core/core-store.module';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { SharedModule } from './shared/modules/shared.module';
import { OAuthModule } from 'angular-oauth2-oidc';
import { HomePageModule } from './components/home/home-page.module';
import { HeaderPageModule } from './components/header/header-page.module';
import { PageNotFoundComponent } from './components/page-not-found/page-not-found.component';
import { IdentityProviderInterceptor } from './core/interceptors/identity-provider.interceptor';
import { WelcomeComponent } from './components/home/welcome/welcome.component';

export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http);
}

@NgModule({
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    HeaderPageModule,
    OAuthModule.forRoot(),
    AppRoutingModule,
    SharedModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient],
      },
    }),
    CoreStoreModule,
    HomePageModule,
  ],
  declarations: [AppComponent, DbEventFooterComponent, PageNotFoundComponent, WelcomeComponent],
  exports: [TranslateModule],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: IdentityProviderInterceptor,
      multi: true,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
