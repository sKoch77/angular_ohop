import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createReducer, on } from '@ngrx/store';
import { setErrorOn, setLoadingOn, unsetLoadingAndErrorOn } from '../../../utils/ngrx-creators';
import { ResultData } from '../../../models/results/results.interface';
import {
  loadResultsOfRace,
  loadResultsOfRaceFail,
  loadResultsOfRaceSuccessful,
  setResultOfRace,
  setResultOfRaceFail,
  setResultOfRaceSuccessful,
} from './results.actions';
import {
  removeTeamFromCurrentRace,
  removeTeamFromCurrentRaceFail,
  removeTeamFromCurrentRaceSuccessful,
  removeTeamFromRace,
  removeTeamFromRaceFail,
  removeTeamFromRaceSuccessful,
} from '../races';

export const resultAdapter = createEntityAdapter<ResultData>({
  selectId: result => result.id,
});

export type ResultState = EntityState<ResultData>;

const initialState: ResultState = resultAdapter.getInitialState({});

export const resultsReducer = createReducer(
  initialState,
  setLoadingOn(loadResultsOfRace, setResultOfRace, removeTeamFromRace, removeTeamFromCurrentRace),
  unsetLoadingAndErrorOn(
    loadResultsOfRaceSuccessful,
    setResultOfRaceSuccessful,
    removeTeamFromRaceSuccessful,
    removeTeamFromCurrentRaceSuccessful
  ),
  setErrorOn(loadResultsOfRaceFail, setResultOfRaceFail, removeTeamFromRaceFail, removeTeamFromCurrentRaceFail),
  on(loadResultsOfRaceSuccessful, (state, action): ResultState => {
    const data = action.payload.results;
    return resultAdapter.upsertMany(data, state);
  }),
  on(removeTeamFromRaceSuccessful, (state, action): ResultState => {
    const data = action.payload.resultId;
    return resultAdapter.removeOne(data, state);
  }),
  on(removeTeamFromCurrentRaceSuccessful, (state, action): ResultState => {
    const data = action.payload.resultId;
    return resultAdapter.removeOne(data, state);
  })
);
