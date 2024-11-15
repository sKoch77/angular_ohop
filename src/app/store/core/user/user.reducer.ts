import { createReducer, on } from '@ngrx/store';
import { getUserListSuccessful, getUserProfile, getUserProfileSuccessful } from './user.actions';
import { User } from '../../../models/users/users.model';

export interface UserState {
  currentUser?: User;
  users?: User[];
  loading: boolean;
}

const initialState: UserState = {
  loading: false,
};

export const userReducer = createReducer(
  initialState,
  on(getUserProfile, (state): UserState => {
    return {
      ...state,
      loading: true,
    };
  }),
  on(getUserProfileSuccessful, (state, action): UserState => {
    const data = {
      ...action.payload.data,
    };

    return {
      ...state,
      currentUser: data,
      loading: false,
    };
  }),
  on(getUserListSuccessful, (state, action): UserState => {
    const data = {
      ...action.payload.users,
    };

    return {
      ...state,
      users: data,
      loading: false,
    };
  })
);
