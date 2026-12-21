import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { AuthFacade } from '../../../../../../core/facades/auth.facade';
import { MetricsFacade } from '../../../../../../core/facades/metrics.facade';
import { KeycloakUser } from '../../../../../../models/keycloak/keycloak-user.interface';
import { Metrics } from '../../../../../../models/metrics/metrics.model';
import { MetricsMonitoringComponent } from './metrics-monitoring.component';

describe('MetricsMonitoringComponent', () => {
  const metrics: Metrics = {
    raceRegistrationRequests: 12,
    raceRegistrationApprovals: 9,
    downloadsRegistrationFormular: 57,
  };
  const users: KeycloakUser[] = [
    { id: 'user-1', username: 'max' },
    { id: 'user-2', username: 'erika' },
    { id: 'user-3', username: 'admin' },
  ];

  let fixture: ComponentFixture<MetricsMonitoringComponent>;
  let metrics$: Subject<Metrics>;
  let users$: BehaviorSubject<KeycloakUser[]>;
  let authFacade: jasmine.SpyObj<AuthFacade>;
  let metricsFacade: jasmine.SpyObj<MetricsFacade>;

  beforeEach(async () => {
    metrics$ = new Subject<Metrics>();
    users$ = new BehaviorSubject<KeycloakUser[]>(users);
    authFacade = jasmine.createSpyObj<AuthFacade>('AuthFacade', ['loadKeycloakUsers', 'getAllUsers']);
    authFacade.getAllUsers.and.returnValue(users$);
    metricsFacade = jasmine.createSpyObj<MetricsFacade>('MetricsFacade', ['loadMetrics'], { metrics$ });

    await TestBed.configureTestingModule({
      imports: [MetricsMonitoringComponent],
      providers: [
        provideTranslateService(),
        { provide: AuthFacade, useValue: authFacade },
        { provide: MetricsFacade, useValue: metricsFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsMonitoringComponent);
    fixture.detectChanges();
  });

  function tiles(): Array<{ icon: string; value: string; description: string }> {
    return Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.row')).map(tile => ({
      icon: tile.querySelector('i')?.className ?? '',
      value: tile.querySelector('.number-display')?.textContent?.trim() ?? '',
      description: tile.querySelector('.description-text')?.textContent?.trim() ?? '',
    }));
  }

  it('should load the metrics and the users', () => {
    expect(metricsFacade.loadMetrics).toHaveBeenCalledTimes(1);
    expect(authFacade.loadKeycloakUsers).toHaveBeenCalledTimes(1);
  });

  it('should show nothing until the metrics are loaded', () => {
    expect(tiles()).toEqual([]);
  });

  it('should show the number of users and the metrics', () => {
    metrics$.next(metrics);
    fixture.detectChanges();

    expect(tiles()).toEqual([
      {
        icon: 'bi bi-person-circle',
        value: '3',
        description: 'monitoring.management.metrics.registered-users',
      },
      {
        icon: 'bi bi-download',
        value: '57',
        description: 'monitoring.management.metrics.downloads-registration-formular',
      },
      {
        icon: 'bi bi-question-circle',
        value: '12',
        description: 'monitoring.management.metrics.race-registration-requests',
      },
      {
        icon: 'bi bi-check-square',
        value: '9',
        description: 'monitoring.management.metrics.race-registration-approvals',
      },
    ]);
  });

  it('should show zero users when no users exist', () => {
    users$.next([]);
    metrics$.next(metrics);
    fixture.detectChanges();

    expect(tiles()[0].value).toBe('0');
  });

  it('should update the number of users when the users change', () => {
    metrics$.next(metrics);
    fixture.detectChanges();

    users$.next([...users, { id: 'user-4', username: 'neu' }]);
    fixture.detectChanges();

    expect(tiles()[0].value).toBe('4');
  });
});
