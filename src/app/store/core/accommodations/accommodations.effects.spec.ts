import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { of, ReplaySubject, take, throwError, toArray } from 'rxjs';
import { Accommodations } from '../../../models/accommodations/accommodations.model';
import { AccommodationsService } from '../../../services/accommodations/accommodations.service';
import { successMessage } from '../messages';
import {
  createAccommodation,
  createAccommodationSuccessful,
  loadAccommodations,
  loadAccommodationsFail,
  loadAccommodationsSuccessful,
} from './accommodations.actions';
import { AccommodationsEffects } from './accommodations.effects';

describe('AccommodationsEffects', () => {
  const accommodation: Accommodations = {
    id: '1',
    name: '',
    phone: '',
    homepage: '',
    distanceToLocation: 1,
    guestsNumber: 2,
    description_en: '',
    description_de: '',
    image_url: '',
    address: { addressLine: '', postalCode: '', city: '', firstName: '', lastName: '' },
  };
  let actions$: ReplaySubject<Action>;
  let service: jasmine.SpyObj<AccommodationsService>;
  let effects: AccommodationsEffects;

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(1);
    service = jasmine.createSpyObj<AccommodationsService>('AccommodationsService', [
      'getAccommodationsList',
      'createAccommodation',
      'updateAccommodation',
      'deleteAccommodation',
    ]);
    TestBed.configureTestingModule({
      providers: [
        AccommodationsEffects,
        provideMockActions(() => actions$),
        { provide: AccommodationsService, useValue: service },
      ],
    });
    effects = TestBed.inject(AccommodationsEffects);
  });

  it('should emit the created accommodation and the success notification', done => {
    service.createAccommodation.and.returnValue(of(accommodation));
    effects.createAccommodation$.pipe(take(2), toArray()).subscribe(actions => {
      expect(service.createAccommodation).toHaveBeenCalledOnceWith(accommodation);
      expect(actions).toEqual([
        createAccommodationSuccessful({ accommodation }),
        successMessage({ message: 'accommodations.create.success' }),
      ]);
      done();
    });
    actions$.next(createAccommodation({ accommodation }));
  });

  it('should map a load failure and continue processing later loads', done => {
    const error = new HttpErrorResponse({ status: 500 });
    service.getAccommodationsList.and.returnValues(
      throwError(() => error),
      of([accommodation])
    );
    effects.getAccommodationsList$.pipe(take(2), toArray()).subscribe(actions => {
      expect(actions).toEqual([
        loadAccommodationsFail({ error }),
        loadAccommodationsSuccessful({ accommodations: [accommodation] }),
      ]);
      done();
    });
    actions$.next(loadAccommodations());
    actions$.next(loadAccommodations());
  });
});
