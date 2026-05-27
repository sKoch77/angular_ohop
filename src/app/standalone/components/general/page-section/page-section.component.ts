import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { PageSectionTitleComponent } from './page-section-title/page-section-title.component';

@Component({
  selector: 'app-page-section',
  standalone: true,
  styleUrls: ['./page-section.component.scss'],
  templateUrl: './page-section.component.html',
  imports: [PageSectionTitleComponent, TranslateModule],
})
export class PageSectionComponent {
  @Input() subtitle!: string;
  @Input() showDivider: boolean = true;
}
