import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ConfigurationsFacade } from '../../../../../../core/facades/configurations.facade';
import { RacesFacade } from '../../../../../../core/facades/races.facade';
import { RaceRegistration } from '../../../../../../models/race-registrations/race-registrations.model';
import { Team } from '../../../../../../models/teams/teams.model';
import {
  RaceRegistrationCompleteness,
  RaceRegistrationCompletenessChecker,
} from '../../../../../../utils/race-registration.completeness.checker';
import { RaceRegistrationFormComponent } from './form/race-registration-form/race-registration-form.component';
import { TeamMembersFormComponent } from './form/team-members-form/team-members-form.component';
import { RaceRegistrationInfoComponent } from './info/race-registration-info.component';

@Component({
  selector: 'app-race-registration',
  standalone: true,
  templateUrl: './race-registration.component.html',
  styleUrls: ['./race-registration.component.scss'],
  imports: [
    RaceRegistrationFormComponent,
    RaceRegistrationInfoComponent,
    TeamMembersFormComponent,
    CommonModule,
    TranslateModule,
  ],
})
export class RaceRegistrationComponent implements OnInit {
  @Input() userId?: string;
  @Input() openForm: boolean = false;
  openTeamSlot: boolean = false;

  raceRegistration!: RaceRegistration;
  teams: Team[] = [];
  completenessStatus!: RaceRegistrationCompleteness;

  private destroyRef = inject(DestroyRef);

  constructor(
    private configurationsFacade: ConfigurationsFacade,
    private racesFacade: RacesFacade,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    // Check query parameters for openForm
    this.route.queryParams.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      if (params['openForm'] === 'true') {
        this.openTeamSlot = true;
      }
      if (params['id']) {
        this.userId = params['id'];
      }
    });

    if (this.userId) {
      this.racesFacade
        .raceRegistration$(this.userId)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(registration => {
          if (registration) {
            this.raceRegistration = registration;
            this.completenessStatus = RaceRegistrationCompletenessChecker.compute(this.raceRegistration);
          }
        });
    }
  }

  toggleSlot(): void {
    this.openTeamSlot = !this.openTeamSlot;
  }

  getDownloadUrl(): string {
    let downloadURL = '';
    this.configurationsFacade.baseURL$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(baseURL => {
      downloadURL = baseURL ? baseURL.concat('/files/ausschreibung.pdf') : '';
    });
    return downloadURL;
  }

  getRegistrationStatusClass(): string {
    if (!this.completenessStatus) {
      return 'btn-primary';
    }
    return this.completenessStatus.registrationStatus === 2 && this.completenessStatus.memberListStatus === 2
      ? 'btn-success'
      : 'btn-warning';
  }
}
