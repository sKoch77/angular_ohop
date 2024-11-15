export interface Competition {
  year: number;
  numberOfAttendees: number;
  id: string;
  description?: string;
  distance?: number;
}

export interface Competitions {
  data: Competition[];
}
