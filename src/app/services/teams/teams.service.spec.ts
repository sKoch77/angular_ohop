import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { Team } from '../../models/teams/teams.model';
import { ApiService } from '../api.service';
import { TeamsService } from './teams.service';

describe('TeamsService', () => {
  const team: Team = {
    id: 'team-1',
    name: 'Drachen',
    club: 'Kanuverein',
    registered: '2026-05-01',
    arrivalDistance: 120,
  };

  let service: TeamsService;
  let apiService: jasmine.SpyObj<ApiService>;

  beforeEach(() => {
    apiService = jasmine.createSpyObj<ApiService>('ApiService', ['get', 'post', 'patch', 'delete']);

    TestBed.configureTestingModule({
      providers: [{ provide: ApiService, useValue: apiService }],
    });

    service = TestBed.inject(TeamsService);
  });

  it('should load all teams', async () => {
    const second: Team = { id: 'team-2', name: 'Wellenbrecher', club: 'Ruderverein', registered: '2026-05-02' };
    apiService.get.and.returnValue(of({ data: [team, second] }));

    expect(await firstValueFrom(service.getTeamsList())).toEqual([team, second]);
    expect(apiService.get).toHaveBeenCalledOnceWith('/teams');
  });

  it('should create a team and return the created team', async () => {
    apiService.post.and.returnValue(of({ data: team }));

    expect(await firstValueFrom(service.createTeam(team))).toEqual(team);
    expect(apiService.post).toHaveBeenCalledOnceWith('/teams', team);
  });

  it('should update a team via its id and return the updated team', async () => {
    const updated: Team = { ...team, name: 'Drachen II' };
    apiService.patch.and.returnValue(of({ data: updated }));

    expect(await firstValueFrom(service.updateTeam(updated))).toEqual(updated);
    expect(apiService.patch).toHaveBeenCalledOnceWith('/teams/team-1', updated);
  });

  it('should delete a team by id', async () => {
    apiService.delete.and.returnValue(of('team-1'));

    expect(await firstValueFrom(service.deleteTeam('team-1'))).toBe('team-1');
    expect(apiService.delete).toHaveBeenCalledOnceWith('/teams/team-1');
  });
});
