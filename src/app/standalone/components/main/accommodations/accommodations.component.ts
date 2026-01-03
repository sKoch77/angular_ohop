import { Component, OnInit } from '@angular/core';
import { AccommodationsDetailsComponent } from './accommodations-details/accommodations-details.component';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { map, Observable } from 'rxjs';
import { Accommodations } from '../../../../models/accommodations/accommodations.model';
import { AccommodationsFacade } from '../../../../core/facades/accommodations.facade';

@Component({
  selector: 'app-accommodations',
  standalone: true,
  templateUrl: './accommodations.component.html',
  styleUrls: ['./accommodations.component.scss'],
  imports: [CommonModule, TranslateModule, AccommodationsDetailsComponent],
})
export class AccommodationsComponent implements OnInit {
  accommodations$!: Observable<Accommodations[]>;

  constructor(private accommodationsFacade: AccommodationsFacade) {
    this.accommodationsFacade.loadAccommodations();
  }

  ngOnInit(): void {
    this.accommodations$ = this.accommodationsFacade.accommodations$.pipe(
      map((accommodations: Accommodations[]) =>
        accommodations.sort((a, b) => a.distanceToLocation - b.distanceToLocation)
      )
    );
  }
}
