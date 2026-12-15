import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';
import {
  createTeam,
  deleteTeam,
  getAllTeams,
  getContactList,
  getNotRegisteredTeams,
  getRegisteredTeams,
  getTeamById,
  getTeamByName,
  loadTeams,
  updateTeam,
} from '../../store/core/team';
import { Team } from '../../models/teams/teams.model';
import { TeamState } from '../../store/core/team/team.reducer';

@Injectable({ providedIn: 'root' })
export class TeamsFacade {
  private store = inject<Store<{ teams: TeamState }>>(Store);

  teams$ = this.store.pipe(select(getAllTeams));
  notRegisteredTeams$ = this.store.pipe(select(getNotRegisteredTeams));
  registeredTeams$ = this.store.pipe(select(getRegisteredTeams));
  contactList$ = this.store.pipe(select(getContactList));

  loadTeams() {
    this.store.dispatch(loadTeams());
  }

  getTeamById(id: string) {
    return this.store.pipe(select(getTeamById(id)));
  }

  getTeamByName(name: string) {
    return this.store.pipe(select(getTeamByName(name)));
  }

  createTeam(team: Team) {
    this.store.dispatch(createTeam({ team: team }));
  }

  updateTeam(team: Team) {
    this.store.dispatch(updateTeam({ team: team }));
  }

  deleteTeam(id: string) {
    this.store.dispatch(deleteTeam({ id: id }));
  }
}
