import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatOptionModule } from '@angular/material/core';
import { CommonModule } from '@angular/common';
import { MatExpansionModule } from '@angular/material/expansion';
import { AccountFacade } from '../../../../core/facades/account.facade';
import { Observable } from 'rxjs';
import { Language } from '../../../../models/configurations/configurations.model';

@Component({
  selector: 'app-language-switch',
  templateUrl: './language-switch.component.html',
  styleUrls: ['./language-switch.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, MatExpansionModule, MatFormFieldModule, MatSelectModule, MatOptionModule, TranslateModule],
})
export class LanguageSwitchComponent implements OnInit {
  languages$!: Observable<Language[]>;
  currentLang$!: Observable<Language>;

  constructor(private accountFacade: AccountFacade) {}

  ngOnInit(): void {
    this.currentLang$ = this.accountFacade.selectedLanguage$;
    this.languages$ = this.accountFacade.languages$;
  }

  setLanguage(e: Event): void {
    this.accountFacade.setLanguage({ id: (e.target as HTMLSelectElement).value });
  }
}
