import { TeamData, TeamsData } from './teams.interface';
import { Team } from './teams.model';

export class TeamsMapper {
  static mapCollection(response: TeamsData): Team[] {
    return response.data;
  }

  static fromTeamData(teamData: TeamData): Team {
    return teamData.data;
  }

  static toTeam(team: Team): TeamData {
    return {
      data: team,
    };
  }
}
