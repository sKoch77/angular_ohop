import { Component, Input } from '@angular/core';
import { Accommodations } from '../../../../../models/accommodations/accommodations.model';
import { ImageComponent } from '../../../general/image/image.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-accommodations-details',
  standalone: true,
  templateUrl: './accommodations-details.component.html',
  imports: [CommonModule, TranslateModule, ImageComponent],
})
export class AccommodationsDetailsComponent {
  @Input() accommodation!: Accommodations;

  constructor(private translateService: TranslateService) {}

  getDescription(): string {
    return this.translateService.currentLang === 'en_US'
      ? this.accommodation.description_en
      : this.accommodation.description_de;
  }
}
