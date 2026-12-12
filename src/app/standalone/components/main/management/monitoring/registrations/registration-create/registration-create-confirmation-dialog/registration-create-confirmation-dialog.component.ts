import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-registration-create-confirmation-dialog',
  templateUrl: './registration-create-confirmation-dialog.component.html',
  styleUrls: ['./registration-create-confirmation-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslateModule],
})
export class RegistrationCreateConfirmationDialogComponent {
  @Input({ required: true }) formGroup!: FormGroup;
}
