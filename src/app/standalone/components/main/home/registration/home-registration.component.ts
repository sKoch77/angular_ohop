import { AsyncPipe, NgClass } from '@angular/common';
import { Component, DestroyRef, OnInit, ChangeDetectionStrategy, input, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { distinctUntilChanged, EMPTY, filter, interval, map, Observable, of, startWith, switchMap, tap } from 'rxjs';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { RacesFacade } from '../../../../../core/facades/races.facade';
import { RaceRegistration } from '../../../../../models/race-registrations/race-registrations.model';
import { Race } from '../../../../../models/races/races.model';
import {
  RaceRegistrationCompleteness,
  RaceRegistrationCompletenessChecker,
} from '../../../../../utils/race-registration.completeness.checker';

@Component({
  selector: 'app-home-registration',
  templateUrl: './home-registration.component.html',
  styleUrls: ['./home-registration.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [AsyncPipe, NgClass, RouterLink, TranslatePipe],
})
export class HomeRegistrationComponent implements OnInit {
  private authFacade = inject(AuthFacade);
  private racesFacade = inject(RacesFacade);
  private translateService = inject(TranslateService);
  private destroyRef = inject(DestroyRef);

  readonly race = input.required<Race>();
  counter: Observable<number> = EMPTY;
  userId!: string;
  raceRegistration!: RaceRegistration | undefined;
  targetDate: Date = new Date();
  registrationStatus!: RaceRegistrationCompleteness;
  registrationInfoText: string = '';

  ngOnInit(): void {
    const race = this.race();
    if (race?.day) {
      const date = race.day.split('.');
      if (date.length > 1) {
        this.targetDate = new Date(race.year, parseInt(date[1], 10) - 1, parseInt(date[0], 10), 11, 0, 0);
        // emit the remaining time immediately and then every second, never below zero
        this.counter = interval(1000).pipe(
          startWith(0),
          map(() => Math.max(this.targetDate.getTime() - Date.now(), 0)),
          takeUntilDestroyed(this.destroyRef)
        );
      }
    }

    this.authFacade.user$
      .pipe(
        distinctUntilChanged(),
        tap(user => {
          this.userId = user?.id || '';
          if (this.userId) {
            this.racesFacade.loadRaceRegistration(this.userId);
          }
        }),
        switchMap(user =>
          user?.id
            ? this.racesFacade.raceRegistration$(user.id).pipe(
                distinctUntilChanged(),
                filter(raceRegistration => !!raceRegistration)
              )
            : of(undefined)
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(raceRegistration => {
        this.raceRegistration = raceRegistration;
        if (raceRegistration) {
          this.registrationStatus = RaceRegistrationCompletenessChecker.compute(raceRegistration);
        }
        this.registrationInfoText = this.getRegistrationInfoText();
      });
  }

  getTimeLeft(timeDifference: number, position: string): string {
    switch (position) {
      case 'days':
        return Math.floor(timeDifference / (1000 * 60 * 60 * 24))
          .toString()
          .padStart(2, '0');
      case 'hours':
        return Math.floor((timeDifference / (1000 * 60 * 60)) % 24)
          .toString()
          .padStart(2, '0');
      case 'minutes':
        return Math.floor((timeDifference / (1000 * 60)) % 60)
          .toString()
          .padStart(2, '0');
      case 'seconds':
        return Math.floor((timeDifference / 1000) % 60)
          .toString()
          .padStart(2, '0');
      default:
        return '';
    }
  }

  getRegistrationInfoText(): string {
    if (!this.raceRegistration) {
      return '';
    }
    if (this.raceRegistration.status === 'NEW') {
      return this.translateService.instant('race.registration.info.new');
    }
    if (this.registrationStatus.memberListStatus === 1) {
      return this.translateService.instant('race.registration.info.incomplete');
    }
    return this.translateService.instant('race.registration.info.complete');
  }
}
