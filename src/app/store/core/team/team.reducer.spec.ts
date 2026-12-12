import { Team } from '../../../models/teams/teams.model';
import { deleteTeamSuccessful, loadTeamsSuccessful, updateTeamSuccessful } from './team.actions';
import { initialState, teamReducer } from './team.reducer';
import { getContactList, getNotRegisteredTeams, getRegisteredTeams, getTeamByName } from './team.selectors';

describe('teamReducer and selectors', () => {
  it('should update teams and select by registration, contact and name', () => {
    const first: Team = { id: '1', name: 'First', club: '', registered: 'false' };
    const second: Team = { id: '2', name: 'Second', club: '', registered: 'true', contact: 'a@example.test' };
    let state = teamReducer(initialState, loadTeamsSuccessful({ teams: [first, second] }));
    state = teamReducer(state, updateTeamSuccessful({ team: { ...first, name: 'Updated' } }));
    expect(getNotRegisteredTeams({ teams: state }).map(team => team.name)).toEqual(['Updated']);
    expect(getRegisteredTeams({ teams: state })).toEqual([second]);
    expect(getContactList({ teams: state })).toEqual([second]);
    expect(getTeamByName('Updated')({ teams: state })?.id).toBe('1');
    state = teamReducer(state, deleteTeamSuccessful({ id: '2' }));
    expect(getContactList({ teams: state })).toEqual([]);
  });
});
