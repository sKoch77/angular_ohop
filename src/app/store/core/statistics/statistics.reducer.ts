import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createReducer, on } from '@ngrx/store';
import {
  loadRaceStatistics,
  loadRaceStatisticsSuccessful,
  loadRaceStatisticsFail,
  loadTeamStatistics,
  loadTeamStatisticsSuccessful,
  loadTeamStatisticsFail,
} from './statistics.actions';
import { setErrorOn, setLoadingOn, unsetLoadingAndErrorOn } from '../../../utils/ngrx-creators';
import { RaceStatistics } from '../../../models/statistics/races/race-statistics.model';
import { TeamStatistics } from '../../../models/statistics/teams/team-statistics.model';

export const raceStatisticsAdapter = createEntityAdapter<RaceStatistics>({
  selectId: result => result.id,
});

export type RaceStatisticsState = EntityState<RaceStatistics>;

export const teamStatisticsAdapter = createEntityAdapter<TeamStatistics>({
  selectId: result => result.teamId,
});

export type TeamStatisticsState = EntityState<TeamStatistics>;

const initialRaceStatisticsState: RaceStatisticsState = raceStatisticsAdapter.getInitialState({});
const initialTeamStatisticsState: TeamStatisticsState = teamStatisticsAdapter.getInitialState({});

export type StatisticsState = { race: RaceStatisticsState; team: TeamStatisticsState };

const initialStatisticsState: StatisticsState = {
  race: initialRaceStatisticsState,
  team: initialTeamStatisticsState,
};

export const statisticsReducer = createReducer(
  initialStatisticsState,
  setLoadingOn(loadRaceStatistics, loadTeamStatistics),
  unsetLoadingAndErrorOn(loadRaceStatisticsSuccessful, loadTeamStatisticsSuccessful),
  setErrorOn(loadRaceStatisticsFail, loadTeamStatisticsFail),
  on(loadRaceStatisticsSuccessful, (state, action): StatisticsState => {
    const data = action.payload.results;
    const updatedRaceState = raceStatisticsAdapter.upsertMany(data, state.race);
    return {
      ...state,
      race: updatedRaceState,
    };
  }),
  on(loadTeamStatisticsSuccessful, (state, action): StatisticsState => {
    const data = action.payload.results;
    const updatedTeamState = teamStatisticsAdapter.upsertMany(data, state.team);
    return {
      ...state,
      team: updatedTeamState,
    };
  })
);
