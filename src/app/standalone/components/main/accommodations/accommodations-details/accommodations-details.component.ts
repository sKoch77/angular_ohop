import { CommonModule } from '@angular/common';
import { Component, ChangeDetectionStrategy, input, inject } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Accommodations } from '../../../../../models/accommodations/accommodations.model';
import { ImageComponent } from '../../../general/image/image.component';

@Component({
  selector: 'app-accommodations-details',
  templateUrl: './accommodations-details.component.html',
  styleUrls: ['./accommodations-details.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, TranslatePipe, ImageComponent],
})
export class AccommodationsDetailsComponent {
  private translateService = inject(TranslateService);

  readonly imagePathPrefix = 'accommodations/';
  readonly accommodation = input.required<Accommodations>();

  getDescription(): string {
    return this.translateService.getCurrentLang() === 'en_US'
      ? this.accommodation().description_en
      : this.accommodation().description_de;
  }
}
