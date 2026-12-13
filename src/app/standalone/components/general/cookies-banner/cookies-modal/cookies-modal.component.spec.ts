import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { CookiesService } from '../../../../../services/cookies/cookies.service';
import { CookiesModalComponent } from './cookies-modal.component';

describe('CookiesModalComponent', () => {
  let fixture: ComponentFixture<CookiesModalComponent>;
  let cookiesService: jasmine.SpyObj<CookiesService>;

  beforeEach(async () => {
    cookiesService = jasmine.createSpyObj<CookiesService>('CookiesService', [
      'get',
      'setCookiesConsentFor',
      'setCookiesConsentForAll',
    ]);

    await TestBed.configureTestingModule({
      imports: [CookiesModalComponent],
      providers: [provideTranslateService(), { provide: CookiesService, useValue: cookiesService }],
    }).compileComponents();
  });

  function render(enabledOptions?: string[]): HTMLElement {
    const consent = enabledOptions ? JSON.stringify({ enabledOptions, version: 1 }) : undefined;
    cookiesService.get.withArgs('cookieConsent').and.returnValue(consent as string);
    fixture = TestBed.createComponent(CookiesModalComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function checkbox(element: HTMLElement, option: string): HTMLInputElement {
    const options = Array.from(element.querySelectorAll<HTMLElement>('.cookie-option'));
    const match = options.find(o => o.textContent?.includes(`cookie.consent.option.${option}.name`));
    return match?.querySelector('input') as HTMLInputElement;
  }

  function button(element: HTMLElement, label: string): HTMLButtonElement {
    const buttons = Array.from(element.querySelectorAll<HTMLButtonElement>('button'));
    return buttons.find(b => b.textContent?.trim() === label) as HTMLButtonElement;
  }

  function closeEvents(): number[] {
    const events: number[] = [];
    fixture.componentInstance.closeModal.subscribe(() => events.push(1));
    return events;
  }

  describe('options', () => {
    it('should list all cookie options with name and description in the configured order', () => {
      const element = render();

      const options = Array.from(element.querySelectorAll('.cookie-option'));
      expect(options.map(o => o.querySelector('span')?.textContent)).toEqual([
        'cookie.consent.option.required.name',
        'cookie.consent.option.functional.name',
        'cookie.consent.option.tracking.name',
      ]);
      expect(options[0].querySelector('p')?.textContent).toBe('cookie.consent.option.required.description');
    });

    it('should always select the required option and not allow to deselect it', () => {
      const element = render();

      expect(checkbox(element, 'required').checked).toBeTrue();
      expect(checkbox(element, 'required').disabled).toBeTrue();
    });

    it('should preselect the options of an existing consent', () => {
      const element = render(['required', 'tracking']);

      expect(checkbox(element, 'functional').checked).toBeFalse();
      expect(checkbox(element, 'tracking').checked).toBeTrue();
    });
  });

  describe('save', () => {
    it('should store only the required option when nothing else was selected', () => {
      const element = render();

      button(element, 'cookies.modal.save').click();

      expect(cookiesService.setCookiesConsentFor).toHaveBeenCalledOnceWith(['required']);
    });

    it('should store the options selected by the user', () => {
      const element = render();

      checkbox(element, 'functional').click();
      button(element, 'cookies.modal.save').click();

      expect(cookiesService.setCookiesConsentFor).toHaveBeenCalledOnceWith(['required', 'functional']);
    });

    it('should store the previous consent without the deselected options', () => {
      const element = render(['required', 'functional', 'tracking']);

      checkbox(element, 'tracking').click();
      button(element, 'cookies.modal.save').click();

      expect(cookiesService.setCookiesConsentFor).toHaveBeenCalledOnceWith(['required', 'functional']);
    });

    it('should close the modal after saving', () => {
      const element = render();
      const events = closeEvents();

      button(element, 'cookies.modal.save').click();

      expect(events.length).toBe(1);
    });
  });

  it('should give consent for all options when accepting all', () => {
    const element = render();

    button(element, 'cookies.modal.accept_all').click();

    expect(cookiesService.setCookiesConsentForAll).toHaveBeenCalledTimes(1);
    expect(cookiesService.setCookiesConsentFor).not.toHaveBeenCalled();
  });

  it('should close the modal without storing a consent', () => {
    const element = render();
    const events = closeEvents();

    const closeButton = element.querySelector<HTMLButtonElement>('.btn-close');
    closeButton?.click();

    expect(closeButton?.title).toBe('general.close');
    expect(events.length).toBe(1);
    expect(cookiesService.setCookiesConsentFor).not.toHaveBeenCalled();
    expect(cookiesService.setCookiesConsentForAll).not.toHaveBeenCalled();
  });
});
