import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { PageSectionTitleComponent } from '../page-section/page-section-title/page-section-title.component';

@Component({
  selector: 'app-page-header',
  styleUrls: ['./page-header.component.scss'],
  templateUrl: './page-header.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [PageSectionTitleComponent, RouterLink, TranslateModule],
})
export class PageHeaderComponent {
  @Input({ required: true }) activePage!: string;
  @Input({ required: true }) title!: string;
  @Input({ required: true }) description!: string;
}
