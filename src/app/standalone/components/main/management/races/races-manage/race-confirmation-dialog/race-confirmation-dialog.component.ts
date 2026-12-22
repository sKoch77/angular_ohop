import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { TranslateHtmlPipe } from '../../../../../general/translate-html/translate-html.pipe';

@Component({
  selector: 'app-race-confirmation-dialog',
  templateUrl: './race-confirmation-dialog.component.html',
  styleUrls: ['./race-confirmation-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe, TranslateHtmlPipe],
})
export class RaceConfirmationDialogComponent {
  readonly formGroup = input.required<FormGroup>();
  readonly mode = input<'create' | 'update' | 'publish'>('create');
}
