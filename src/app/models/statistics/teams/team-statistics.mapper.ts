import { TeamStatisticsData } from './team-statistics.interface';
import { TeamStatistics } from './team-statistics.model';

export class TeamStatisticsMapper {
  static mapCollection(response: TeamStatisticsData): TeamStatistics[] {
    return response.data;
  }
}
