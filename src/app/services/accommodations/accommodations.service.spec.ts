import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { AccommodationsData } from '../../models/accommodations/accommodations.interface';
import { Accommodations } from '../../models/accommodations/accommodations.model';
import { ApiService } from '../api.service';
import { AccommodationsService } from './accommodations.service';

describe('AccommodationsService', () => {
  const accommodation: Accommodations = {
    id: 'acc-1',
    name: 'Pension am See',
    phone: '0123 456789',
    homepage: 'https://example.com',
    distanceToLocation: 2,
    guestsNumber: 20,
    description_en: 'Near the lake',
    description_de: 'Nahe am See',
    image_url: 'https://example.com/image.png',
    address: {
      addressLine: 'Seestraße 1',
      postalCode: '12345',
      city: 'Musterstadt',
      firstName: 'Max',
      lastName: 'Mustermann',
    },
  };
  const accommodationData: AccommodationsData = { data: accommodation };

  let service: AccommodationsService;
  let apiService: jasmine.SpyObj<ApiService>;

  beforeEach(() => {
    apiService = jasmine.createSpyObj<ApiService>('ApiService', ['get', 'post', 'patch', 'delete']);

    TestBed.configureTestingModule({
      providers: [{ provide: ApiService, useValue: apiService }],
    });

    service = TestBed.inject(AccommodationsService);
  });

  describe('getAccommodationsList', () => {
    it('should load all accommodations and return them as a list', async () => {
      const second: Accommodations = { ...accommodation, id: 'acc-2' };
      apiService.get.and.returnValue(of({ data: [accommodation, second] }));

      expect(await firstValueFrom(service.getAccommodationsList())).toEqual([accommodation, second]);
      expect(apiService.get).toHaveBeenCalledOnceWith('/accommodations');
    });

    it('should wrap a single accommodation into a list', async () => {
      apiService.get.and.returnValue(of(accommodationData));

      expect(await firstValueFrom(service.getAccommodationsList())).toEqual([accommodation]);
    });
  });

  it('should load a single accommodation by id', async () => {
    apiService.get.and.returnValue(of(accommodationData));

    expect(await firstValueFrom(service.getAccommodations('acc-1'))).toEqual(accommodation);
    expect(apiService.get).toHaveBeenCalledOnceWith('/accommodations/acc-1');
  });

  it('should create an accommodation and return the created accommodation', async () => {
    apiService.post.and.returnValue(of(accommodationData));

    expect(await firstValueFrom(service.createAccommodation(accommodation))).toEqual(accommodation);
    expect(apiService.post).toHaveBeenCalledOnceWith('/accommodations', accommodation);
  });

  it('should update an accommodation via its id and return the updated accommodation', async () => {
    const updated: Accommodations = { ...accommodation, name: 'Hotel am See' };
    apiService.patch.and.returnValue(of({ data: updated }));

    expect(await firstValueFrom(service.updateAccommodation(updated))).toEqual(updated);
    expect(apiService.patch).toHaveBeenCalledOnceWith('/accommodations/acc-1', updated);
  });

  it('should delete an accommodation by id', async () => {
    apiService.delete.and.returnValue(of('acc-1'));

    expect(await firstValueFrom(service.deleteAccommodation('acc-1'))).toBe('acc-1');
    expect(apiService.delete).toHaveBeenCalledOnceWith('/accommodations/acc-1');
  });
});
