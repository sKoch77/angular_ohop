import { Component, inject, Input, OnInit, DestroyRef, ChangeDetectorRef } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { RaceRegistrationsFormlyModel } from '../../../../../../models/formly/registrations/race-registrations-formly.model';
import { ConfirmDialogComponent } from '../../../../general/confirm-dialog/confirm-dialog.component';
import { CommonModule } from '@angular/common';
import { RaceRegistration } from '../../../../../../models/race-registrations/race-registrations.model';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfigurationsFacade } from '../../../../../../core/facades/configurations.facade';
import { RacesFacade } from '../../../../../../core/facades/races.facade';
import { Team } from '../../../../../../models/teams/teams.model';
import {
  RaceRegistrationCompleteness,
  RaceRegistrationCompletenessChecker,
} from '../../../../../../utils/race-registration.completeness.checker';
import { TeamMemberListComponent } from '../../../../general/team-member-list/team-member-list.component';

@Component({
  selector: 'app-race-registration',
  standalone: true,
  templateUrl: './race-registration.component.html',
  styleUrls: ['./race-registration.component.scss'],
  imports: [
    ConfirmDialogComponent,
    TeamMemberListComponent,
    CommonModule,
    ReactiveFormsModule,
    FormlyModule,
    TranslateModule,
  ],
})
export class RaceRegistrationComponent implements OnInit {
  @Input() userId?: string;
  @Input() openForm: boolean = false;
  openTeamSlot: boolean = false;

  raceRegistration!: RaceRegistration;
  raceRegistrationForm: FormGroup = new FormGroup({});
  raceRegistrationFormlyModel!: RaceRegistrationsFormlyModel;
  raceRegistrationFormFields!: Array<FormlyFieldConfig>;
  teams: Team[] = [];
  completenessStatus!: RaceRegistrationCompleteness;

  private destroyRef = inject(DestroyRef);

  constructor(
    private configurationsFacade: ConfigurationsFacade,
    private racesFacade: RacesFacade,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {
    this.raceRegistrationFormlyModel = new RaceRegistrationsFormlyModel(inject(TranslateService));
  }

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

    this.raceRegistrationFormFields = this.raceRegistrationFormlyModel.getFormFields() as FormlyFieldConfig[];
  }

  triggerUpdateTeamMemberListSlot(): void {
    this.openTeamSlot = !this.openTeamSlot;
  }

  openFormDialog() {
    this.openForm = true;
    this.raceRegistrationFormlyModel.fullFillModel(this.teams);
  }

  triggerResult(resultType: string) {
    if (resultType === 'confirm') {
      if (this.raceRegistrationForm.valid) {
        const registration = this.raceRegistrationFormlyModel.toRaceRegistration();
        registration.userId = this.userId;
        this.racesFacade.registerTeam(registration);
        this.openForm = false;
        this.openTeamSlot = false;
      }
    }
  }

  getDownloadUrl(): string {
    let downloadURL = '';
    this.configurationsFacade.baseURL$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(baseURL => {
      downloadURL = baseURL ? baseURL.concat('/files/ausschreibung.pdf') : '';
    });
    return downloadURL;
  }
}
