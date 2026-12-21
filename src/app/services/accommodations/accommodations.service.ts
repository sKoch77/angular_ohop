import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Accommodations } from '../../models/accommodations/accommodations.model';
import { AccommodationsData } from '../../models/accommodations/accommodations.interface';
import { AccommodationsMapper } from '../../models/accommodations/accommodations.mapper';
import { ApiService } from '../api.service';

/**
 * The Accommodations Service handles the interaction with the REST API concerning existing accommodations.
 */
@Injectable({ providedIn: 'root' })
export class AccommodationsService {
  private apiService = inject(ApiService);

  /**
   * Get a list of accommodations stored in the ohop micro service.
   * returns an observable of accommodations data.
   */
  getAccommodationsList(): Observable<Accommodations[]> {
    return this.apiService
      .get<AccommodationsData>('/accommodations')
      .pipe(map(accommodations => AccommodationsMapper.mapCollection(accommodations)));
  }

  /**
   * returns details of a specific accommodations.
   */
  getAccommodations(id: string): Observable<Accommodations> {
    return this.apiService
      .get<AccommodationsData>(`/accommodations/${id}`)
      .pipe(map(accommodations => AccommodationsMapper.fromAccommodationsData(accommodations)));
  }

  createAccommodation(accommodation: Accommodations): Observable<Accommodations> {
    return this.apiService
      .post<AccommodationsData>('/accommodations', accommodation)
      .pipe(map(accommodation => AccommodationsMapper.fromAccommodationsData(accommodation)));
  }

  updateAccommodation(accommodation: Accommodations): Observable<Accommodations> {
    return this.apiService
      .patch<AccommodationsData>(`/accommodations/${accommodation.id}`, accommodation)
      .pipe(map(accommodationData => AccommodationsMapper.fromAccommodationsData(accommodationData)));
  }

  deleteAccommodation(id: string): Observable<string> {
    return this.apiService.delete<string>(`/accommodations/${id}`);
  }
}
