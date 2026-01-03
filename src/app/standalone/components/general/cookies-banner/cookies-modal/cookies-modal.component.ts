import { ChangeDetectionStrategy, Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CookieConsentOptions, CookieConsentSettings } from '../../../../../models/cookies/cookies.model';
import { CookiesService } from '../../../../../services/cookies/cookies.service';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

/**
 * Cookies Modal Component
 */
@Component({
  selector: 'app-cookies-modal',
  templateUrl: './cookies-modal.component.html',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CookiesModalComponent implements OnInit {
  @Output() closeModal = new EventEmitter<void>();
  cookieConsentOptions!: CookieConsentOptions;
  cookieConsentSettings?: CookieConsentSettings;
  selectedIds: { [id: string]: boolean } = {};

  constructor(private cookiesService: CookiesService) {
    this.cookieConsentOptions = {
      options: {
        required: {
          name: 'cookie.consent.option.required.name',
          description: 'cookie.consent.option.required.description',
          required: true,
        },
        functional: {
          name: 'cookie.consent.option.functional.name',
          description: 'cookie.consent.option.functional.description',
        },
        tracking: {
          name: 'cookie.consent.option.tracking.name',
          description: 'cookie.consent.option.tracking.description',
        },
      },
      allowedCookies: ['apiToken', 'cookieConsent', 'preferredLocale'],
      cookieConsentVersion: 1,
    };
  }

  ngOnInit() {
    this.cookieConsentSettings = JSON.parse(this.cookiesService.get('cookieConsent') || 'null');
    Object.keys(this.cookieConsentOptions.options).forEach(option => {
      if (
        this.cookieConsentOptions.options[option].required ||
        this.cookieConsentSettings?.enabledOptions.includes(option)
      ) {
        this.selectedIds[option] = true;
      }
    });
  }

  acceptAll() {
    this.cookiesService.setCookiesConsentForAll();
  }

  submit() {
    this.cookiesService.setCookiesConsentFor(
      ['sadsa']
      // Object.keys(this.selectedIds).reduce((acc, x) => (this.selectedIds[x] ? acc.push(x) && acc : acc), [])
    );
    this.closeModal.emit();
  }

  hide() {
    this.closeModal.emit();
  }

  unsorted = () => 0;
}
