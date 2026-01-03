import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Competition } from '../../models/results/competitions.model';
import { HttpParams } from '@angular/common/http';
import { CompetitionData, CompetitionObject, CompetitionsData } from '../../models/results/competitions.interface';
import { CompetitionsMapper } from '../../models/results/competitions.mapper';
import { Result } from '../../models/results/results.model';
import { ResultData } from '../../models/results/results.interface';
import { Registration } from '../../models/registrations/registrations.model';
import { RegistrationsMapper } from '../../models/registrations/registrations.mapper';
import { RegistrationData, RegistrationsData } from '../../models/registrations/registrations.interface';
import { ApiService } from '../api.service';

/**
 * The Result Service handles the interaction with the REST API concerning existing results.
 */
@Injectable({ providedIn: 'root' })
export class ResultsService {
  constructor(private apiService: ApiService) {}

  /**
   * Get a list of competions stored in the ohop micro service.
   * returns an observable of competion data.
   */
  getCompetitionList(): Observable<Competition[]> {
    return this.apiService
      .get<CompetitionsData>('/races')
      .pipe(map(competitions => CompetitionsMapper.mapCollection(competitions)));
  }

  /**
   * returns details of a specific competition.
   */
  getCompetition(id: string): Observable<ResultData[]> {
    return this.apiService
      .get<CompetitionData>(`/races/${id}`)
      .pipe(map(competition => CompetitionsMapper.fromResultsData(competition)));
  }

  createCompetition(competition: CompetitionObject): Observable<Competition> {
    return this.apiService
      .post<CompetitionData>('/races', competition)
      .pipe(map(competition => CompetitionsMapper.fromCompetitionData(competition)));
  }

  updateCompetition(competition: CompetitionObject): Observable<Competition> {
    return this.apiService
      .patch<CompetitionData>(`/races/${competition.id}`, competition)
      .pipe(map(competition => CompetitionsMapper.fromCompetitionData(competition)));
  }

  deleteCompetition(id: string): Observable<string> {
    return this.apiService.delete<string>(`/races/${id}`);
  }

  addResult(result: Result): Observable<Result> {
    return this.apiService.post<Result>('/times', result);
  }

  updateResult(result: Result): Observable<Result> {
    if (!result.id) {
      throw new Error('Result id is required for update operation');
    }

    return this.apiService.patch<Result>(`/times/${result.id}`, result);
  }

  deleteResult(id: string): Observable<string> {
    return this.apiService.delete<string>(`/times/${id}`);
  }

  registerTeam(registration: Registration): Observable<Registration> {
    return this.apiService.post<Registration>('/registrations', registration);
  }

  updateRegistration(registration: Registration): Observable<Registration> {
    if (!registration.id) {
      throw new Error('Registration id is required for update operation');
    }
    return this.apiService
      .patch<RegistrationData>(`/registrations/${registration.id}`, registration)
      .pipe(map(registration => RegistrationsMapper.fromRegistrationData(registration)));
  }

  deleteRegistration(id: string): Observable<Registration> {
    if (!id) {
      throw new Error('Registration id is required for delete operation');
    }
    return this.apiService.delete<Registration>(`/registrations/${id}`);
  }
  loadRegistrations(): Observable<Registration[]> {
    return this.apiService
      .get<RegistrationsData>('/registrations')
      .pipe(map(registrations => RegistrationsMapper.mapCollection(registrations)));
  }

  loadRegistrationByUser(userId: string): Observable<Registration[]> {
    return this.apiService
      .get<RegistrationsData>('/registrations', {
        params: userId ? new HttpParams().set('user', userId) : undefined,
      })
      .pipe(map(registration => RegistrationsMapper.mapCollection(registration)));
  }
}
