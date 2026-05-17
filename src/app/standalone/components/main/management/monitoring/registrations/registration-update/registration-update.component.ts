import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnInit, DestroyRef } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  RaceRegistration,
  RaceRegistrationStatus,
} from '../../../../../../../models/race-registrations/race-registrations.model';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormlyModule } from '@ngx-formly/core';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { Team } from '../../../../../../../models/teams/teams.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TeamMembersFormComponent } from '../../../../race-info/organizational/registration/form/team-members-form/team-members-form.component';

@Component({
  selector: 'app-registration-update',
  standalone: true,
  templateUrl: './registration-update.component.html',
  imports: [
    TeamMembersFormComponent,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    FormlyModule,
    TranslateModule,
  ],
})
export class RegistrationUpdateComponent implements OnInit {
  @Input() currentRaceRegistration!: RaceRegistration;
  @Input() currentRaceId!: string;
  @Output() closeSlot = new EventEmitter<void>();

  selectedStatus!: RaceRegistrationStatus;
  selectedTeam!: Team;
  selectableStatuses: { value: string; label: string }[];
  numberOfMembers: number = 0;
  numberOfWomen: number = 0;
  canSubmit: boolean = false;
  openUpdateSlot: boolean = false;
  teams!: Team[];

  constructor(
    private destroyRef: DestroyRef,
    private racesFacade: RacesFacade,
    private teamsFacade: TeamsFacade,
    private translateService: TranslateService
  ) {
    this.selectableStatuses = [
      { value: 'NEW', label: this.translateService.instant('race.registration.status.new') },
      { value: 'APPROVED', label: this.translateService.instant('race.registration.status.approved') },
      { value: 'OBSOLETE', label: this.translateService.instant('race.registration.status.obsolete') },
    ];
  }

  ngOnInit(): void {
    this.numberOfMembers = this.currentRaceRegistration.members?.length || 0;
    this.numberOfWomen = this.currentRaceRegistration.members?.filter(member => member.gender !== 'Male').length || 0;
    this.teamsFacade.teams$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(teams => {
      this.teams = teams;
      if (this.teams.length > 0) {
        this.selectedTeam = this.teams[0];
      }
    });
  }

  setColorOfNumberOfMembers(): string {
    return this.numberOfMembers < 14 ? 'color-corporate-red' : 'color-corporate-green';
  }

  setColorOfNumberOfWomen(): string {
    return this.numberOfWomen < 6 ? 'color-corporate-red' : 'color-corporate-green';
  }

  selectStatus(e: Event): void {
    const target = e.target as HTMLSelectElement;
    this.canSubmit = target.value !== this.currentRaceRegistration.status;
    this.selectedStatus = target.value as RaceRegistrationStatus;
  }

  selectTeam(e: Event): void {
    const target = e.target as HTMLSelectElement;
    this.canSubmit = target.value !== this.currentRaceRegistration.status;
    this.selectedTeam = this.teams.find(team => team.id === target.value) as Team;
  }

  updateRegistration(): void {
    this.racesFacade.updateRaceRegistration(
      {
        ...this.currentRaceRegistration,
        status: this.selectedStatus,
        raceId: this.currentRaceId,
      },
      undefined,
      this.currentRaceRegistration.status
    );
    this.canSubmit = false;
  }

  assignTeam(): void {
    this.racesFacade.updateRaceRegistration(this.currentRaceRegistration, this.selectedTeam);
    this.canSubmit = false;
  }

  close(): void {
    this.closeSlot.emit();
  }

  triggerUpdateTeamMemberListSlot() {
    this.openUpdateSlot = !this.openUpdateSlot;
  }
}
