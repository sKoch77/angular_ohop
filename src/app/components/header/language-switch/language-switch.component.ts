import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { select, Store } from '@ngrx/store';
import { CoreState } from '../../../store/core/core-store';
import { getConfiguration, setLanguage } from '../../../store/core/configuration';
import { take } from 'rxjs';

@Component({
  selector: 'app-language-switch',
  templateUrl: './language-switch.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSwitchComponent implements OnInit {
  languages: { id: string; translation_key: string }[] = [];
  currentLang = { id: '', translation_key: '' };

  constructor(
    private store: Store<CoreState>,
    private translateService: TranslateService
  ) {}

  ngOnInit(): void {
    this.store.pipe(select(getConfiguration), take(1)).subscribe(configuration => {
      this.currentLang = configuration.selectedLanguage;
      this.languages = configuration.languages;
    });
  }

  getTranslation(key: string): string {
    return this.translateService.instant(key);
  }

  setLanguage(key: string): void {
    const lang = this.languages.find(l => l.id === key);
    this.store.dispatch(setLanguage({ config: lang ? lang : { id: '', translation_key: '' } }));
  }
}
