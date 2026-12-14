import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
  RaceRegistration,
  RaceRegistrationStatus,
} from '../../../../../../../models/race-registrations/race-registrations.model';

@Component({
  selector: 'app-registration-details',
  templateUrl: './registration-details.component.html',
  styleUrls: ['./registration-details.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe],
})
export class RegistrationDetailsComponent {
  readonly registration = input.required<RaceRegistration>();
  readonly memberListStatus = input.required<string>();

  readonly statusLabelKeys: Record<RaceRegistrationStatus, string> = {
    NEW: 'race.registration.status.new',
    APPROVED: 'race.registration.status.approved',
    OBSOLETE: 'race.registration.status.obsolete',
  };
}
