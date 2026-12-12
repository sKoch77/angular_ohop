import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { AccommodationsFacade } from '../../../../../core/facades/accommodations.facade';
import { Accommodations } from '../../../../../models/accommodations/accommodations.model';
import { PageHeaderComponent } from '../../../general/page-header/page-header.component';
import { PageSectionComponent } from '../../../general/page-section/page-section.component';
import { AccommodationsCreateComponent } from './accommodations-manage/accommodations-create/accommodations-create.component';
import { AccommodationsListComponent } from './accommodations-manage/accommodations-list/accommodations-list.component';

@Component({
  selector: 'app-accommodations-management',
  templateUrl: './accommodations-management.component.html',
  styleUrls: ['./accommodations-management.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    TranslateModule,
    AccommodationsCreateComponent,
    AccommodationsListComponent,
    PageHeaderComponent,
    PageSectionComponent,
  ],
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
