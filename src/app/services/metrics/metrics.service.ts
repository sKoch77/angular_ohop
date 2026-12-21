import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { MetricsMapper } from '../../models/metrics/metrics.mapper';
import { Metrics } from '../../models/metrics/metrics.model';
import { ApiService } from '../api.service';
import { MetricsRaw } from '../../models/metrics/metrics.interface';

/**
 * The Metrics Service handles the interaction with the REST API concerning existing metrics.
 */
@Injectable({ providedIn: 'root' })
export class MetricsService {
  private apiService = inject(ApiService);

  getMetrics(): Observable<Metrics> {
    return this.apiService
      .get<MetricsRaw>('/summary')
      .pipe(map(metricsData => MetricsMapper.fromMetricsData(metricsData)));
  }
}
