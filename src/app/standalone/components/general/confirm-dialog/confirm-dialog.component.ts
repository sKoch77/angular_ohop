import { ChangeDetectionStrategy, Component, output, input, inject } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
})
export class ConfirmDialogComponent {
  private translateService = inject(TranslateService);

  readonly titleLocalizationKey = input<string>('general.confirmation.header');
  readonly textLocalization = input<string>();
  readonly innerHtmlTextLocalization = input<string>();
  readonly errorModal = input<boolean>(false);
  readonly confirmationButtonTextKey = input<string>();
  readonly cancelButtonTextKey = input<string>();
  readonly canBeCanceled = input<boolean>(true);

  readonly closeModal = output<boolean>();

  getConfirmationButtonText(): string {
    const confirmationButtonTextKey = this.confirmationButtonTextKey();
    if (confirmationButtonTextKey) {
      return this.translateService.instant(confirmationButtonTextKey);
    }
    return this.translateService.instant('general.save');
  }

  getCancelButtonText(): string {
    const cancelButtonTextKey = this.cancelButtonTextKey();
    if (cancelButtonTextKey) {
      return this.translateService.instant(cancelButtonTextKey);
    }
    return this.translateService.instant('general.cancel');
  }

  closeConfirmationModal(submit: boolean = false): void {
    this.closeModal.emit(submit);
  }

  submit(): void {
    this.closeConfirmationModal(true);
  }
}
