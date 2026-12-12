import { loadMetricsSuccessful } from './metrics.actions';
import { metricsReducer } from './metrics.reducer';
import { getMetrics } from './metrics.selectors';

describe('metricsReducer and selector', () => {
  it('should replace metric values with the loaded values', () => {
    const metrics = { raceRegistrationRequests: 4, raceRegistrationApprovals: 2, downloadsRegistrationFormular: 1 };
    const state = metricsReducer(undefined, loadMetricsSuccessful({ metrics }));

    expect(getMetrics({ metrics: state })).toEqual(jasmine.objectContaining(metrics));
  });
});
