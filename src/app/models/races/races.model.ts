export interface Race {
  year: number;
  attendees?: number;
  id: string;
  description_de?: string;
  description_en?: string;
  distance?: number;
  day?: string;
  location?: string;
  status: 'NEW' | 'READY_TO_START' | 'READY_TO_PUBLISH' | 'FINISHED';
  teamsWithTheLongestJourney?: Array<{ teamName: string; distance: number }>;
  teamsWithTheMostWoman?: Array<{ teamName: string; womanCount: number }>;
  teamsWithTheHighestAverageAge?: Array<{ teamName: string; averageAge: number }>;
}

export interface Races {
  data: Race[];
}
