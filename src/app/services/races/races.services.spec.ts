import { HttpParams } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { RaceRegistration } from '../../models/race-registrations/race-registrations.model';
import { RaceObject } from '../../models/races/races.interface';
import { ResultData } from '../../models/results/results.interface';
import { Result } from '../../models/results/results.model';
import { ApiService } from '../api.service';
import { RacesService } from './races.services';

describe('RacesService', () => {
  const race: RaceObject = { id: 'race-1', year: 2026, status: 'NEW', distance: 10 };
  const result: Result = { id: 'time-1', teamId: 'team-1', teamName: 'Team 1', time: '00:58:12', raceId: 'race-1' };
  const registration: RaceRegistration = {
    id: 'registration-1',
    teamName: 'Drachen',
    teamLeader: 'Max Mustermann',
    contact: 'max@example.com',
    status: 'NEW',
    members: [{ firstName: 'Erika', lastName: 'Musterfrau', gender: 'female', age: '30' }],
  };

  let service: RacesService;
  let apiService: jasmine.SpyObj<ApiService>;

  beforeEach(() => {
    apiService = jasmine.createSpyObj<ApiService>('ApiService', ['get', 'post', 'patch', 'delete']);

    TestBed.configureTestingModule({
      providers: [{ provide: ApiService, useValue: apiService }],
    });

    service = TestBed.inject(RacesService);
  });

  function resultData(rank: number): ResultData {
    return {
      id: `time-${rank}`,
      teamId: `team-${rank}`,
      teamName: `Team ${rank}`,
      time: '01:00:00',
      rank,
      raceId: 'race-1',
    };
  }

  describe('races', () => {
    it('should load all races and map their statistics', async () => {
      const statistics: RaceObject['statistics'] = {
        teamsWithTheLongestJourney: { 'Team 1': '120' },
        teamsWithTheMostWoman: {},
        teamsWithTheHighestAverageAge: {},
      };
      apiService.get.and.returnValue(of({ data: [race, { ...race, id: 'race-2', statistics }] }));

      const races = await firstValueFrom(service.getRaceList());

      expect(apiService.get).toHaveBeenCalledOnceWith('/races');
      expect(races.map(r => r.id)).toEqual(['race-1', 'race-2']);
      expect(races[1].teamsWithTheLongestJourney).toEqual([{ teamName: 'Team 1', distance: 120 }]);
    });

    it('should load the results of a race sorted by rank', async () => {
      apiService.get.and.returnValue(of({ data: { ...race, result: [resultData(2), resultData(1)] } }));

      const results = await firstValueFrom(service.getRace('race-1'));

      expect(apiService.get).toHaveBeenCalledOnceWith('/races/race-1');
      expect(results.map(r => r.rank)).toEqual([1, 2]);
    });

    it('should create a race and return the created race', async () => {
      apiService.post.and.returnValue(of({ data: race }));

      expect(await firstValueFrom(service.createRace(race))).toEqual(race);
      expect(apiService.post).toHaveBeenCalledOnceWith('/races', race);
    });

    it('should update a race via its id and return the updated race', async () => {
      const updated: RaceObject = { ...race, status: 'READY_TO_START' };
      apiService.patch.and.returnValue(of({ data: updated }));

      expect(await firstValueFrom(service.updateRace(updated))).toEqual(updated);
      expect(apiService.patch).toHaveBeenCalledOnceWith('/races/race-1', updated);
    });

    it('should delete a race by id', async () => {
      apiService.delete.and.returnValue(of('race-1'));

      expect(await firstValueFrom(service.deleteRace('race-1'))).toBe('race-1');
      expect(apiService.delete).toHaveBeenCalledOnceWith('/races/race-1');
    });
  });

  describe('results', () => {
    it('should add a result', async () => {
      apiService.post.and.returnValue(of(result));

      expect(await firstValueFrom(service.addResult(result))).toEqual(result);
      expect(apiService.post).toHaveBeenCalledOnceWith('/times', result);
    });

    it('should update a result via its id', async () => {
      apiService.patch.and.returnValue(of(result));

      expect(await firstValueFrom(service.updateResult(result))).toEqual(result);
      expect(apiService.patch).toHaveBeenCalledOnceWith('/times/time-1', result);
    });

    it('should reject updating a result without id', () => {
      expect(() => service.updateResult({ ...result, id: undefined })).toThrowError(
        'Result id is required for update operation'
      );
      expect(apiService.patch).not.toHaveBeenCalled();
    });

    it('should delete a result by id', async () => {
      apiService.delete.and.returnValue(of('time-1'));

      expect(await firstValueFrom(service.deleteResult('time-1'))).toBe('time-1');
      expect(apiService.delete).toHaveBeenCalledOnceWith('/times/time-1');
    });
  });

  describe('registrations', () => {
    it('should register a team', async () => {
      apiService.post.and.returnValue(of(registration));

      expect(await firstValueFrom(service.registerTeam(registration))).toEqual(registration);
      expect(apiService.post).toHaveBeenCalledOnceWith('/registrations', registration);
    });

    it('should update a registration via its id and return the updated registration', async () => {
      const updated: RaceRegistration = { ...registration, status: 'APPROVED' };
      apiService.patch.and.returnValue(of({ data: updated }));

      expect(await firstValueFrom(service.updateRaceRegistration(updated))).toEqual(updated);
      expect(apiService.patch).toHaveBeenCalledOnceWith('/registrations/registration-1', updated);
    });

    it('should reject updating a registration without id', () => {
      expect(() => service.updateRaceRegistration({ ...registration, id: undefined })).toThrowError(
        'Race Registration id is required for update operation'
      );
      expect(apiService.patch).not.toHaveBeenCalled();
    });

    it('should delete a registration by id', async () => {
      apiService.delete.and.returnValue(of(registration));

      expect(await firstValueFrom(service.deleteRaceRegistration('registration-1'))).toEqual(registration);
      expect(apiService.delete).toHaveBeenCalledOnceWith('/registrations/registration-1');
    });

    it('should reject deleting a registration without id', () => {
      expect(() => service.deleteRaceRegistration('')).toThrowError(
        'Race Registration id is required for delete operation'
      );
      expect(apiService.delete).not.toHaveBeenCalled();
    });

    it('should load all registrations and clean up unknown member data', async () => {
      const unknownMember = { firstName: 'unknown', lastName: 'null', gender: 'unknown', age: 'null' };
      apiService.get.and.returnValue(of({ data: [{ ...registration, members: [unknownMember] }] }));

      const registrations = await firstValueFrom(service.loadRaceRegistrations());

      expect(apiService.get).toHaveBeenCalledOnceWith('/registrations');
      expect(registrations[0].members).toEqual([{ firstName: '', lastName: '', gender: '', age: '' }]);
    });

    it('should load the registrations of a user', async () => {
      apiService.get.and.returnValue(of({ data: [registration] }));

      expect(await firstValueFrom(service.loadRaceRegistrationByUser('user-1'))).toEqual([registration]);

      const [path, options] = apiService.get.calls.mostRecent().args;
      expect(path).toBe('/registrations');
      expect(options?.params).toEqual(jasmine.any(HttpParams));
      expect(options?.params?.get('user-id')).toBe('user-1');
    });

    it('should reject loading the registrations without user id', () => {
      expect(() => service.loadRaceRegistrationByUser('')).toThrowError(
        'User id is required to load race registrations for a specific user'
      );
      expect(apiService.get).not.toHaveBeenCalled();
    });
  });
});
