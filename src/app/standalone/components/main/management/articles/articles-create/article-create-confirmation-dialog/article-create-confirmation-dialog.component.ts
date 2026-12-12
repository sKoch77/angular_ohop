import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-article-create-confirmation-dialog',
  templateUrl: './article-create-confirmation-dialog.component.html',
  styleUrls: ['./article-create-confirmation-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslateModule],
})
export class ArticleCreateConfirmationDialogComponent {
  @Input({ required: true }) formGroup!: FormGroup;
}
