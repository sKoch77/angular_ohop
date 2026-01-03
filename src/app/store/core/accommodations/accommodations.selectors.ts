import { accommodationAdapter, AccommodationsState } from './accommodations.reducer';

const getAccommodationsState = (state: { accommodations: AccommodationsState }) => {
  return state.accommodations;
};

export const { selectAll: getAllAccommodations } = accommodationAdapter.getSelectors(getAccommodationsState);
