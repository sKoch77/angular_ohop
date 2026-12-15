import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Result } from '../../models/results/results.model';
import { ResultData } from '../../models/results/results.interface';
import { RaceRegistration } from '../../models/race-registrations/race-registrations.model';
import { RaceRegistrationsMapper } from '../../models/race-registrations/race-registrations.mapper';
import {
  RaceRegistrationData,
  RaceRegistrationsData,
} from '../../models/race-registrations/race-registrations.interface';
import { ApiService } from '../api.service';
import { HttpParams } from '@angular/common/http';
import { Race } from '../../models/races/races.model';
import { RaceData, RaceObject, RacesData } from '../../models/races/races.interface';
import { RacesMapper } from '../../models/races/races.mapper';

/**
 * The Races Service handles the interaction with the REST API concerning existing races.
 */
@Injectable({ providedIn: 'root' })
export class RacesService {
  private apiService = inject(ApiService);

  /**
   * Get a list of races stored in the ohop micro service.
   * returns an observable of race data.
   */
  getRaceList(): Observable<Race[]> {
    return this.apiService.get<RacesData>('/races').pipe(map(races => RacesMapper.mapCollection(races)));
  }

  /**
   * returns details of a specific race.
   */
  getRace(id: string): Observable<ResultData[]> {
    return this.apiService.get<RaceData>('/races/'.concat(id)).pipe(map(race => RacesMapper.fromResultsData(race)));
  }

  createRace(race: RaceObject): Observable<Race> {
    return this.apiService.post<RaceData>('/races', race).pipe(map(race => RacesMapper.fromRaceData(race)));
  }

  updateRace(race: RaceObject): Observable<Race> {
    return this.apiService
      .patch<RaceData>('/races/'.concat(race.id), race)
      .pipe(map(race => RacesMapper.fromRaceData(race)));
  }

  deleteRace(id: string): Observable<string> {
    return this.apiService.delete<string>('/races/'.concat(id));
  }

  addResult(result: Result): Observable<Result> {
    return this.apiService.post<Result>('/times', result);
  }

  updateResult(result: Result): Observable<Result> {
    if (!result.id) {
      throw new Error('Result id is required for update operation');
    }
    return this.apiService.patch<Result>('/times/'.concat(result.id), result);
  }

  deleteResult(id: string): Observable<string> {
    return this.apiService.delete<string>('/times/'.concat(id));
  }

  registerTeam(registration: RaceRegistration): Observable<RaceRegistration> {
    return this.apiService.post<RaceRegistration>('/registrations', registration);
  }

  updateRaceRegistration(registration: RaceRegistration): Observable<RaceRegistration> {
    if (!registration.id) {
      throw new Error('Race Registration id is required for update operation');
    }
    return this.apiService
      .patch<RaceRegistrationData>('/registrations/'.concat(registration.id), registration)
      .pipe(map(registration => RaceRegistrationsMapper.fromRaceRegistrationData(registration)));
  }

  deleteRaceRegistration(id: string): Observable<RaceRegistration> {
    if (!id) {
      throw new Error('Race Registration id is required for delete operation');
    }
    return this.apiService.delete<RaceRegistration>('/registrations/'.concat(id));
  }

  loadRaceRegistrations(): Observable<RaceRegistration[]> {
    return this.apiService
      .get<RaceRegistrationsData>('/registrations')
      .pipe(map(registrations => RaceRegistrationsMapper.mapCollection(registrations)));
  }

  loadRaceRegistrationByUser(userId: string): Observable<RaceRegistration[]> {
    if (!userId) {
      throw new Error('User id is required to load race registrations for a specific user');
    }

    return this.apiService
      .get<RaceRegistrationsData>('/registrations', { params: new HttpParams().set('user-id', userId) })
      .pipe(map(registration => RaceRegistrationsMapper.mapCollection(registration)));
  }
}
