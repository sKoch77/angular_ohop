import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Competition, Competitions } from '../../models/results/competitions.model';
import { Result, Results } from '../../models/results/results.model';

const competitionList = {
  data: [
    {
      year: 2009,
      numberOfAttendees: 9,
      id: 'comp_2009',
      description:
        'Am 10.Oktober 2009 fand die erste Langstreckenregatta für Drachenbootteams im SEZ Kloster statt. Das Starterfeld rekrutierte sich aus 9 Teams der Bundesländer Thüringen, Sachsen und Sachsen-Anhalt. Das Rennen begann mit einen Massenstart indem sich lediglich die Hanfriedsdrachen absetzen konnten. Alle anderen Teams kamen in einem Pulk an die erste Wende. Durch geschickte Wendemanöver und nachlassende Kräfte teilte sich das Feld allmählich in kleinere Gruppen auf. Innerhalb dieser Gruppen gab es über die restliche Strecke erbitterte Positionskämpfe. Als erstes überquerten die Hanfriedsdrachen die Ziellinie, gefolgt vom Dragon One Team auf Platz 2 und den Sonntagsfahrern auf Platz 3. Auf Platz 4 und 5 kamen die Dresdner Bulls und die Ghostdragons ins Ziel. Flankiert von den beiden Teams als Riesa beendete die LPG auf Platz 7 das Rennen. Den ehrenvollen letzten Platz belegten das Team Draco Jenensis.',
    },
    {
      year: 2010,
      numberOfAttendees: 12,
      id: 'comp_2010',
      description: '',
      distance: 11300,
    },
  ],
};

/**
 * The Result Service handles the interaction with the REST API concerning existing results.
 */
@Injectable({ providedIn: 'root' })
export class ResultsService {
  /**
   * returns a list of all competitions.
   */
  getCompetitions(): Observable<Competitions> {
    return of(competitionList);
  }

  /**
   * returns details of a specific competition.
   */
  getCompetition(): Observable<Competition> {
    return of(competitionList.data[0]);
  }

  /**
   * returns a list of all results.
   */
  getResults(): Observable<Results> {
    return of(resultsList);
  }

  /**
   * returns details of a specific result.
   */
  getResult(): Observable<Result> {
    return of(resultsList.data[0]);
  }
}

const resultsList: Results = {
  data: [
    {
      teamId: 't_0000001',
      time: '42:44',
      place: 1,
    },
    {
      teamId: 't_0000002',
      time: '44:13',
      place: 2,
    },
    {
      teamId: 't_0000003',
      time: '44:17',
      place: 3,
    },
    {
      teamId: 't_0000004',
      time: '44:32',
      place: 4,
    },
    {
      teamId: 't_0000005',
      time: '44:45',
      place: 5,
    },
    {
      teamId: 't_0000006',
      time: '44:51',
      place: 6,
    },
    {
      teamId: 't_0000007',
      time: '45:37',
      place: 7,
    },
    {
      teamId: 't_0000008',
      time: '45:39',
      place: 8,
    },
    {
      teamId: 't_0000009',
      time: '47:23',
      place: 9,
    },
  ],
};
