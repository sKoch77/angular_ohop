import { Component } from '@angular/core';
import { Store, select } from '@ngrx/store';
import { TranslateService } from '@ngx-translate/core';
import { CoreState } from './store/core/core-store';
import { getConfiguration, loadConfigurations } from './store/core/configuration';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class AppComponent {
  constructor(
    translate: TranslateService,
    private store: Store<CoreState>
  ) {
    this.store.dispatch(loadConfigurations());

    this.store.pipe(select(getConfiguration)).subscribe(config => {
      translate.use(config.selectedLanguage.id);
      translate.addLangs(config.languages.map(entry => entry.id));
      translate.setDefaultLang(config.selectedLanguage.id);
    });
  }
}
