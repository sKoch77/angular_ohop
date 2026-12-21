import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatMap, map, switchMap } from 'rxjs';
import { mapErrorToAction } from '../../../utils/operators';
import {
  loadRaceStatistics,
  loadRaceStatisticsSuccessful,
  loadRaceStatisticsFail,
  loadTeamStatistics,
  loadStatistics,
  loadTeamStatisticsSuccessful,
  loadTeamStatisticsFail,
} from './statistics.actions';
import { StatisticsService } from '../../../services/statistics/statistics.service';

@Injectable()
export class StatisticsEffects {
  private actions$ = inject(Actions);
  private statisticsService = inject(StatisticsService);

  loadStatistics$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadStatistics),
      concatMap(() => [loadRaceStatistics(), loadTeamStatistics()])
    )
  );

  getRaceStatistics$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadRaceStatistics),
      switchMap(() =>
        this.statisticsService.getRaceStatistics().pipe(
          map(results => loadRaceStatisticsSuccessful({ results: results })),
          mapErrorToAction(loadRaceStatisticsFail)
        )
      )
    )
  );

  getTeamStatistics$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadTeamStatistics),
      switchMap(() =>
        this.statisticsService.getTeamStatistics().pipe(
          map(results => loadTeamStatisticsSuccessful({ results: results })),
          mapErrorToAction(loadTeamStatisticsFail)
        )
      )
    )
  );
}
