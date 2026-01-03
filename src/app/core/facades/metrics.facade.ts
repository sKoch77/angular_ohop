import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';

import { MetricsState } from '../../store/core/metrics/metrics.reducer';
import { getMetrics } from '../../store/core/metrics/metrics.selectors';
import { loadMetrics } from '../../store/core/metrics/metrics.actions';

@Injectable({ providedIn: 'root' })
export class MetricsFacade {
  constructor(private store: Store<{ metrics: MetricsState }>) {}

  metrics$ = this.store.pipe(select(getMetrics));

  loadMetrics() {
    this.store.dispatch(loadMetrics());
  }
}
