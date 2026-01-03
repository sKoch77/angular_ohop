import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { RaceRegistration } from '../../../../../models/race-registrations/race-registrations.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RaceRegistrationInfoComponent } from '../../race-info/organizational/registration/info/race-registration-info.component';
import { ConfigurationsFacade } from '../../../../../core/facades/configurations.facade';
import { RacesFacade } from '../../../../../core/facades/races.facade';
import { Race } from '../../../../../models/races/races.model';

@Component({
  selector: 'app-home-registration',
  standalone: true,
  templateUrl: './home-registration.component.html',
  styleUrls: ['./home-registration.component.scss'],
  imports: [CommonModule, TranslateModule, RouterLink, RaceRegistrationInfoComponent],
})
export class HomeRegistrationComponent implements OnInit {
  counter!: Observable<number>;
  userId!: string;
  raceRegistration$!: Observable<RaceRegistration | undefined>;
  race!: Race;
  targetDate: Date = new Date();

  constructor(
    private authFacade: AuthFacade,
    private configurationsFacade: ConfigurationsFacade,
    private racesFacade: RacesFacade,
    private destroyRef: DestroyRef
  ) {
    this.racesFacade.loadRaces();
  }

  ngOnInit(): void {
    this.racesFacade.currentRace$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(race => {
      if (race?.day) {
        this.race = race;
        const date = race.day.split('.');
        if (date.length > 1) {
          this.targetDate.setDate(parseInt(date[0], 10));
          this.targetDate.setMonth(parseInt(date[1], 10));
          this.targetDate.setHours(11, 0, 0);
        }
      }
    });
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
    this.authFacade.user$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(user => {
      this.userId = user?.id || '';
      if (this.userId) {
        this.racesFacade.loadRaceRegistration(this.userId);
        this.raceRegistration$ = this.racesFacade.raceRegistration$(this.userId);
      }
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

  getDownloadUrl(): string {
    let downloadURL = '';
    this.configurationsFacade.baseURL$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(baseURL => {
      downloadURL = baseURL ? baseURL.concat('/files/ausschreibung.pdf') : '';
    });
    return downloadURL;
  }
}
