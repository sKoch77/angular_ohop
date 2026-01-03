import { AnimationEvent } from '@angular/animations';
import { ChangeDetectionStrategy, Component, OnInit, TemplateRef } from '@angular/core';

import { CookiesService } from '../../../../services/cookies/cookies.service';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import bottomOutAnimation from '../../../../core/animations/bottom-out.animation';
import { CookieConsentSettings } from '../../../../models/cookies/cookies.model';
import { CookiesModalComponent } from './cookies-modal/cookies-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

/**
 * Cookies Banner Component
 */
@Component({
  selector: 'app-cookies-banner',
  templateUrl: './cookies-banner.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, TranslateModule, CookiesModalComponent],
  animations: [bottomOutAnimation()],
})
export class CookiesBannerComponent implements OnInit {
  showBanner = false;
  transitionBanner!: string;
  private cookiesConsentFor!: string[];

  constructor(
    private cookiesService: CookiesService,
    private modalService: NgbModal
  ) {}

  ngOnInit() {
    this.showBannerIfNecessary();
  }

  /**
   * show banner if:
   * - consent not yet given
   * - consent outdated
   */
  private showBannerIfNecessary() {
    const cookieConsentSettings = JSON.parse(
      this.cookiesService.get('cookieConsent') || 'null'
    ) as CookieConsentSettings;
    const cookieConsentVersion = 1;
    if (!cookieConsentSettings || cookieConsentSettings.version < cookieConsentVersion) {
      this.showBanner = true;
    }
  }

  acceptAll() {
    this.transitionBanner = 'bottom-out';
  }

  acceptOnlyRequired() {
    this.transitionBanner = 'bottom-out';
    this.cookiesConsentFor = ['required'];
  }

  setCookiesConsent(event: AnimationEvent): void {
    if (event.toState === this.transitionBanner) {
      if (this.cookiesConsentFor === undefined) {
        this.cookiesService.setCookiesConsentForAll();
      } else {
        this.cookiesService.setCookiesConsentFor(this.cookiesConsentFor);
      }
    }
  }

  open(content: TemplateRef<unknown>): void {
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title', size: 'lg' });
  }
}
