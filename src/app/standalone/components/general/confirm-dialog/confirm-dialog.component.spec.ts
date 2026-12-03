import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { ConfirmDialogComponent } from './confirm-dialog.component';

@Component({
  standalone: true,
  imports: [ConfirmDialogComponent],
  template: `<app-confirm-dialog><span class="projected">Zusätzlicher Inhalt</span></app-confirm-dialog>`,
})
class HostComponent {}

describe('ConfirmDialogComponent', () => {
  let fixture: ComponentFixture<ConfirmDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent, HostComponent, TranslateModule.forRoot()],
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
});
