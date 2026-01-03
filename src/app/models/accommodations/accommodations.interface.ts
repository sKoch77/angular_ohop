import { Accommodations } from './accommodations.model';

export interface AccommodationsListData {
  data: Accommodations[];
  error?: string;
}

export interface AccommodationsData {
  data: Accommodations;
  error?: string;
}
