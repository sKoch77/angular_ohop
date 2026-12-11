import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import {
  RaceRegistration,
  RaceRegistrationStatus,
} from '../../../../../../../models/race-registrations/race-registrations.model';

@Component({
  selector: 'app-registration-details',
  standalone: true,
  templateUrl: './registration-details.component.html',
  styleUrls: ['./registration-details.component.scss'],
  imports: [CommonModule, TranslateModule],
})
export class RegistrationDetailsComponent {
  @Input({ required: true }) registration!: RaceRegistration;
  @Input({ required: true }) memberListStatus!: string;

  readonly statusLabelKeys: Record<RaceRegistrationStatus, string> = {
    NEW: 'race.registration.status.new',
    APPROVED: 'race.registration.status.approved',
    OBSOLETE: 'race.registration.status.obsolete',
  };
}
