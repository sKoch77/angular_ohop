import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { ConfirmDialogComponent } from './confirm-dialog.component';

@Component({
  imports: [ConfirmDialogComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<app-confirm-dialog><span class="projected">Zusätzlicher Inhalt</span></app-confirm-dialog>`,
})
class HostComponent {}

describe('ConfirmDialogComponent', () => {
  let fixture: ComponentFixture<ConfirmDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [ConfirmDialogComponent, HostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmDialogComponent);
  });

  function render(inputs: Partial<Record<keyof ConfirmDialogComponent, unknown>> = {}): HTMLElement {
    Object.entries(inputs).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function text(element: HTMLElement, selector: string): string | undefined {
    return element.querySelector(selector)?.textContent?.trim();
  }

  function buttons(element: HTMLElement): HTMLButtonElement[] {
    return Array.from(element.querySelectorAll<HTMLButtonElement>('.modal-footer button'));
  }

  function emittedValues(): boolean[] {
    const values: boolean[] = [];
    fixture.componentInstance.closeModal.subscribe(value => values.push(value));
    return values;
  }

  describe('title', () => {
    it('should show the default confirmation title', () => {
      expect(text(render(), '.confirmation-dialog-header .modal-title')).toBe('general.confirmation.header');
    });

    it('should show the given title', () => {
      const element = render({ titleLocalizationKey: 'races.delete.title' });

      expect(text(element, '.confirmation-dialog-header .modal-title')).toBe('races.delete.title');
    });

    it('should fall back to the default title for an empty title', () => {
      expect(text(render({ titleLocalizationKey: '' }), '.modal-title')).toBe('general.confirmation.header');
    });

    it('should show the validation error title in error mode', () => {
      const element = render({ errorModal: true, titleLocalizationKey: 'races.delete.title' });

      expect(text(element, '.confirmation-dialog-validation-error-header .modal-title')).toBe(
        'general.form.invalid.title'
      );
      expect(element.querySelector('.confirmation-dialog-header')).toBeNull();
    });
  });

  describe('body', () => {
    it('should show the given text', () => {
      expect(text(render({ textLocalization: 'Wirklich löschen?' }), '.modal-body p')).toBe('Wirklich löschen?');
    });

    it('should render the html text instead of the plain text', () => {
      const element = render({ textLocalization: 'Text', innerHtmlTextLocalization: '<b>Wichtig</b>' });

      expect(element.querySelectorAll('.modal-body p').length).toBe(1);
      expect(element.querySelector('.modal-body p b')?.textContent).toBe('Wichtig');
    });

    it('should not render a text paragraph without text', () => {
      expect(render().querySelector('.modal-body p')).toBeNull();
    });

    it('should show projected content in the body', () => {
      const hostFixture = TestBed.createComponent(HostComponent);
      hostFixture.detectChanges();

      expect(text(hostFixture.nativeElement, '.modal-body .projected')).toBe('Zusätzlicher Inhalt');
    });
  });

  describe('buttons', () => {
    it('should show cancel and save buttons with default texts', () => {
      expect(buttons(render()).map(button => button.textContent?.trim())).toEqual(['general.cancel', 'general.save']);
    });

    it('should show the given button texts', () => {
      const element = render({ cancelButtonTextKey: 'general.no', confirmationButtonTextKey: 'general.delete' });

      expect(buttons(element).map(button => button.textContent?.trim())).toEqual(['general.no', 'general.delete']);
    });

    it('should hide the cancel button when the dialog cannot be canceled', () => {
      expect(buttons(render({ canBeCanceled: false })).map(button => button.textContent?.trim())).toEqual([
        'general.save',
      ]);
    });

    it('should only show the cancel button in error mode', () => {
      expect(buttons(render({ errorModal: true })).map(button => button.textContent?.trim())).toEqual([
        'general.cancel',
      ]);
    });

    it('should emit true when confirming', () => {
      const element = render();
      const values = emittedValues();

      buttons(element)[1].click();

      expect(values).toEqual([true]);
    });

    it('should emit false when canceling', () => {
      const element = render();
      const values = emittedValues();

      buttons(element)[0].click();

      expect(values).toEqual([false]);
    });
  });

  describe('UC-001: Theme wählen', () => {
    const initialTheme = document.documentElement.getAttribute('data-theme');

    afterEach(() => {
      if (initialTheme) {
        document.documentElement.setAttribute('data-theme', initialTheme);
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    });

    function styleIn(
      theme: string,
      selector: string,
      inputs: Partial<Record<keyof ConfirmDialogComponent, unknown>> = {}
    ) {
      document.documentElement.setAttribute('data-theme', theme);
      return getComputedStyle(render(inputs).querySelector(selector) as HTMLElement);
    }

    function rgb(color: string): number[] {
      return (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
    }

    function luminance([r, g, b]: number[]): number {
      const channel = (value: number) => {
        const c = value / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    }

    it('BR-003: should show the dialog in Theme Light with a light surface and dark text (C-004, OQ-010)', () => {
      const body = styleIn('light', '.modal-body');

      expect(rgb(body.backgroundColor)).toEqual([255, 255, 255]);
      expect(rgb(body.color)).toEqual([51, 65, 85]);
    });

    it('BR-003: should show the dialog in Theme Dark with its previous colours (C-003)', () => {
      const body = styleIn('dark', '.modal-body');

      expect(rgb(body.backgroundColor)).toEqual([0, 15, 40]);
      expect(rgb(body.color)).toEqual([202, 202, 220]);
    });

    it('NFR-002: should show the title of the error dialog in Theme Light with at least 4.5:1', () => {
      const header = styleIn('light', '.confirmation-dialog-validation-error-header', { errorModal: true });
      const [text, background] = [luminance(rgb(header.color)), luminance(rgb(header.backgroundColor))];

      expect((Math.max(text, background) + 0.05) / (Math.min(text, background) + 0.05)).toBeGreaterThanOrEqual(4.5);
    });
  });
});
