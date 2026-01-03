import { createReducer, on } from '@ngrx/store';
import { setErrorOn, setLoadingOn, unsetLoadingAndErrorOn } from '../../../utils/ngrx-creators';
import { Metrics } from '../../../models/metrics/metrics.model';
import { loadMetrics, loadMetricsFail, loadMetricsSuccessful } from './metrics.actions';

export type MetricsState = Metrics;

const initialState: MetricsState = {
  raceRegistrationRequests: 0,
  raceRegistrationApprovals: 0,
  downloadsRegistrationFormular: 0,
};

export const metricsReducer = createReducer(
  initialState,
  setLoadingOn(loadMetrics),
  unsetLoadingAndErrorOn(loadMetricsSuccessful),
  setErrorOn(loadMetricsFail),
  on(loadMetricsSuccessful, (state, action): MetricsState => {
    const data = action.payload.metrics as Metrics;
    return { ...state, ...data };
  })
);
