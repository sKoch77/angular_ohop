import { createReducer, on } from '@ngrx/store';
import { Team } from '../../../models/teams/teams.model';
import {
  createTeamSuccessful,
  deleteTeamSuccessful,
  loadTeamsFail,
  loadTeamsSuccessful,
  updateTeamSuccessful,
} from './team.actions';
import { createEntityAdapter, EntityState } from '@ngrx/entity';

export const teamAdapter = createEntityAdapter<Team>({
  selectId: team => team.id,
});

export type TeamState = EntityState<Team>;

export const initialState: TeamState = teamAdapter.getInitialState({});

export const teamReducer = createReducer(
  initialState,
  on(
    loadTeamsFail,
    (state): TeamState => ({
      ...state,
    })
  ),
  on(loadTeamsSuccessful, (state, action): TeamState => {
    const data = action.payload.teams as Team[];
    return teamAdapter.setAll(data, state);
  }),
  on(createTeamSuccessful, (state, action): TeamState => {
    const teamData = action.payload.team;
    return teamAdapter.setOne(teamData, state);
  }),
  on(updateTeamSuccessful, (state, action): TeamState => {
    const teamData = action.payload.team;
    return teamAdapter.upsertOne(teamData, state);
  }),
  on(deleteTeamSuccessful, (state, action): TeamState => {
    const id = action.payload.id;
    return teamAdapter.removeOne(id, state);
  })
);
