import { CommonModule } from '@angular/common';
import { Component, DestroyRef, Input, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { distinctUntilChanged, filter, Observable, switchMap, tap } from 'rxjs';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { ConfigurationsFacade } from '../../../../../core/facades/configurations.facade';
import { RacesFacade } from '../../../../../core/facades/races.facade';
import { RaceRegistration } from '../../../../../models/race-registrations/race-registrations.model';
import { Race } from '../../../../../models/races/races.model';
import {
  RaceRegistrationCompleteness,
  RaceRegistrationCompletenessChecker,
} from '../../../../../utils/race-registration.completeness.checker';

@Component({
  selector: 'app-home-registration',
  standalone: true,
  templateUrl: './home-registration.component.html',
  styleUrls: ['./home-registration.component.scss'],
  imports: [CommonModule, RouterLink, TranslateModule],
})
export class HomeRegistrationComponent implements OnInit {
  @Input() race!: Race;
  counter!: Observable<number>;
  userId!: string;
  raceRegistration!: RaceRegistration | undefined;
  targetDate: Date = new Date();
  registrationStatus!: RaceRegistrationCompleteness;
  registrationInfoText: string = '';

  constructor(
    private authFacade: AuthFacade,
    private configurationsFacade: ConfigurationsFacade,
    private racesFacade: RacesFacade,
    private translateService: TranslateService,
    private destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    if (this.race?.day) {
      const date = this.race.day.split('.');
      if (date.length > 1) {
        this.targetDate.setDate(parseInt(date[0], 10));
        this.targetDate.setMonth(parseInt(date[1], 10));
        this.targetDate.setHours(11, 0, 0);
      }
    }

    this.counter = new Observable<number>(observer => {
      const targetDate = new Date('2026-10-10T11:00:00');

      const calculateDifference = () => {
        const currentDate = new Date();
        const timeDifference = targetDate.getTime() - currentDate.getTime();
        observer.next(timeDifference);
      };

      // Emit initial difference immediately
      calculateDifference();

      // Then emit updated difference every second
      setInterval(calculateDifference, 1000);
    });
    this.authFacade.user$
      .pipe(
        distinctUntilChanged(),
        tap(user => {
          this.userId = user?.id || '';
          if (this.userId) {
            this.racesFacade.loadRaceRegistration(this.userId);
          }
        }),
        filter(
          (user): user is NonNullable<typeof user> & { id: string } => user !== undefined && user.id !== undefined
        ),
        switchMap(user => this.racesFacade.raceRegistration$(user.id).pipe(distinctUntilChanged())),
        filter(raceRegistration => !!raceRegistration),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(raceRegistration => {
        this.raceRegistration = raceRegistration;
        this.registrationStatus = RaceRegistrationCompletenessChecker.compute(raceRegistration!);
        this.registrationInfoText = this.getRegistrationInfoText();
      });
  }

  getTimeLeft(timeDifference: number, position: string): string {
    switch (position) {
      case 'days':
        return Math.floor(timeDifference / (1000 * 60 * 60 * 24))
          .toString()
          .padStart(1, '0');
      case 'hours':
        return Math.floor((timeDifference / (1000 * 60 * 60)) % 24)
          .toString()
          .padStart(1, '0');
      case 'minutes':
        return Math.floor((timeDifference / (1000 * 60)) % 60)
          .toString()
          .padStart(1, '0');
      case 'seconds':
        return Math.floor((timeDifference / 1000) % 60)
          .toString()
          .padStart(1, '0');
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

  getDownloadUrl(): string {
    let downloadURL = '';
    this.configurationsFacade.baseURL$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(baseURL => {
      downloadURL = baseURL ? baseURL.concat('/files/ausschreibung.pdf') : '';
    });
    return downloadURL;
  }
}
