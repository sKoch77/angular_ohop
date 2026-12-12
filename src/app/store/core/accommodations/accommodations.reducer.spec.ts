import { Accommodations } from '../../../models/accommodations/accommodations.model';
import {
  createAccommodationSuccessful,
  deleteAccommodationSuccessful,
  loadAccommodationsSuccessful,
  updateAccommodationSuccessful,
} from './accommodations.actions';
import { accommodationsReducer } from './accommodations.reducer';
import { getAllAccommodations } from './accommodations.selectors';

describe('accommodationsReducer and selectors', () => {
  const accommodation: Accommodations = {
    id: '1',
    name: 'First',
    phone: '',
    homepage: '',
    distanceToLocation: 1,
    guestsNumber: 2,
    description_en: '',
    description_de: '',
    image_url: '',
    address: { addressLine: '', postalCode: '', city: '', firstName: '', lastName: '' },
  };

  it('should replace loaded data, add, update and remove accommodations', () => {
    let state = accommodationsReducer(undefined, loadAccommodationsSuccessful({ accommodations: [accommodation] }));
    const second = { ...accommodation, id: '2' };
    state = accommodationsReducer(state, createAccommodationSuccessful({ accommodation: second }));
    state = accommodationsReducer(
      state,
      updateAccommodationSuccessful({ accommodation: { ...second, name: 'Updated' } })
    );
    expect(getAllAccommodations({ accommodations: state }).map(item => item.name)).toEqual(['First', 'Updated']);
    state = accommodationsReducer(state, deleteAccommodationSuccessful({ id: '1' }));
    expect(getAllAccommodations({ accommodations: state }).map(item => item.id)).toEqual(['2']);
    state = accommodationsReducer(state, loadAccommodationsSuccessful({ accommodations: [] }));
    expect(getAllAccommodations({ accommodations: state })).toEqual([]);
  });
});
