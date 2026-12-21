import { ChangeDetectionStrategy, Component, ElementRef, OnInit, TemplateRef, inject, viewChild } from '@angular/core';

import { CookiesService } from '../../../../services/cookies/cookies.service';

import { TranslatePipe } from '@ngx-translate/core';
import { CookieConsentSettings } from '../../../../models/cookies/cookies.model';
import { CookiesModalComponent } from './cookies-modal/cookies-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

const BOTTOM_OUT_DURATION_MS = 1000;

/**
 * Cookies Banner Component
 */
@Component({
  selector: 'app-cookies-banner',
  templateUrl: './cookies-banner.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, CookiesModalComponent],
})
export class CookiesBannerComponent implements OnInit {
  private cookiesService = inject(CookiesService);
  private modalService = inject(NgbModal);

  private readonly banner = viewChild<ElementRef<HTMLElement>>('banner');

  showBanner = false;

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

  async acceptAll(): Promise<void> {
    await this.slideOutBanner();
    this.cookiesService.setCookiesConsentForAll();
  }

  async acceptOnlyRequired(): Promise<void> {
    await this.slideOutBanner();
    this.cookiesService.setCookiesConsentFor(['required']);
  }

  /** Slides the banner out of the viewport before the consent is stored and the page reloads. */
  private async slideOutBanner(): Promise<void> {
    await this.banner()?.nativeElement.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }], {
      duration: BOTTOM_OUT_DURATION_MS,
      easing: 'ease-out',
      fill: 'forwards',
    }).finished;
  }

  open(content: TemplateRef<unknown>): void {
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title', size: 'lg' });
  }
}
