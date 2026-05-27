import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Accommodations } from '../../../../../models/accommodations/accommodations.model';
import { ImageComponent } from '../../../general/image/image.component';

@Component({
  selector: 'app-accommodations-details',
  standalone: true,
  templateUrl: './accommodations-details.component.html',
  styleUrls: ['./accommodations-details.component.scss'],
  imports: [CommonModule, TranslateModule, ImageComponent],
})
export class AccommodationsDetailsComponent {
  readonly imagePathPrefix = 'accommodations/';
  @Input() accommodation!: Accommodations;

  constructor(private translateService: TranslateService) {}

  getDescription(): string {
    return this.translateService.getCurrentLang() === 'en_US'
      ? this.accommodation.description_en
      : this.accommodation.description_de;
  }
}
