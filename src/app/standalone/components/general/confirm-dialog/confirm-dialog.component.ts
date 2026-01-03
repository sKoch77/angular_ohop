import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogContentComponent } from './confirm-dialog-content/confirm-dialog-content.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, TranslateModule],
})
export class ConfirmDialogComponent {
  @Input() buttonText!: string;
  @Input() isFormInvalid!: boolean;
  @Input() canBeCanceled: boolean = true;
  @Input() cssClass!: string;
  @Input() cssButtonClass!: string;
  @Output() dialogResult = new EventEmitter<string>();

  constructor(
    private dialog: MatDialog,
    private translateService: TranslateService
  ) {}

  openDialog(event: Event): void {
    event.preventDefault();
    const dialogRef = this.dialog.open(ConfirmDialogContentComponent, {
      width: '250px',
      enterAnimationDuration: '200ms',
      exitAnimationDuration: '200ms',
    });

    dialogRef.afterClosed().subscribe(() => {
      const result = dialogRef.componentInstance.resultType;
      if (result === 'confirm') {
        this.dialogResult.emit(result);
      }
    });
  }

  getButtonText(): string {
    if (this.buttonText) {
      return this.translateService.instant(this.buttonText);
    }
    return this.translateService.instant('general.execute');
  }

  cancel() {
    this.dialogResult.emit('cancel');
  }
}
