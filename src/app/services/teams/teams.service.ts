import { Injectable, inject } from '@angular/core';
import { Team } from '../../models/teams/teams.model';
import { map, Observable } from 'rxjs';
import { TeamsMapper } from '../../models/teams/teams.mapper';
import { TeamData, TeamsData } from '../../models/teams/teams.interface';
import { ApiService } from '../api.service';

/**
 * The Team Service is responsible for handling the team process.
 */
@Injectable({ providedIn: 'root' })
export class TeamsService {
  private apiService = inject(ApiService);

  /**
   * Get a list of teams stored in the ohop micro service.
   * returns an observable of team data.
   */
  getTeamsList(): Observable<Team[]> {
    return this.apiService.get<TeamsData>('/teams').pipe(map(teams => TeamsMapper.mapCollection(teams)));
  }

  /**
   * Creation of a teams which is stored in the ohop micro service.
   * returns an observable of created team data.
   */
  createTeam(team: Team): Observable<Team> {
    return this.apiService.post<TeamData>('/teams', team).pipe(map(teamData => TeamsMapper.fromTeamData(teamData)));
  }

  /**
   * Update data of a team which is stored in the ohop micro service.
   * returns an observable of updated team data.
   */
  updateTeam(team: Team): Observable<Team> {
    return this.apiService
      .patch<TeamData>('/teams/'.concat(team.id), team)
      .pipe(map(teamData => TeamsMapper.fromTeamData(teamData)));
  }

  /**
   * Delete team by given id stored in the ohop micro service.
   * returns an observable of deleted team id.
   */
  deleteTeam(id: string): Observable<string> {
    return this.apiService.delete<string>('/teams/'.concat(id));
  }
}
