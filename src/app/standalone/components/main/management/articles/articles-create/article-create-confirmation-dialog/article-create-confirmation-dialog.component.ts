import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-article-create-confirmation-dialog',
  standalone: true,
  templateUrl: './article-create-confirmation-dialog.component.html',
  styleUrls: ['./article-create-confirmation-dialog.component.scss'],
  imports: [CommonModule, TranslateModule],
})
export class ArticleCreateConfirmationDialogComponent {
  @Input({ required: true }) formGroup!: FormGroup;
  @Input() creationMode: boolean = true;
}
