import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { TranslateHtmlPipe } from '../../../../../general/translate-html/translate-html.pipe';

@Component({
  selector: 'app-article-create-confirmation-dialog',
  templateUrl: './article-create-confirmation-dialog.component.html',
  styleUrls: ['./article-create-confirmation-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe, TranslateHtmlPipe],
})
export class ArticleCreateConfirmationDialogComponent {
  readonly formGroup = input.required<FormGroup>();
}
