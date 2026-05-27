import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-page-section-title',
  standalone: true,
  templateUrl: './page-section-title.component.html',
  imports: [TranslateModule],
})
export class PageSectionTitleComponent {
  @Input({ required: true }) title!: string;
  @Input() titleAttachment: Record<string, string | number> = {};
}
