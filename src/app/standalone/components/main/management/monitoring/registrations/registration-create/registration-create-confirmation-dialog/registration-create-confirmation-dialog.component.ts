import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { TranslateHtmlPipe } from '../../../../../../general/translate-html/translate-html.pipe';

@Component({
  selector: 'app-registration-create-confirmation-dialog',
  templateUrl: './registration-create-confirmation-dialog.component.html',
  styleUrls: ['./registration-create-confirmation-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe, TranslateHtmlPipe],
})
export class RegistrationCreateConfirmationDialogComponent {
  readonly formGroup = input.required<FormGroup>();
}
