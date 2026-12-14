import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { map, Observable } from 'rxjs';
import { MetricsFacade } from '../../../../../../core/facades/metrics.facade';
import { Metrics } from '../../../../../../models/metrics/metrics.model';
import { AuthFacade } from '../../../../../../core/facades/auth.facade';

@Component({
  selector: 'app-metrics-monitoring',
  templateUrl: './metrics-monitoring.component.html',
  styleUrls: ['./metrics-monitoring.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, TranslateModule],
})
export class MetricsMonitoringComponent implements OnInit {
  metrics$!: Observable<Metrics>;
  numberOfUsers$!: Observable<number>;

  constructor(
    private authFacade: AuthFacade,
    private metricsFacade: MetricsFacade
  ) {}

  ngOnInit(): void {
    this.metricsFacade.loadMetrics();
    this.metrics$ = this.metricsFacade.metrics$;
    this.authFacade.loadKeycloakUsers();
    this.numberOfUsers$ = this.authFacade.getAllUsers().pipe(map(users => (users.length ? users.length : 0)));
  }
}
