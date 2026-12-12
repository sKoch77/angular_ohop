import { BreakpointObserver } from '@angular/cdk/layout';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { map, Observable } from 'rxjs';
import { AccountFacade } from '../../../../core/facades/account.facade';
import { Language } from '../../../../models/configurations/configurations.model';

@Component({
  selector: 'app-language-switch',
  templateUrl: './language-switch.component.html',
  styleUrls: ['./language-switch.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, TranslateModule],
})
export class LanguageSwitchComponent implements OnInit {
  languages$!: Observable<Language[]>;
  currentLang$!: Observable<Language>;

  // Bootstrap breakpoint md starts at 768px, so everything below is sm or smaller
  compact$ = inject(BreakpointObserver)
    .observe('(max-width: 767.98px)')
    .pipe(map(state => state.matches));

  constructor(private accountFacade: AccountFacade) {}

  ngOnInit(): void {
    this.currentLang$ = this.accountFacade.selectedLanguage$;
    this.languages$ = this.accountFacade.languages$;
  }

  setLanguage(e: Event, languages: Language[]): void {
    const language = languages.find(entry => entry.id === (e.target as HTMLSelectElement).value);
    if (language) {
      this.accountFacade.setLanguage(language);
    }
  }
}
