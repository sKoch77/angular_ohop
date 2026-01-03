import { RaceState, raceAdapter } from './races.reducer';

const getRaceState = (state: { races: RaceState }) => {
  return state.races;
};

export const { selectAll: getAllRaces, selectEntities } = raceAdapter.getSelectors(getRaceState);

export const getCurrentRace = (state: { races: RaceState }) => {
  return getAllRaces(state).find(race => race.status !== 'FINISHED');
};
