import { AccommodationsData } from './accommodations.interface';
import { Accommodations } from './accommodations.model';

export class AccommodationsMapper {
  static mapCollection(response: AccommodationsData): Accommodations[] {
    return Array.isArray(response.data) ? response.data : [response.data];
  }

  static fromAccommodationsData(accommodationsData: AccommodationsData): Accommodations {
    return accommodationsData.data;
  }
}
