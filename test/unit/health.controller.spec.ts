import { HealthController } from '../../src/health/health.controller'

describe('HealthController', () => {
  it('GET /health returns liveness and connectivity state', () => {
    const ctrl = new HealthController();
    const res = ctrl.check();
    expect(res).toHaveProperty('status');
    expect(res.status).toBe('ok');
    expect(res).toHaveProperty('timestamp');
  });
});
