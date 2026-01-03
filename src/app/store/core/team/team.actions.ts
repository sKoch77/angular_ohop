import { createAction } from '@ngrx/store';
import { payload } from '../../../utils/ngrx-creators';
import { Team } from '../../../models/teams/teams.model';
import { HttpError } from '../../../models/http-error/http-error.model';

export const loadTeams = createAction('[DB Event Action] Get List of Teams');

export const loadTeamsSuccessful = createAction(
  '[DB Event Action] Get List of Teams Successful',
  payload<{ teams: Team[] }>()
);

export const loadTeamsFail = createAction(
  '[DB Event Action] Get List of Teams Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);

export const createTeam = createAction('[DB Event Action] Create Team', payload<{ team: Team }>());

export const createTeamSuccessful = createAction('[DB Event Action] Create Team Successful', payload<{ team: Team }>());

export const createTeamFail = createAction('[DB Event Action] Create Team Fail', (props: { error: HttpError }) => ({
  payload: { error: props.error },
}));

export const updateTeam = createAction('[DB Event Action] Update Team', payload<{ team: Team }>());

export const updateTeamSuccessful = createAction('[DB Event Action] Update Team Successful', payload<{ team: Team }>());

export const updateTeamFail = createAction('[DB Event Action] Update Team Fail', (props: { error: HttpError }) => ({
  payload: { error: props.error },
}));

export const deleteTeam = createAction('[DB Event Action] Delete Team', payload<{ id: string }>());

export const deleteTeamSuccessful = createAction('[DB Event Action] Delete Team Successful', payload<{ id: string }>());

export const deleteTeamFail = createAction('[DB Event Action] Delete Team Fail', (props: { error: HttpError }) => ({
  payload: { error: props.error },
}));
