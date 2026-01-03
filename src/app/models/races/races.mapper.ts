import { RaceData, RaceObject, RacesData } from './races.interface';
import { Race } from './races.model';
import { ResultData } from '../results/results.interface';

export class RacesMapper {
  static mapCollection(response: RacesData): Race[] {
    return response.data.map(raceData => this.fromRaceData({ data: raceData }));
  }

  static fromRaceData(raceData: RaceData): Race {
    return raceData.data.statistics ? this.mapRaceData(raceData.data) : raceData.data;
  }

  static mapRaceData(raceData: RaceObject): Race {
    const { statistics, ...raceObject } = raceData;
    const teamsWithTheLongestJourney: Array<{ teamName: string; distance: number }> = Object.entries(
      statistics?.teamsWithTheLongestJourney || {}
    )
      .map(([teamName, distance]) => ({
        teamName,
        distance: Number(distance),
      }))
      .sort((a, b) => b.distance - a.distance);
    const teamsWithTheMostWoman: Array<{ teamName: string; womanCount: number }> = Object.entries(
      statistics?.teamsWithTheMostWoman || {}
    )
      .map(([teamName, womanCount]) => ({
        teamName,
        womanCount: Number(womanCount),
      }))
      .sort((a, b) => b.womanCount - a.womanCount);
    const teamsWithTheHighestAverageAge: Array<{ teamName: string; averageAge: number }> = Object.entries(
      statistics?.teamsWithTheHighestAverageAge || {}
    )
      .map(([teamName, averageAge]) => ({
        teamName,
        averageAge: Number(Number(averageAge).toFixed(1)),
      }))
      .sort((a, b) => b.averageAge - a.averageAge);
    return { ...raceObject, teamsWithTheLongestJourney, teamsWithTheMostWoman, teamsWithTheHighestAverageAge };
  }

  static fromResultsData(raceData: RaceData): ResultData[] {
    return raceData.data.result ? raceData.data.result.sort((a, b) => a.rank - b.rank) : [];
  }
}
