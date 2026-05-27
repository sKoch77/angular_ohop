import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, TranslateModule],
})
export class ConfirmDialogComponent {
  @Input() titleLocalizationKey: string = 'general.confirmation.header';
  @Input() textLocalization!: string;
  @Input() innerHtmlTextLocalization!: string;
  @Input() errorModal: boolean = false;
  @Input() buttonText!: string;
  @Input() confirmationButtonTextKey!: string;
  @Input() cancelButtonTextKey!: string;
  @Input() canBeCanceled: boolean = true;

  @Output() closeModal = new EventEmitter<boolean>();

  constructor(private translateService: TranslateService) {}

  getConfirmationButtonText(): string {
    if (this.confirmationButtonTextKey) {
      return this.translateService.instant(this.confirmationButtonTextKey);
    }
    return this.translateService.instant('general.save');
  }

  getCancelButtonText(): string {
    if (this.cancelButtonTextKey) {
      return this.translateService.instant(this.cancelButtonTextKey);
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
