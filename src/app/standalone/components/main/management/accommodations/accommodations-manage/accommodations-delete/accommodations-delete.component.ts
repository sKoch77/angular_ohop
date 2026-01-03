import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Accommodations } from '../../../../../../../models/accommodations/accommodations.model';
import { AccommodationsFacade } from '../../../../../../../core/facades/accommodations.facade';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-accommodations-delete',
  standalone: true,
  templateUrl: './accommodations-delete.component.html',
  imports: [CommonModule, TranslateModule],
})
export class AccommodationsDeleteComponent {
  @Input() accommodation!: Accommodations;
  @Output() closeModal = new EventEmitter<void>();

  constructor(private accommodationsFacade: AccommodationsFacade) {}

  closeDeleteModal(): void {
    this.closeModal.emit();
  }

  deleteAccommodation(): void {
    if (this.accommodation) {
      this.accommodationsFacade.deleteAccommodation(this.accommodation.id);
    }
    this.closeDeleteModal();
  }
}
