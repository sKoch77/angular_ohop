import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, ChangeDetectionStrategy, computed, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { RacesFacade } from '../../../../../../core/facades/races.facade';
import { RaceRegistration } from '../../../../../../models/race-registrations/race-registrations.model';
import {
  RaceRegistrationCompleteness,
  RaceRegistrationCompletenessChecker,
} from '../../../../../../utils/race-registration.completeness.checker';
import { RaceRegistrationFormComponent } from './form/race-registration-form/race-registration-form.component';
import { TeamMembersFormComponent } from './form/team-members-form/team-members-form.component';
import { RaceRegistrationInfoComponent } from './info/race-registration-info.component';

@Component({
  selector: 'app-race-registration',
  templateUrl: './race-registration.component.html',
  styleUrls: ['./race-registration.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    RaceRegistrationFormComponent,
    RaceRegistrationInfoComponent,
    TeamMembersFormComponent,
    CommonModule,
    TranslatePipe,
  ],
})
export class RaceRegistrationComponent implements OnInit {
  readonly userId = input<string>();
  // UC-004 BR-004: The id of the query parameters overrides the input without writing it.
  private readonly queryUserId = signal<string | undefined>(undefined);
  readonly currentUserId = computed(() => this.queryUserId() ?? this.userId());
  openTeamSlot: boolean = false;

  raceRegistration!: RaceRegistration;
  completenessStatus!: RaceRegistrationCompleteness;

  private destroyRef = inject(DestroyRef);

  constructor(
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
        this.queryUserId.set(params['id']);
      }
    });

    const userId = this.currentUserId();
    if (userId) {
      this.racesFacade
        .raceRegistration$(userId)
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

  getRegistrationStatusClass(): string {
    if (!this.completenessStatus) {
      return 'btn-primary';
    }
    return this.completenessStatus.registrationStatus === 2 && this.completenessStatus.memberListStatus === 2
      ? 'btn-success'
      : 'btn-warning';
  }
}
