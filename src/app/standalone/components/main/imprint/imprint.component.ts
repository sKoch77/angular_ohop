import { Component, inject, DOCUMENT, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeaderComponent } from '../../general/page-header/page-header.component';
import { PageSectionTitleComponent } from '../../general/page-section/page-section-title/page-section-title.component';

@Component({
  selector: 'app-imprint',
  templateUrl: './imprint.component.html',
  styleUrls: ['./imprint.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslateModule, PageHeaderComponent, PageSectionTitleComponent],
})
export class ImprintComponent {
  private document = inject(DOCUMENT);
  // E-Mail-Teile getrennt speichern (gegen Spam-Bots)
  private emailParts = ['info', 'one-hour-of-power', 'de'];
  private chairmanEmailParts = ['vorsitzender', 'jkrv', 'de'];

  getEmail(): string {
    return `${this.emailParts[0]}@${this.emailParts[1]}.${this.emailParts[2]}`;
  }

  getChairmanEmail(): string {
    return `${this.chairmanEmailParts[0]}@${this.chairmanEmailParts[1]}.${this.chairmanEmailParts[2]}`;
  }

  openMail(emailType: 'general' | 'chairman' = 'general'): void {
    const email = emailType === 'general' ? this.getEmail() : this.getChairmanEmail();
    this.document.location.href = `mailto:${email}`;
  }
}
