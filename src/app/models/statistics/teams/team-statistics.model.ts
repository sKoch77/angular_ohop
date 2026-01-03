export interface TeamStatistics {
  participation: number;
  drivenDistance: number;
  averageRank: number;
  teamId: string;
  bestRanking: BestRanking;
  places: Array<RaceData>;
}

export interface BestRanking {
  years: string[];
  rank: string;
}

export interface RaceData {
  place: number;
  averageSpeed: number;
  year: string;
}
