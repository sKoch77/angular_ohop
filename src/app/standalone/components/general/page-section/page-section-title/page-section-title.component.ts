import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-page-section-title',
  templateUrl: './page-section-title.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe],
})
export class PageSectionTitleComponent {
  @Input({ required: true }) title!: string;
  @Input() titleAttachment: Record<string, string | number> = {};
}
