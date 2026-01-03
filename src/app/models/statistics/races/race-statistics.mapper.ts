import { RaceStatisticsData } from './race-statistics.interface';
import { RaceStatistics } from './race-statistics.model';

export class RaceStatisticsMapper {
  static mapCollection(response: RaceStatisticsData): RaceStatistics[] {
    return response.data;
  }
}
