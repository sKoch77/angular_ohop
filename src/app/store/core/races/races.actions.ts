import { createAction } from '@ngrx/store';
import { payload } from '../../../utils/ngrx-creators';
import { Race } from '../../../models/races/races.model';
import { HttpError } from '../../../models/http-error/http-error.model';
import { RaceObject } from '../../../models/races/races.interface';
import { Team } from '../../../models/teams/teams.model';

export const loadRaces = createAction('[DB Event Action] Get List of Races');

export const loadRacesSuccessful = createAction(
  '[DB Event Action] Get List of Races Successful',
  payload<{ races: Race[] }>()
);

export const loadRacesFail = createAction(
  '[DB Event Action] Get List of Races Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);

export const createRace = createAction('[DB Event Action] Create Race', payload<{ race: RaceObject }>());

export const createRaceSuccessful = createAction('[DB Event Action] Create Race Successful', payload<{ race: Race }>());

export const createRaceFail = createAction('[DB Event Action] Create Race Fail', (props: { error: HttpError }) => ({
  payload: { error: props.error },
}));

export const updateRace = createAction('[DB Event Action] Update Race', payload<{ race: RaceObject }>());

export const updateRaceSuccessful = createAction('[DB Event Action] Update Race Successful', payload<{ race: Race }>());

export const updateRaceFail = createAction('[DB Event Action] Update Race Fail', (props: { error: HttpError }) => ({
  payload: { error: props.error },
}));

export const deleteRace = createAction('[DB Event Action] Delete Race', payload<{ id: string }>());

export const deleteRaceSuccessful = createAction('[DB Event Action] Delete Race Successful', payload<{ id: string }>());

export const deleteRaceFail = createAction('[DB Event Action] Delete Race Fail', (props: { error: HttpError }) => ({
  payload: { error: props.error },
}));

export const addTeamToRace = createAction(
  '[DB Event Action] Add Team To Race',
  payload<{ team: Team; raceId?: string }>()
);

export const addTeamToRaceSuccessful = createAction(
  '[DB Event Action] Add Team To Race Successful',
  payload<{ raceId?: string; team: Team }>()
);

export const addTeamToRaceFail = createAction(
  '[DB Event Action] Add Team To Race Fail',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);

export const removeTeamFromRace = createAction(
  '[DB Event Action] Remove Team From Race',
  payload<{ team: Team; resultId: string; raceId: string }>()
);

export const removeTeamFromRaceSuccessful = createAction(
  '[DB Event Action] Remove Team From Race Successful',
  payload<{ resultId: string }>()
);

export const removeTeamFromRaceFail = createAction(
  '[DB Event Action] Remove Team From Race Fail',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);

export const removeTeamFromCurrentRace = createAction(
  '[DB Event Action] Remove Team From Current Race',
  payload<{ teamName: string; teamDeletion: boolean }>()
);

export const removeTeamFromCurrentRaceSuccessful = createAction(
  '[DB Event Action] Remove Team From Current Race Successful',
  payload<{ resultId: string }>()
);

export const removeTeamFromCurrentRaceFail = createAction(
  '[DB Event Action] Remove Team From Current Race Fail',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);
