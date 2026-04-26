import { MetricsService } from '../../src/metrics/metrics.service';

describe('MetricsService', () => {
  it('increments and exposes metrics', () => {
    const svc = new MetricsService();
    expect(svc.toJSON()).toEqual({ reconciliationsCompleted: 0, reconciledItems: 0, failedReconciliations: 0 });
    svc.incReconciled(3);
    svc.incCompleted(2);
    svc.incFailures(1);
    expect(svc.toJSON()).toEqual({ reconciliationsCompleted: 2, reconciledItems: 3, failedReconciliations: 1 });
  });
});
