import { teamAdapter, TeamState } from './team.reducer';
import { createSelector } from '@ngrx/store';

const getTeamState = (state: { teams: TeamState }) => {
  return state.teams;
};

export const { selectAll: getAllTeams, selectEntities } = teamAdapter.getSelectors(getTeamState);

export const getTeamById = (id: string) => createSelector(selectEntities, entities => entities[id]);

export const getTeamByName = (name: string) =>
  createSelector(getAllTeams, teams => {
    return teams.find(team => team.name === name);
  });

export const getNotRegisteredTeams = createSelector(getAllTeams, teams =>
  teams.filter(team => team.registered === 'false')
);

export const getRegisteredTeams = createSelector(getAllTeams, teams =>
  teams.filter(team => team.registered === 'true')
);

export const getContactList = createSelector(getAllTeams, teams =>
  teams.filter(team => team.contact !== undefined && team.contact !== null && team.contact !== '')
);
