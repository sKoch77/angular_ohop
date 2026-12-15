import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { map, Observable } from 'rxjs';
import { MetricsFacade } from '../../../../../../core/facades/metrics.facade';
import { Metrics } from '../../../../../../models/metrics/metrics.model';
import { AuthFacade } from '../../../../../../core/facades/auth.facade';

@Component({
  selector: 'app-metrics-monitoring',
  templateUrl: './metrics-monitoring.component.html',
  styleUrls: ['./metrics-monitoring.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, TranslatePipe],
})
export class MetricsMonitoringComponent implements OnInit {
  private authFacade = inject(AuthFacade);
  private metricsFacade = inject(MetricsFacade);

  metrics$!: Observable<Metrics>;
  numberOfUsers$!: Observable<number>;

  ngOnInit(): void {
    this.metricsFacade.loadMetrics();
    this.metrics$ = this.metricsFacade.metrics$;
    this.authFacade.loadKeycloakUsers();
    this.numberOfUsers$ = this.authFacade.getAllUsers().pipe(map(users => (users.length ? users.length : 0)));
  }
}
