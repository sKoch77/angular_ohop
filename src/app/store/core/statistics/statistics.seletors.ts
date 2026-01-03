import { createSelector } from '@ngrx/store';
import { raceStatisticsAdapter, StatisticsState, teamStatisticsAdapter } from './statistics.reducer';
import { RaceStatistics } from '../../../models/statistics/races/race-statistics.model';
import { TeamStatistics } from '../../../models/statistics/teams/team-statistics.model';

const getRaceStatisticsState = (state: { statistics: StatisticsState }) => {
  return state.statistics.race;
};

const getTeamsStatisticsState = (state: { statistics: StatisticsState }) => {
  return state.statistics.team;
};

export const { selectAll: getAllRacesStatistics } = raceStatisticsAdapter.getSelectors(getRaceStatisticsState);
export const { selectAll: getAllTeamsStatistics } = teamStatisticsAdapter.getSelectors(getTeamsStatisticsState);

export const getRaceStatisticsByRaceId = (id: string) =>
  createSelector(getAllRacesStatistics, (allResults: RaceStatistics[]) => {
    return allResults.filter(result => result.raceId === id);
  });

export const getTeamStatisticsByTeamId = (id: string) =>
  createSelector(getAllTeamsStatistics, (allResults: TeamStatistics[]) => {
    return allResults.filter(result => result.teamId === id);
  });
