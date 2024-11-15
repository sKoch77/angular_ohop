import { createSelector } from '@ngrx/store';
import { getCoreState } from '../core-store';

export const getUserState = createSelector(getCoreState, state => state.user);

export const getUserLoading = createSelector(getUserState, state => state.loading);

export const getToken = createSelector(getUserState, state => state.currentUser?.token);

export const getLoggedInUser = createSelector(getUserState, state => state.currentUser);
