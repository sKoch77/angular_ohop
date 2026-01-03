import { createSelector } from '@ngrx/store';
import { resultAdapter, ResultState } from './results.reducer';
import { Result } from '../../../models/results/results.model';

const getResultsState = (state: { results: ResultState }) => {
  return state.results;
};

export const { selectAll: getAllResults } = resultAdapter.getSelectors(getResultsState);

export const getAllResultsOfRace = (id: string) =>
  createSelector(getAllResults, (allResults: Result[]) => {
    return allResults.filter(result => result.raceId === id);
  });

export const getResultOfTeam = (raceId: string, teamId: string) =>
  createSelector(getAllResultsOfRace(raceId), (allResults: Result[]) => {
    return allResults.filter(result => result.teamId === teamId);
  });
