import { ResultData } from '../results/results.interface';
import { RaceObject } from './races.interface';
import { RacesMapper } from './races.mapper';

describe('RacesMapper', () => {
  const race: RaceObject = {
    id: 'race-1',
    year: 2026,
    status: 'FINISHED',
    distance: 10,
    location: 'Saalburg',
  };

  const statistics: RaceObject['statistics'] = {
    teamsWithTheLongestJourney: { 'Team A': '120', 'Team B': '450' },
    teamsWithTheMostWoman: { 'Team A': '7', 'Team B': '3' },
    teamsWithTheHighestAverageAge: { 'Team A': '38.26', 'Team B': '41.04' },
  };

  function result(rank: number): ResultData {
    return {
      id: `result-${rank}`,
      teamId: `team-${rank}`,
      teamName: `Team ${rank}`,
      time: '01:00:00',
      rank,
      raceId: race.id,
    };
  }

  describe('fromRaceData', () => {
    it('should return the race unchanged when it has no statistics', () => {
      expect(RacesMapper.fromRaceData({ data: race })).toEqual(race);
    });

    it('should map the statistics when they are present', () => {
      const mapped = RacesMapper.fromRaceData({ data: { ...race, statistics } });

      expect(mapped.teamsWithTheLongestJourney).toEqual([
        { teamName: 'Team B', distance: 450 },
        { teamName: 'Team A', distance: 120 },
      ]);
    });
  });

  describe('mapRaceData', () => {
    it('should convert the statistics into lists sorted in descending order', () => {
      expect(RacesMapper.mapRaceData({ ...race, statistics })).toEqual({
        ...race,
        teamsWithTheLongestJourney: [
          { teamName: 'Team B', distance: 450 },
          { teamName: 'Team A', distance: 120 },
        ],
        teamsWithTheMostWoman: [
          { teamName: 'Team A', womanCount: 7 },
          { teamName: 'Team B', womanCount: 3 },
        ],
        teamsWithTheHighestAverageAge: [
          { teamName: 'Team B', averageAge: 41 },
          { teamName: 'Team A', averageAge: 38.3 },
        ],
      });
    });

    it('should not include the raw statistics in the domain model', () => {
      expect(RacesMapper.mapRaceData({ ...race, statistics })).not.toEqual(jasmine.objectContaining({ statistics }));
    });

    it('should map missing statistics entries to empty lists', () => {
      const mapped = RacesMapper.mapRaceData(race);

      expect(mapped.teamsWithTheLongestJourney).toEqual([]);
      expect(mapped.teamsWithTheMostWoman).toEqual([]);
      expect(mapped.teamsWithTheHighestAverageAge).toEqual([]);
    });
  });

  describe('mapCollection', () => {
    it('should map every race of the response', () => {
      const mapped = RacesMapper.mapCollection({ data: [race, { ...race, id: 'race-2', statistics }] });

      expect(mapped.map(r => r.id)).toEqual(['race-1', 'race-2']);
      expect(mapped[0]).toEqual(race);
      expect(mapped[1].teamsWithTheMostWoman?.length).toBe(2);
    });

    it('should map an empty response to an empty list', () => {
      expect(RacesMapper.mapCollection({ data: [] })).toEqual([]);
    });
  });

  describe('fromResultsData', () => {
    it('should return the results sorted by rank', () => {
      const results = RacesMapper.fromResultsData({ data: { ...race, result: [result(3), result(1), result(2)] } });

      expect(results.map(r => r.rank)).toEqual([1, 2, 3]);
    });

    it('should return an empty list when the race has no results', () => {
      expect(RacesMapper.fromResultsData({ data: race })).toEqual([]);
    });
  });
});
