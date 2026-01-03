export interface ResultData {
  id: string;
  teamId: string;
  teamName: string;
  time: string;
  rank: number;
  raceId: string;
}

export interface ResultsDataList {
  data: ResultData[];
}
