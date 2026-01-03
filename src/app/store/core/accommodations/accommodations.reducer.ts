import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { Accommodations } from '../../../models/accommodations/accommodations.model';
import { createReducer, on } from '@ngrx/store';
import { setErrorOn, setLoadingOn, unsetLoadingAndErrorOn } from '../../../utils/ngrx-creators';
import {
  createAccommodation,
  createAccommodationFail,
  createAccommodationSuccessful,
  deleteAccommodation,
  deleteAccommodationFail,
  deleteAccommodationSuccessful,
  loadAccommodations,
  loadAccommodationsFail,
  loadAccommodationsSuccessful,
  updateAccommodation,
  updateAccommodationFail,
  updateAccommodationSuccessful,
} from './accommodations.actions';

export const accommodationAdapter = createEntityAdapter<Accommodations>({
  selectId: accommodation => accommodation.id,
});

export type AccommodationsState = EntityState<Accommodations>;

const initialState: AccommodationsState = accommodationAdapter.getInitialState({});

export const accommodationsReducer = createReducer(
  initialState,
  setLoadingOn(loadAccommodations, createAccommodation, deleteAccommodation, updateAccommodation),
  unsetLoadingAndErrorOn(
    loadAccommodationsSuccessful,
    createAccommodationSuccessful,
    deleteAccommodationSuccessful,
    updateAccommodationSuccessful
  ),
  setErrorOn(loadAccommodationsFail, createAccommodationFail, deleteAccommodationFail, updateAccommodationFail),
  on(loadAccommodationsSuccessful, (state, action): AccommodationsState => {
    const data = action.payload.accommodations as Accommodations[];
    return accommodationAdapter.setAll(data, state);
  }),
  on(createAccommodationSuccessful, (state, action): AccommodationsState => {
    const data = action.payload.accommodation as Accommodations;
    return accommodationAdapter.addOne(data, state);
  }),
  on(updateAccommodationSuccessful, (state, action): AccommodationsState => {
    const accommodationData = action.payload.accommodation;
    return accommodationAdapter.upsertOne(accommodationData, state);
  }),
  on(deleteAccommodationSuccessful, (state, action): AccommodationsState => {
    const id = action.payload.id;
    return accommodationAdapter.removeOne(id, state);
  })
);
