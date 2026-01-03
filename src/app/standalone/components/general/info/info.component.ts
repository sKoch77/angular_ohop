import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-info',
  standalone: true,
  templateUrl: './info.component.html',
  imports: [CommonModule, TranslateModule],
})
export class InfoComponent {
  @Input() textKey: string | null = null;

  constructor(private translate: TranslateService) {}

  getTranslation(): string {
    return this.translate.instant(this.textKey ?? '');
  }
}
