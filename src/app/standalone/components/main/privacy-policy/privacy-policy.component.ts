import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeaderComponent } from '../../general/page-header/page-header.component';
import { PageSectionTitleComponent } from '../../general/page-section/page-section-title/page-section-title.component';

@Component({
  selector: 'app-privacy-policy',
  standalone: true,
  imports: [TranslateModule, PageHeaderComponent, PageSectionTitleComponent],
  templateUrl: './privacy-policy.component.html',
  styleUrls: ['./privacy-policy.component.scss'],
})
export class PrivacyPolicyComponent {
  // E-Mail-Teile getrennt speichern (gegen Spam-Bots)
  private emailParts = ['info', 'one-hour-of-power', 'de'];

  getEmail(): string {
    return `${this.emailParts[0]}@${this.emailParts[1]}.${this.emailParts[2]}`;
  }

  openMail(): void {
    window.location.href = `mailto:${this.getEmail()}`;
  }
}
