import { MetricsRaw } from './metrics.interface';
import { Metrics } from './metrics.model';

export class MetricsMapper {
  public static fromMetricsData(metricsRaw: MetricsRaw): Metrics {
    const metricsData = metricsRaw.data;
    return {
      raceRegistrationRequests: metricsData.onlineRegistrations ? metricsData.onlineRegistrations : 0,
      raceRegistrationApprovals: metricsData.approvedOnlineRegistrations ? metricsData.approvedOnlineRegistrations : 0,
      downloadsRegistrationFormular: metricsData.downloadedTenders ? metricsData.downloadedTenders : 0,
    };
  }
}
