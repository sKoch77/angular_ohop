import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { Race } from '../../../models/races/races.model';
import { createReducer, on } from '@ngrx/store';
import {
  createRace,
  createRaceFail,
  createRaceSuccessful,
  deleteRace,
  deleteRaceFail,
  deleteRaceSuccessful,
  loadRaces,
  loadRacesFail,
  loadRacesSuccessful,
  updateRace,
  updateRaceFail,
  updateRaceSuccessful,
} from './races.actions';
import { setErrorOn, setLoadingOn, unsetLoadingAndErrorOn } from '../../../utils/ngrx-creators';

export const raceAdapter = createEntityAdapter<Race>({
  selectId: race => race.id,
});

export type RaceState = EntityState<Race>;

const initialState: RaceState = raceAdapter.getInitialState({});

export const raceReducer = createReducer(
  initialState,
  setLoadingOn(loadRaces, createRace, updateRace, deleteRace),
  unsetLoadingAndErrorOn(loadRacesSuccessful, createRaceSuccessful, updateRaceSuccessful, deleteRaceSuccessful),
  setErrorOn(loadRacesFail, createRaceFail, updateRaceFail, deleteRaceFail),
  on(loadRacesSuccessful, (state, action): RaceState => {
    const data = action.payload.races as Race[];
    return raceAdapter.setAll(data, state);
  }),
  on(createRaceSuccessful, (state, action): RaceState => {
    const data = action.payload.race as Race;
    return raceAdapter.addOne(data, state);
  }),
  on(updateRaceSuccessful, (state, action): RaceState => {
    const data = action.payload.race;
    return raceAdapter.upsertOne(data, state);
  }),
  on(deleteRaceSuccessful, (state, action): RaceState => {
    const id = action.payload.id;
    return raceAdapter.removeOne(id, state);
  })
);
