import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PageSectionTitleComponent } from '../page-section/page-section-title/page-section-title.component';

@Component({
  selector: 'app-page-header',
  styleUrls: ['./page-header.component.scss'],
  templateUrl: './page-header.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [PageSectionTitleComponent, RouterLink, TranslatePipe],
})
export class PageHeaderComponent {
  readonly activePage = input.required<string>();
  readonly title = input.required<string>();
  readonly description = input.required<string>();
}
