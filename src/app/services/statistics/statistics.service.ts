import { Injectable, inject } from '@angular/core';
import { RaceStatisticsData } from '../../models/statistics/races/race-statistics.interface';
import { RaceStatistics } from '../../models/statistics/races/race-statistics.model';
import { map, Observable } from 'rxjs';
import { RaceStatisticsMapper } from '../../models/statistics/races/race-statistics.mapper';
import { TeamStatistics } from '../../models/statistics/teams/team-statistics.model';
import { TeamStatisticsData } from '../../models/statistics/teams/team-statistics.interface';
import { TeamStatisticsMapper } from '../../models/statistics/teams/team-statistics.mapper';
import { ApiService } from '../api.service';

/**
 * The Statistics Service handles the interaction with the REST API concerning existing race and team statistics.
 */
@Injectable({ providedIn: 'root' })
export class StatisticsService {
  private apiService = inject(ApiService);

  /**
   * Get a list of race statistics stored in the ohop micro service.
   * returns an observable of a race statistics array.
   */
  getRaceStatistics(): Observable<RaceStatistics[]> {
    return this.apiService
      .get<RaceStatisticsData>('/race-statistics')
      .pipe(map(raceStatistics => RaceStatisticsMapper.mapCollection(raceStatistics)));
  }

  /**
   * Get a list of team statistics stored in the ohop micro service.
   * returns an observable of a team statistics array.
   */
  getTeamStatistics(): Observable<TeamStatistics[]> {
    return this.apiService
      .get<TeamStatisticsData>('/statistics')
      .pipe(map(teamStatistics => TeamStatisticsMapper.mapCollection(teamStatistics)));
  }
}
