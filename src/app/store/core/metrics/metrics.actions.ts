import { createAction } from '@ngrx/store';
import { Metrics } from '../../../models/metrics/metrics.model';
import { payload } from '../../../utils/ngrx-creators';
import { HttpError } from '../../../models/http-error/http-error.model';

export const loadMetrics = createAction('[DB Event Action] Get List of Metrics');

export const loadMetricsSuccessful = createAction(
  '[DB Event Action] Get List of Metrics Successful',
  payload<{ metrics: Metrics }>()
);

export const loadMetricsFail = createAction(
  '[DB Event Action] Get List of Metrics Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);
