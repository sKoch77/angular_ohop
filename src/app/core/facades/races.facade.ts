import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';

import {
  addTeamToRace,
  createRace,
  deleteRace,
  loadRaces,
  removeTeamFromRace,
  updateRace,
} from '../../store/core/races';
import { RaceObject } from '../../models/races/races.interface';
import { RaceState } from '../../store/core/races/races.reducer';
import { Team } from '../../models/teams/teams.model';
import { getAllRaces, getCurrentRace } from '../../store/core/races/races.selectors';
import {
  getRaceRegistration,
  getRaceRegistrations,
  loadRaceRegistrationByUser,
  loadRaceRegistrations,
  registerTeam,
  updateRaceRegistration,
} from '../../store/core/core';
import { CoreState } from '../../store/core/core/core.reducer';
import { RaceRegistration, RaceRegistrationStatus } from '../../models/race-registrations/race-registrations.model';
import { getResultOfTeam } from '../../store/core/results';
import { map, Observable, of, switchMap } from 'rxjs';
import { ResultState } from '../../store/core/results/results.reducer';

@Injectable({ providedIn: 'root' })
export class RacesFacade {
  private store = inject<Store<{ races: RaceState; core: CoreState; results: ResultState }>>(Store);

  races$ = this.store.pipe(select(getAllRaces));
  currentRace$ = this.store.pipe(select(getCurrentRace));

  raceRegistration$ = (id: string) => this.store.pipe(select(getRaceRegistration(id)));
  raceRegistrations$ = this.store.pipe(select(getRaceRegistrations));

  loadRaces() {
    this.store.dispatch(loadRaces());
  }

  isTeamRegisteredForCurrentRace(teamId: string): Observable<boolean> {
    return this.currentRace$.pipe(
      switchMap(raceId =>
        raceId
          ? this.store.pipe(
              select(getResultOfTeam(raceId.id, teamId)),
              map(results => (results.length > 0 ? true : false))
            )
          : of(false)
      )
    );
  }

  createRace(race: RaceObject) {
    this.store.dispatch(createRace({ race }));
  }

  updateRace(race: RaceObject) {
    this.store.dispatch(updateRace({ race }));
  }

  deleteRace(id: string) {
    this.store.dispatch(deleteRace({ id }));
  }

  addTeamToRace(team: Team, raceId: string) {
    this.store.dispatch(addTeamToRace({ team, raceId }));
  }

  removeTeamFromRace(team: Team, resultId: string, raceId: string) {
    this.store.dispatch(removeTeamFromRace({ team, resultId, raceId }));
  }

  loadRaceRegistrations() {
    this.store.dispatch(loadRaceRegistrations());
  }

  loadRaceRegistration(userId: string) {
    this.store.dispatch(loadRaceRegistrationByUser({ userId }));
  }

  registerTeam(raceRegistration: RaceRegistration) {
    this.store.dispatch(registerTeam({ raceRegistration }));
  }

  updateRaceRegistration(
    raceRegistration: RaceRegistration,
    existingTeam?: Team,
    originStatus?: RaceRegistrationStatus
  ) {
    if (existingTeam) {
      this.store.dispatch(updateRaceRegistration({ raceRegistration, existingTeam }));
    } else {
      this.store.dispatch(updateRaceRegistration({ raceRegistration, originStatus }));
    }
  }
}
