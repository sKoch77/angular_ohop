import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { AccommodationsFacade } from '../../../../core/facades/accommodations.facade';
import { Accommodations } from '../../../../models/accommodations/accommodations.model';
import { PageHeaderComponent } from '../../general/page-header/page-header.component';
import { PageSectionComponent } from '../../general/page-section/page-section.component';
import { AccommodationsDetailsComponent } from './accommodations-details/accommodations-details.component';

@Component({
  selector: 'app-accommodations',
  templateUrl: './accommodations.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, AccommodationsDetailsComponent, PageHeaderComponent, PageSectionComponent],
})
export class AccommodationsComponent implements OnInit {
  private accommodationsFacade = inject(AccommodationsFacade);

  accommodations$!: Observable<Accommodations[]>;

  constructor() {
    this.accommodationsFacade.loadAccommodations();
  }

  ngOnInit(): void {
    this.accommodations$ = this.accommodationsFacade.accommodations$.pipe(
      map((accommodations: Accommodations[]) =>
        [...accommodations].sort((a, b) => a.distanceToLocation - b.distanceToLocation)
      )
    );
  }
}
