import { createAction } from '@ngrx/store';
import { payload } from '../../../utils/ngrx-creators';
import { Result } from '../../../models/results/results.model';
import { HttpError } from '../../../models/http-error/http-error.model';
import { ResultData } from '../../../models/results/results.interface';

export const loadResultsOfRace = createAction('[DB Event Action] Get List of Results', payload<{ id: string }>());

export const loadResultsOfRaceSuccessful = createAction(
  '[DB Event Action] Get List of Results Successful',
  payload<{ results: ResultData[] }>()
);

export const loadResultsOfRaceFail = createAction(
  '[DB Event Action] Get List of Results Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);

export const setResultOfRace = createAction('[DB Event Action] Set Result of Race', payload<{ result: Result }>());

export const setResultOfRaceSuccessful = createAction(
  '[DB Event Action] Set Result of Race Successful',
  payload<{ id: string }>()
);

export const setResultOfRaceFail = createAction(
  '[DB Event Action] Set Result of Race Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);
