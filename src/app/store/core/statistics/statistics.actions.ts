import { createAction } from '@ngrx/store';
import { payload } from '../../../utils/ngrx-creators';
import { HttpError } from '../../../models/http-error/http-error.model';
import { RaceStatistics } from '../../../models/statistics/races/race-statistics.model';
import { TeamStatistics } from '../../../models/statistics/teams/team-statistics.model';

export const loadStatistics = createAction('[DB Event Action] Get All Statistics');

export const loadRaceStatistics = createAction('[DB Event Action] Get List of Race Statistics');

export const loadRaceStatisticsSuccessful = createAction(
  '[DB Event Action] Get List of Race Statistics Successful',
  payload<{ results: RaceStatistics[] }>()
);

export const loadRaceStatisticsFail = createAction(
  '[DB Event Action] Get List of Race Statistics Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);

export const loadTeamStatistics = createAction('[DB Event Action] Get List of Team Statistics');

export const loadTeamStatisticsSuccessful = createAction(
  '[DB Event Action] Get List of Team Statistics Successful',
  payload<{ results: TeamStatistics[] }>()
);

export const loadTeamStatisticsFail = createAction(
  '[DB Event Action] Get List of Team Statistics Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);
