import { TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { provideTranslateService } from '@ngx-translate/core';
import { CookiesService } from '../../../../services/cookies/cookies.service';
import { CookiesBannerComponent } from './cookies-banner.component';

describe('CookiesBannerComponent', () => {
  let fixture: ComponentFixture<CookiesBannerComponent>;
  let cookiesService: jasmine.SpyObj<CookiesService>;
  let modalService: jasmine.SpyObj<NgbModal>;

  beforeEach(async () => {
    cookiesService = jasmine.createSpyObj<CookiesService>('CookiesService', [
      'get',
      'setCookiesConsentFor',
      'setCookiesConsentForAll',
    ]);
    modalService = jasmine.createSpyObj<NgbModal>('NgbModal', ['open']);

    await TestBed.configureTestingModule({
      imports: [CookiesBannerComponent],
      providers: [
        provideTranslateService(),
        provideNoopAnimations(),
        { provide: CookiesService, useValue: cookiesService },
        { provide: NgbModal, useValue: modalService },
      ],
    }).compileComponents();
  });

  function render(consentCookie?: string): HTMLElement {
    cookiesService.get.withArgs('cookieConsent').and.returnValue(consentCookie as string);
    fixture = TestBed.createComponent(CookiesBannerComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function banner(element: HTMLElement): HTMLElement | null {
    return element.querySelector('.cookies-banner');
  }

  function buttons(element: HTMLElement): HTMLButtonElement[] {
    return Array.from(element.querySelectorAll<HTMLButtonElement>('.cookies-banner button'));
  }

  async function clickAndFinishAnimation(button: HTMLButtonElement): Promise<void> {
    button.click();
    fixture.detectChanges();
    await fixture.whenStable();
  }

  describe('visibility', () => {
    it('should show the banner when no consent was given', () => {
      expect(banner(render())).not.toBeNull();
    });

    it('should show the banner when the consent is outdated', () => {
      expect(banner(render(JSON.stringify({ enabledOptions: ['required'], version: 0 })))).not.toBeNull();
    });

    it('should hide the banner when a current consent exists', () => {
      expect(banner(render(JSON.stringify({ enabledOptions: ['required'], version: 1 })))).toBeNull();
    });

    it('should label the banner region for screen readers', () => {
      expect(banner(render())?.getAttribute('aria-label')).toBe('cookies.banner.title');
    });
  });

  describe('consent', () => {
    it('should give consent for all options after the banner animation when accepting all', async () => {
      const element = render();

      await clickAndFinishAnimation(element.querySelector('[data-testing-id="acceptAllButton"]') as HTMLButtonElement);

      expect(cookiesService.setCookiesConsentForAll).toHaveBeenCalledTimes(1);
      expect(cookiesService.setCookiesConsentFor).not.toHaveBeenCalled();
    });

    it('should give consent only for required cookies after the banner animation', async () => {
      const element = render();

      await clickAndFinishAnimation(buttons(element)[1]);

      expect(cookiesService.setCookiesConsentFor).toHaveBeenCalledOnceWith(['required']);
      expect(cookiesService.setCookiesConsentForAll).not.toHaveBeenCalled();
    });

    it('should not store a consent without user decision', async () => {
      render();
      await fixture.whenStable();

      expect(cookiesService.setCookiesConsentForAll).not.toHaveBeenCalled();
      expect(cookiesService.setCookiesConsentFor).not.toHaveBeenCalled();
    });
  });

  it('should open the cookie preferences in a modal', () => {
    const element = render();

    buttons(element)[2].click();

    expect(modalService.open).toHaveBeenCalledOnceWith(jasmine.any(TemplateRef), {
      ariaLabelledBy: 'modal-basic-title',
      size: 'lg',
    });
    expect(cookiesService.setCookiesConsentForAll).not.toHaveBeenCalled();
    expect(cookiesService.setCookiesConsentFor).not.toHaveBeenCalled();
  });
});
