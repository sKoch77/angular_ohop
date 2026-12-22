import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { TranslateHtmlPipe } from '../../translate-html/translate-html.pipe';

@Component({
  selector: 'app-page-section-title',
  templateUrl: './page-section-title.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslateHtmlPipe],
})
export class PageSectionTitleComponent {
  readonly title = input.required<string>();
  readonly titleAttachment = input<Record<string, string | number>>({});
}
