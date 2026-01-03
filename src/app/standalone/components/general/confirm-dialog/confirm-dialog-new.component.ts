import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog-new',
  templateUrl: './confirm-dialog-new.component.html',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, TranslateModule],
})
export class ConfirmDialogNewComponent {
  @Input() headerClass!: string;
  @Input() titleLocalizationKey: string = 'general.confirmation.header';
  @Input() textLocalizationKey: string = 'general.confirmation.text';
  @Input() errorModal: boolean = false;

  @Output() closeModal = new EventEmitter<boolean>();

  @Input() buttonText!: string;
  @Input() textIfFormInvalid!: string;
  @Input() disableIfFormInvalid!: boolean;
  @Input() canBeCanceled: boolean = true;
  @Input() cssClass!: string;
  @Input() cssButtonClass!: string;
  @Output() dialogResult = new EventEmitter<string>();

  constructor(private translateService: TranslateService) {}

  getButtonText(): string {
    if (this.buttonText) {
      return this.translateService.instant(this.buttonText);
    }
    return this.translateService.instant('general.execute');
  }

  closeConfirmationModal(submit: boolean = false): void {
    this.closeModal.emit(submit);
  }

  submit(): void {
    this.closeConfirmationModal(true);
  }
}
