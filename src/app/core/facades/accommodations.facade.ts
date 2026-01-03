import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';

import { AccommodationsState } from '../../store/core/accommodations/accommodations.reducer';
import { getAllAccommodations } from '../../store/core/accommodations/accommodations.selectors';
import {
  createAccommodation,
  deleteAccommodation,
  loadAccommodations,
  updateAccommodation,
} from '../../store/core/accommodations/accommodations.actions';
import { Accommodations } from '../../models/accommodations/accommodations.model';

/**
 * A facade service that provides a simplified API for interacting with the accommodations state in the NgRx store.
 * This service encapsulates the complexity of store operations and provides a clean interface for components.
 */
@Injectable({ providedIn: 'root' })
export class AccommodationsFacade {
  /**
   * Creates an instance of AccommodationsFacade.
   * @param store - The NgRx store instance for the accommodations state
   */
  constructor(private store: Store<{ accommodations: AccommodationsState }>) {}

  /**
   * Observable stream of all accommodations from the store
   */
  accommodations$ = this.store.pipe(select(getAllAccommodations));

  /**
   * Dispatches an action to load all accommodations
   */
  loadAccommodations() {
    this.store.dispatch(loadAccommodations());
  }

  /**
   * Dispatches an action to create a new accommodation
   * @param accommodation - The accommodation entity to create
   */
  createAccommodation(accommodation: Accommodations) {
    this.store.dispatch(createAccommodation({ accommodation }));
  }

  /**
   * Dispatches an action to update an existing accommodation
   * @param accommodation - The accommodation entity with updated fields
   */
  updateAccommodation(accommodation: Accommodations) {
    this.store.dispatch(updateAccommodation({ accommodation: accommodation }));
  }

  /**
   * Dispatches an action to delete an accommodation
   * @param id - The unique identifier of the accommodation to delete
   */
  deleteAccommodation(id: string) {
    this.store.dispatch(deleteAccommodation({ id }));
  }
}
