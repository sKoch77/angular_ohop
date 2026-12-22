import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { TranslateHtmlPipe } from '../../../../../general/translate-html/translate-html.pipe';

@Component({
  selector: 'app-team-confirmation-dialog',
  templateUrl: './team-confirmation-dialog.component.html',
  styleUrls: ['./team-confirmation-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe, TranslateHtmlPipe],
})
export class TeamConfirmationDialogComponent {
  readonly formGroup = input.required<FormGroup>();
  readonly creationMode = input<boolean>(true);
}
