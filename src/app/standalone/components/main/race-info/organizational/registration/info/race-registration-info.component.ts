import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { RaceRegistrationCompleteness } from '../../../../../../../utils/race-registration.completeness.checker';

@Component({
  selector: 'app-race-registration-info',
  standalone: true,
  templateUrl: './race-registration-info.component.html',
  styleUrls: ['./race-registration-info.component.scss'],
  imports: [CommonModule, TranslateModule],
})
export class RaceRegistrationInfoComponent implements OnChanges {
  @Input() completenessStatus!: RaceRegistrationCompleteness;

  registrationStatusIcon = 'bi-question-circle-fill';
  teamStatusIcon = 'bi-question-circle-fill';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['completenessStatus']) {
      this.updateIcons();
    }
  }

  private updateIcons(): void {
    this.registrationStatusIcon = this.computeRegistrationStatusIcon();
    this.teamStatusIcon = this.computeTeamStatusIcon();
  }

  private computeRegistrationStatusIcon(): string {
    if (!this.completenessStatus) {
      return 'bi-question-circle-fill';
    }
    if (this.completenessStatus.registrationStatus !== 2) {
      return 'bi-exclamation-circle-fill';
    }
    return 'bi-check-circle-fill';
  }

  private computeTeamStatusIcon(): string {
    if (!this.completenessStatus) {
      return 'bi-question-circle-fill';
    }
    if (this.completenessStatus.memberListStatus !== 2) {
      return 'bi-dash-circle';
    }
    return 'bi-check-circle-fill';
  }
}
