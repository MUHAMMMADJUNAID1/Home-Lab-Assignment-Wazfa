import { IdempotencyGuard } from '../../src/common/idempotency.guard';
import { ExecutionContext } from '@nestjs/common';

describe('IdempotencyGuard', () => {
  it('allows first request and blocks second identical key on same instance', () => {
    const guard = new IdempotencyGuard();
    const req: any = { headers: { 'idempotency-key': 'abc' } };
    const mockContext: any = {
      switchToHttp: () => ({ getRequest: () => req }),
    };
    const can1 = guard.canActivate(mockContext as unknown as ExecutionContext);
    const can2 = guard.canActivate(mockContext as unknown as ExecutionContext);
    // First call should be allowed, second should be blocked due to inflight tracking
    expect(can1).toBe(true);
    expect(can2).toBe(false);
  });
  it('allows requests with different keys', () => {
    const guard = new IdempotencyGuard();
    const req1: any = { headers: { 'idempotency-key': 'k1' } };
    const ctx1: any = { switchToHttp: () => ({ getRequest: () => req1 }) };
    const req2: any = { headers: { 'idempotency-key': 'k2' } };
    const ctx2: any = { switchToHttp: () => ({ getRequest: () => req2 }) };
    expect(guard.canActivate(ctx1 as unknown as ExecutionContext)).toBe(true);
    expect(guard.canActivate(ctx2 as unknown as ExecutionContext)).toBe(true);
  });
});
