import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { AccommodationsCreateComponent } from './accommodations-manage/accommodations-create/accommodations-create.component';
import { Accommodations } from '../../../../../models/accommodations/accommodations.model';
import { AccommodationsFacade } from '../../../../../core/facades/accommodations.facade';
import { AccommodationsListComponent } from './accommodations-manage/accommodations-list/accommodations-list.component';
import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-accommodations-management',
  standalone: true,
  templateUrl: './accommodations-management.component.html',
  styleUrls: ['./accommodations-management.component.scss'],
  imports: [CommonModule, TranslateModule, AccommodationsCreateComponent, AccommodationsListComponent],
})
export class AccommodationsManagementComponent implements OnInit {
  accommodations$!: Observable<Accommodations[]>;
  createAccommodationsVisible: boolean = false;

  constructor(private accommodationsFacade: AccommodationsFacade) {
    this.accommodationsFacade.loadAccommodations();
  }

  ngOnInit(): void {
    this.accommodations$ = this.accommodationsFacade.accommodations$;
  }

  toggleCreateAccommodationsComponent(): void {
    this.createAccommodationsVisible = !this.createAccommodationsVisible;
  }
}
