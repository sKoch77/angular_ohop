import { Component, Input, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { RaceRegistration } from '../../../../../../../models/race-registrations/race-registrations.model';
import { TeamMemberListComponent } from '../../../../../general/team-member-list/team-member-list.component';
import { RouterLink } from '@angular/router';
import {
  RaceRegistrationCompleteness,
  RaceRegistrationCompletenessChecker,
} from '../../../../../../../utils/race-registration.completeness.checker';

@Component({
  selector: 'app-race-registration-info',
  standalone: true,
  templateUrl: './race-registration-info.component.html',
  styleUrls: ['./race-registration-info.component.scss'],
  imports: [CommonModule, TranslateModule, RouterLink, TeamMemberListComponent],
})
export class RaceRegistrationInfoComponent implements OnInit {
  @Input() userId!: string;
  @Input() raceRegistration!: RaceRegistration | undefined;
  @Input() homePage: boolean = false;
  @Input() openForm: boolean = false;
  completenessStatus!: RaceRegistrationCompleteness;
  backgroundClass!: string;
  openUpdateSlot: boolean = false;

  ngOnInit() {
    this.completenessStatus = RaceRegistrationCompletenessChecker.compute(this.raceRegistration!);
    this.openUpdateSlot = this.openForm;
  }

  triggerUpdateTeamMemberListSlot(): void {
    this.openUpdateSlot = !this.openUpdateSlot;
  }
}
