import { ResultData } from '../results/results.interface';

export interface RaceObject {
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
  statistics?: {
    teamsWithTheLongestJourney: { [key: string]: string };
    teamsWithTheMostWoman: { [key: string]: string };
    teamsWithTheHighestAverageAge: { [key: string]: string };
  };
}

export interface RacesData {
  data: RaceObject[];
}

export interface RaceData {
  data: RaceObject;
}
