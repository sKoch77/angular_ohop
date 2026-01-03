export interface Competition {
  year: number;
  attendees?: number;
  id: string;
  description_de?: string;
  description_en?: string;
  distance?: number;
  day?: string;
  location?: string;
  status: 'NEW' | 'READY_TO_START' | 'READY_TO_PUBLISH' | 'FINISHED';
}

export interface Competitions {
  data: Competition[];
}
