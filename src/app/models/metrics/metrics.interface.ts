export interface MetricsRaw {
  data: MetricsData;
}

export interface MetricsData {
  // number of online race registration requests
  onlineRegistrations?: number;
  // number of online race registration approvals
  approvedOnlineRegistrations?: number;
  // number of downloads of the registration formular
  downloadedTenders?: number;
}
