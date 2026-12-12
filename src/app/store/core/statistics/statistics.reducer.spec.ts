import { RaceStatistics } from '../../../models/statistics/races/race-statistics.model';
import { TeamStatistics } from '../../../models/statistics/teams/team-statistics.model';
import { loadRaceStatisticsSuccessful, loadTeamStatisticsSuccessful } from './statistics.actions';
import { statisticsReducer } from './statistics.reducer';
import { getRaceStatisticsByRaceId, getTeamStatisticsByTeamId } from './statistics.seletors';

describe('statisticsReducer and selectors', () => {
  it('should retain and select race and team statistics independently', () => {
    const race: RaceStatistics = {
      id: '1',
      raceId: 'r1',
      year: 2026,
      attendees: 2,
      speedDifferenceFirstSecond: 0,
      speedDifferenceFirstLast: 0,
      speedDifferenceFirstAverage: 0,
      averageSpeed: 0,
      speedFirst: 0,
      speedLast: 0,
      distance: 0,
    };
    const team: TeamStatistics = {
      teamId: 't1',
      participation: 1,
      drivenDistance: 0,
      averageRank: 1,
      bestRanking: { years: [], rank: '1' },
      places: [],
    };
    let state = statisticsReducer(undefined, loadRaceStatisticsSuccessful({ results: [race] }));
    state = statisticsReducer(state, loadTeamStatisticsSuccessful({ results: [team] }));
    expect(getRaceStatisticsByRaceId('r1')({ statistics: state })).toEqual([race]);
    expect(getTeamStatisticsByTeamId('t1')({ statistics: state })).toEqual([team]);
    expect(getRaceStatisticsByRaceId('missing')({ statistics: state })).toEqual([]);
  });
});
