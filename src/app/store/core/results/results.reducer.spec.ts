import { ResultData } from '../../../models/results/results.interface';
import { removeTeamFromRaceSuccessful } from '../races';
import { loadResultsOfRaceSuccessful } from './results.actions';
import { resultsReducer } from './results.reducer';
import { getAllResultsOfRace, getResultOfTeam } from './results.seletors';

describe('resultsReducer and selectors', () => {
  it('should retain results from different races and remove the selected result', () => {
    const first: ResultData = { id: '1', raceId: 'r1', teamId: 't1', teamName: '', time: '', rank: 1 };
    const second: ResultData = { ...first, id: '2', raceId: 'r2', teamId: 't2' };
    let state = resultsReducer(undefined, loadResultsOfRaceSuccessful({ results: [first] }));
    state = resultsReducer(state, loadResultsOfRaceSuccessful({ results: [second] }));
    expect(getAllResultsOfRace('r1')({ results: state })).toEqual([first]);
    expect(getResultOfTeam('r2', 't2')({ results: state })).toEqual([second]);
    state = resultsReducer(state, removeTeamFromRaceSuccessful({ resultId: '1' }));
    expect(getAllResultsOfRace('r1')({ results: state })).toEqual([]);
  });
});
