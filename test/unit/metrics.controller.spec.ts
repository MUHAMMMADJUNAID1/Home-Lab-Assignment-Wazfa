import { MetricsController } from '../../src/metrics/metrics.controller';
import { MetricsService } from '../../src/metrics/metrics.service';

describe('MetricsController', () => {
  it('GET returns current metrics snapshot', () => {
    const svc = new MetricsService();
    const ctrl = new MetricsController(svc);
    expect(ctrl.get()).toEqual(svc.toJSON());
  });
});
