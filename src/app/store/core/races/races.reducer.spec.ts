import { Race } from '../../../models/races/races.model';
import { createRaceSuccessful, deleteRaceSuccessful, loadRacesSuccessful, updateRaceSuccessful } from './races.actions';
import { raceReducer } from './races.reducer';
import { getAllRaces, getCurrentRace } from './races.selectors';

describe('raceReducer and selectors', () => {
  it('should update races and find the current race', () => {
    const finished: Race = { id: '1', year: 2025, status: 'FINISHED' };
    const current: Race = { id: '2', year: 2026, status: 'NEW' };
    let state = raceReducer(undefined, loadRacesSuccessful({ races: [finished] }));
    state = raceReducer(state, createRaceSuccessful({ race: current }));
    state = raceReducer(state, updateRaceSuccessful({ race: { ...current, status: 'READY_TO_START' } }));
    expect(getCurrentRace({ races: state })?.status).toBe('READY_TO_START');
    state = raceReducer(state, deleteRaceSuccessful({ id: '2' }));
    expect(getAllRaces({ races: state })).toEqual([finished]);
    expect(getCurrentRace({ races: state })).toBeUndefined();
  });
});
