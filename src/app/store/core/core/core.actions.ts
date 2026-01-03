import { createAction } from '@ngrx/store';
import { payload } from '../../../utils/ngrx-creators';
import { Configurations, Language } from '../../../models/configurations/configurations.model';
import { User } from '../../../models/users/users.model';
import { RaceRegistration, RaceRegistrationStatus } from '../../../models/race-registrations/race-registrations.model';
import { HttpError } from '../../../models/http-error/http-error.model';
import { Team } from '../../../models/teams/teams.model';

export const loadConfigurations = createAction('[DB Event Action] LoadConfigurations');

export const loadConfigurationsSuccessful = createAction(
  '[DB Event Action] LoadConfigurations Successful',
  payload<{ config: Configurations }>()
);

export const loadImageNameList = createAction('[DB Event Action] Load Image Name List');

export const loadImageNameListSuccessful = createAction(
  '[DB Event Action] Load Image Name List Successful',
  payload<{ list: string[] }>()
);

export const setLanguage = createAction('[DB Event Action] Set Language', payload<{ language: Language }>());

export const ssoLogin = createAction('[DB Event Action] Login User via Redirect');

export const ssoLoginSuccessful = createAction('[DB Event Action] ssoLogin Successful', payload<{ user: User }>());

export const logout = createAction('[DB Event Action] Logout User via Redirect');

export const registerTeam = createAction(
  '[DB Event Action] Register Team for Race',
  payload<{ raceRegistration: RaceRegistration }>()
);

export const registerTeamSuccessful = createAction(
  '[DB Event Action] Register Team for Race Successful',
  payload<{ raceRegistration: RaceRegistration }>()
);

export const registerTeamFail = createAction(
  '[DB Event Action] Register Team for Race Fail',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);

export const updateRaceRegistration = createAction(
  '[DB Event Action] Update Race Registration',
  payload<{ raceRegistration: RaceRegistration; existingTeam?: Team; originStatus?: RaceRegistrationStatus }>()
);

export const updateRaceRegistrationSuccessful = createAction(
  '[DB Event Action] Update Race Registration Successful',
  payload<{ raceRegistration: RaceRegistration }>()
);

export const updateRaceRegistrationFail = createAction(
  '[DB Event Action] Update Race Registration Fail',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);

export const assignExistingTeamToRaceRegistration = createAction(
  '[DB Event Action] Assign Existing Team to Race Registration',
  payload<{ raceRegistration: RaceRegistration; existingTeam: Team }>()
);

export const updateRaceRegistrationTeamMemberList = createAction(
  '[DB Event Action] Update Race Registration Team Member List',
  payload<{ raceRegistration: RaceRegistration }>()
);

export const updateRaceRegistrationTeamMemberListSuccessful = createAction(
  '[DB Event Action] Update Race Registration Team Member List Successful'
);

export const updateRaceRegistrationTeamMemberListFail = createAction(
  '[DB Event Action] Update Race Registration Team Member List Fail',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);

export const enableTeamForRace = createAction(
  '[DB Event Action] Enable Team For Race',
  payload<{ raceRegistration: RaceRegistration }>()
);

export const enableTeamForRaceSuccessful = createAction(
  '[DB Event Action] Enable Team For Race Successful',
  payload<{ team: Team }>()
);

export const enableTeamForRaceFail = createAction(
  '[DB Event Action] Enable Team For Race Fail',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);

export const deleteRaceRegistrationSuccessful = createAction(
  '[DB Event Action] Delete Race Registration Successful',
  payload<{ id: string }>()
);

export const deleteRaceRegistrationFail = createAction(
  '[DB Event Action] Delete Race Registration Fail',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);

export const handleTeamAfterRaceRegistrationDeletion = createAction(
  '[DB Event Action] Handle Team After Race Registration Deletion',
  payload<{ teamName: string; originStatus?: RaceRegistrationStatus }>()
);

export const loadRaceRegistrations = createAction('[DB Event Action] Load Race Registration');

export const loadRaceRegistrationsSuccessful = createAction(
  '[DB Event Action] Load Race Registration Successful',
  payload<{ raceRegistrations: RaceRegistration[] }>()
);

export const loadRaceRegistrationsFail = createAction(
  '[DB Event Action] Load Race Registration Failed',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);

export const loadRaceRegistrationByUser = createAction(
  '[DB Event Action] Load Race Registration By User',
  (props: { userId: string }) => ({
    payload: { userId: props.userId },
  })
);

export const loadRaceRegistrationByUserSuccessful = createAction(
  '[DB Event Action] Load RaceRegistration By User Successful',
  payload<{ raceRegistration: RaceRegistration[] }>()
);

export const loadRaceRegistrationByUserFail = createAction(
  '[DB Event Action] Load Race Registration By User Failed',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);
