import { Component, inject, DOCUMENT, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeaderComponent } from '../../general/page-header/page-header.component';
import { PageSectionTitleComponent } from '../../general/page-section/page-section-title/page-section-title.component';

@Component({
  selector: 'app-privacy-policy',
  imports: [TranslateModule, PageHeaderComponent, PageSectionTitleComponent],
  templateUrl: './privacy-policy.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./privacy-policy.component.scss'],
})
export class PrivacyPolicyComponent {
  private document = inject(DOCUMENT);
  // E-Mail-Teile getrennt speichern (gegen Spam-Bots)
  private emailParts = ['info', 'one-hour-of-power', 'de'];

  getEmail(): string {
    return `${this.emailParts[0]}@${this.emailParts[1]}.${this.emailParts[2]}`;
  }

  openMail(): void {
    this.document.location.href = `mailto:${this.getEmail()}`;
  }
}
