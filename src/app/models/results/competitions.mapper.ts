import { CompetitionData, CompetitionsData } from './competitions.interface';
import { Competition } from './competitions.model';
import { ResultData } from './results.interface';

export class CompetitionsMapper {
  static mapCollection(response: CompetitionsData): Competition[] {
    return response.data;
  }

  static fromCompetitionData(competitionData: CompetitionData): Competition {
    return competitionData.data;
  }

  static fromResultsData(competitionData: CompetitionData): ResultData[] {
    return competitionData.data.result ? competitionData.data.result.sort((a, b) => a.rank - b.rank) : [];
  }
}
