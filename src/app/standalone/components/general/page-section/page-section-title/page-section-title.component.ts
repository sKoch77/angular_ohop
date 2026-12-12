import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-page-section-title',
  templateUrl: './page-section-title.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslateModule],
})
export class PageSectionTitleComponent {
  @Input({ required: true }) title!: string;
  @Input() titleAttachment: Record<string, string | number> = {};
}
