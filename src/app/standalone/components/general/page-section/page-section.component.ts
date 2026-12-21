import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { PageSectionTitleComponent } from './page-section-title/page-section-title.component';

@Component({
  selector: 'app-page-section',
  styleUrls: ['./page-section.component.scss'],
  templateUrl: './page-section.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [PageSectionTitleComponent],
})
export class PageSectionComponent {
  readonly subtitle = input<string>();
  readonly showDivider = input<boolean>(true);
}
