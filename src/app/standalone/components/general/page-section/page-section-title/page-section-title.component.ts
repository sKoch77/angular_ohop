import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-page-section-title',
  templateUrl: './page-section-title.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe],
})
export class PageSectionTitleComponent {
  readonly title = input.required<string>();
  readonly titleAttachment = input<Record<string, string | number>>({});
}
