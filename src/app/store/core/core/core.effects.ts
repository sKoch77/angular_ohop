import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { EMPTY, filter, iif, map, mergeMap, of, switchMap, tap, withLatestFrom } from 'rxjs';
import { TeamsFacade } from '../../../core/facades/teams.facade';
import { Team } from '../../../models/teams/teams.model';
import { ConfigurationService } from '../../../services/configurations/configurations.services';
import { CookiesService } from '../../../services/cookies/cookies.service';
import { ImagesService } from '../../../services/images/images.services';
import { KeycloakService } from '../../../services/keycloak/keycloak.service';
import { LanguageService } from '../../../services/language/language.service';
import { RacesService } from '../../../services/races/races.services';
import { mapErrorToAction } from '../../../utils/operators';
import {
  deleteRaceRegistrationFail,
  deleteRaceRegistrationSuccessful,
  enableTeamForRace,
  enableTeamForRaceFail,
  handleTeamAfterRaceRegistrationDeletion,
  loadConfigurations,
  loadConfigurationsSuccessful,
  loadRaceRegistrationByUser,
  loadRaceRegistrationByUserFail,
  loadRaceRegistrationByUserSuccessful,
  loadRaceRegistrations,
  loadRaceRegistrationsFail,
  loadRaceRegistrationsSuccessful,
  logout,
  registerTeam,
  registerTeamFail,
  registerTeamSuccessful,
  setLanguage,
  ssoLogin,
  updateRaceRegistration,
  updateRaceRegistrationFail,
  updateRaceRegistrationSuccessful,
  updateRaceRegistrationTeamMemberList,
  updateRaceRegistrationTeamMemberListFail,
  updateRaceRegistrationTeamMemberListSuccessful,
} from '../core/core.actions';
import { successMessage } from '../messages';
import { addTeamToRace, removeTeamFromCurrentRace } from '../races';
import { createTeam } from '../team/team.actions';
import { CoreState } from './core.reducer';
import { getSelectedLanguage } from './core.selectors';

@Injectable()
export class CoreEffects {
  private actions$ = inject(Actions);
  private racesService = inject(RacesService);
  private configurationService = inject(ConfigurationService);
  private authenticationService = inject(KeycloakService);
  private imagesService = inject(ImagesService);
  private teamsFacade = inject(TeamsFacade);
  private languageService = inject(LanguageService);
  private cookiesService = inject(CookiesService);
  private store = inject<Store<{ core: CoreState }>>(Store);

  loadConfigurations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadConfigurations),
      switchMap(() =>
        this.configurationService.getConfigurations().pipe(
          map(config =>
            loadConfigurationsSuccessful({
              config: { ...config, selectedLanguage: this.languageService.resolveInitialLanguage(config) },
            })
          )
        )
      )
    )
  );

  saveLanguage$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(setLanguage),
        tap(action => this.languageService.saveLanguageChoice(action.payload.language))
      ),
    { dispatch: false }
  );

  keepLanguageOnConsentRevocation$ = createEffect(
    () =>
      this.cookiesService.functionalConsentRevoked$.pipe(
        withLatestFrom(this.store.select(getSelectedLanguage)),
        tap(([, language]) => this.languageService.keepLanguageForTab(language))
      ),
    { dispatch: false }
  );

  loginSSO$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ssoLogin),
        switchMap(() => {
          this.authenticationService.login();
          return EMPTY;
        })
      ),
    { dispatch: false }
  );

  logout$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(logout),
        switchMap(() => {
          this.authenticationService.logout();
          return EMPTY;
        })
      ),
    { dispatch: false }
  );

  registerTeam$ = createEffect(() =>
    this.actions$.pipe(
      ofType(registerTeam),
      map(data => data.payload),
      switchMap(payload =>
        this.racesService.registerTeam(payload.raceRegistration).pipe(
          mergeMap(raceRegistration => [
            registerTeamSuccessful({ raceRegistration }),
            successMessage({ message: 'race.registration.success' }),
          ]),
          mapErrorToAction(registerTeamFail)
        )
      )
    )
  );

  updateRaceRegistration$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateRaceRegistration),
      map(data => data.payload),
      switchMap(payload => {
        const registration = payload.raceRegistration;
        return iif(
          () => registration.status === 'OBSOLETE' && !!registration.id,
          this.racesService.deleteRaceRegistration(registration.id!).pipe(
            mergeMap(() => [
              deleteRaceRegistrationSuccessful({ id: registration.id! }),
              successMessage({ message: 'race.registration.delete.success' }),
              handleTeamAfterRaceRegistrationDeletion({
                teamName: registration.teamName,
                originStatus: payload.originStatus,
              }),
            ]),
            mapErrorToAction(deleteRaceRegistrationFail)
          ),
          iif(
            () => !payload.existingTeam,
            this.racesService.updateRaceRegistration(payload.raceRegistration).pipe(
              mergeMap(updatedRegistration => [
                updateRaceRegistrationSuccessful({ raceRegistration: updatedRegistration }),
                enableTeamForRace({
                  raceRegistration: { ...updatedRegistration, raceId: registration.raceId },
                }),
                successMessage({ message: 'race.registration.update.success' }),
              ]),
              mapErrorToAction(updateRaceRegistrationFail)
            ),
            this.racesService
              .updateRaceRegistration({
                ...payload.raceRegistration,
                teamName: payload.existingTeam?.name ?? '',
                status: 'APPROVED',
              })
              .pipe(
                mergeMap(updatedRegistration => [
                  removeTeamFromCurrentRace({ teamName: payload.raceRegistration.teamName, teamDeletion: true }),
                  updateRaceRegistrationSuccessful({
                    raceRegistration: updatedRegistration,
                  }),
                  addTeamToRace({
                    team: {
                      ...payload.existingTeam,
                      registered: 'true',
                      contact: payload.raceRegistration.allowContact ? payload.raceRegistration.contact : '',
                    } as Team,
                  }),
                  successMessage({ message: 'race.registration.update.success' }),
                ]),
                mapErrorToAction(updateRaceRegistrationFail)
              )
          )
        );
      })
    )
  );

  handleTeamAfterRaceRegistrationDeletion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(handleTeamAfterRaceRegistrationDeletion),
      filter(action => !!action.payload.originStatus && action.payload.originStatus === 'APPROVED'),
      withLatestFrom(this.teamsFacade.teams$),
      switchMap(([action, teams]) => {
        const team = teams.find(t => t.name === action.payload.teamName) as Team | undefined;
        if (team) {
          return of(
            removeTeamFromCurrentRace({
              teamName: action.payload.teamName,
              teamDeletion: team.archived === 'false',
            })
          );
        }
        return EMPTY;
      })
    )
  );

  updateTeamMemberList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateRaceRegistrationTeamMemberList),
      map(data => data.payload),
      switchMap(payload =>
        this.racesService.updateRaceRegistration(payload.raceRegistration).pipe(
          mergeMap(() => [
            updateRaceRegistrationTeamMemberListSuccessful(),
            successMessage({ message: 'race.registration.update.success' }),
          ]),
          mapErrorToAction(updateRaceRegistrationTeamMemberListFail)
        )
      )
    )
  );

  enableTeamForRace$ = createEffect(() =>
    this.actions$.pipe(
      ofType(enableTeamForRace),
      map(data => data.payload),
      filter(payload => payload.raceRegistration.status === 'APPROVED'),
      withLatestFrom(this.teamsFacade.teams$),
      mergeMap(([payload, teams]) => {
        const team = teams.find(t => t.name === payload.raceRegistration.teamName) as Team | undefined;
        if (team && payload.raceRegistration.raceId) {
          // Team exists, update it and add to race
          return of(
            addTeamToRace({
              team: {
                ...team,
                registered: 'true',
                contact: payload.raceRegistration.allowContact ? payload.raceRegistration.contact : '',
              },
              raceId: payload.raceRegistration.raceId!,
            })
          );
        } else if (payload.raceRegistration.raceId) {
          // Team doesn't exist but race ID exists
          return of(
            createTeam({
              team: {
                name: payload.raceRegistration.teamName ?? '',
                club: '',
                id: '',
                registered: 'true',
                contact: payload.raceRegistration.allowContact ? payload.raceRegistration.contact : '',
              },
            })
          );
        } else {
          // Both team and race ID are missing
          return of(
            enableTeamForRaceFail({
              error: { name: 'HttpErrorResponse', message: 'No team or race found to enable' },
            })
          );
        }
      })
    )
  );

  loadRaceRegistrations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        loadRaceRegistrations,
        registerTeamSuccessful,
        updateRaceRegistrationSuccessful,
        updateRaceRegistrationTeamMemberListSuccessful
      ),
      switchMap(() =>
        this.racesService.loadRaceRegistrations().pipe(
          map(raceRegistrations => loadRaceRegistrationsSuccessful({ raceRegistrations })),
          mapErrorToAction(loadRaceRegistrationsFail)
        )
      )
    )
  );

  loadRaceRegistrationByUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadRaceRegistrationByUser),
      map(data => data.payload),
      switchMap(payload =>
        this.racesService.loadRaceRegistrationByUser(payload.userId).pipe(
          map(raceRegistration => loadRaceRegistrationByUserSuccessful({ raceRegistration })),
          mapErrorToAction(loadRaceRegistrationByUserFail)
        )
      )
    )
  );
}
