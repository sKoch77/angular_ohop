import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { PageSectionTitleComponent } from '../page-section/page-section-title/page-section-title.component';

@Component({
  selector: 'app-page-header',
  standalone: true,
  styleUrls: ['./page-header.component.scss'],
  templateUrl: './page-header.component.html',
  imports: [PageSectionTitleComponent, RouterLink, TranslateModule],
})
export class PageHeaderComponent {
  @Input({ required: true }) activePage!: string;
  @Input({ required: true }) title!: string;
  @Input({ required: true }) description!: string;
}
