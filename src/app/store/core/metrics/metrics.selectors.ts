import { MetricsState } from './metrics.reducer';
import { Metrics } from '../../../models/metrics/metrics.model';

const getMetricsState = (state: { metrics: MetricsState }) => {
  return state.metrics;
};

export const getMetrics = (state: { metrics: MetricsState }): Metrics => {
  return getMetricsState(state);
};
