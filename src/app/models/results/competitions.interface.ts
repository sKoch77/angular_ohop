import { ResultData } from './results.interface';

export interface CompetitionObject {
  year: number;
  attendees?: number;
  id: string;
  description_de?: string;
  description_en?: string;
  distance?: number;
  result?: ResultData[];
  day?: string;
  location?: string;
  status: 'NEW' | 'READY_TO_START' | 'READY_TO_PUBLISH' | 'FINISHED';
}

export interface CompetitionsData {
  data: CompetitionObject[];
}

export interface CompetitionData {
  data: CompetitionObject;
}
