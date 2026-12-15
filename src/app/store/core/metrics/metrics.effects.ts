import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap } from 'rxjs';
import { mapErrorToAction } from '../../../utils/operators';
import { MetricsService } from '../../../services/metrics/metrics.service';
import { loadMetrics, loadMetricsFail, loadMetricsSuccessful } from './metrics.actions';

@Injectable()
export class MetricsEffects {
  private actions$ = inject(Actions);
  private metricsService = inject(MetricsService);

  getMetricsList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadMetrics),
      switchMap(() =>
        this.metricsService.getMetrics().pipe(
          map(metrics => loadMetricsSuccessful({ metrics })),
          mapErrorToAction(loadMetricsFail)
        )
      )
    )
  );
}
