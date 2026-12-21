import { Component, ChangeDetectionStrategy, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { RaceRegistrationCompleteness } from '../../../../../../../utils/race-registration.completeness.checker';

@Component({
  selector: 'app-race-registration-info',
  templateUrl: './race-registration-info.component.html',
  styleUrls: ['./race-registration-info.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe],
})
export class RaceRegistrationInfoComponent {
  readonly completenessStatus = input<RaceRegistrationCompleteness>();

  // UC-004 BR-003: The icons are derived from the input instead of a change hook.
  readonly registrationStatusIcon = computed(() => this.computeRegistrationStatusIcon());
  readonly teamStatusIcon = computed(() => this.computeTeamStatusIcon());

  private computeRegistrationStatusIcon(): string {
    const completenessStatus = this.completenessStatus();
    if (!completenessStatus) {
      return 'bi-question-circle-fill';
    }
    if (completenessStatus.registrationStatus !== 2) {
      return 'bi-exclamation-circle-fill';
    }
    return 'bi-check-circle-fill';
  }

  private computeTeamStatusIcon(): string {
    const completenessStatus = this.completenessStatus();
    if (!completenessStatus) {
      return 'bi-question-circle-fill';
    }
    if (completenessStatus.memberListStatus !== 2) {
      return 'bi-dash-circle';
    }
    return 'bi-check-circle-fill';
  }
}
