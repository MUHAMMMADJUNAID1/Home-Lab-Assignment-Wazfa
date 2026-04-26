import { SyncService } from '../../src/sync/sync.service'
import { BalanceService } from '../../src/balance/balance.service'
import { BalanceEntity } from '../../src/balance/balance.entity'
import { HcmAdapter } from '../../src/hcm/hcm.adapter'

describe('SyncService reconcile error path', () => {
  it('gracefully handles partial HCM failures during reconcileAll', async () => {
    const balanceItems = [
      { employeeId: 'e1', locationId: 'l1', balance: 5, version: 1, lastSyncedAt: null } as BalanceEntity,
      { employeeId: 'e2', locationId: 'l2', balance: 5, version: 1, lastSyncedAt: null } as BalanceEntity,
    ];
    const balanceRepo: any = { find: jest.fn().mockResolvedValue(balanceItems) };
    const balanceService: any = { applyHcmBalanceUpdate: jest.fn() };
    const hcmAdapter: any = {
      getBalance: jest.fn().mockImplementation((e: string) => {
        if (e === 'e1') return Promise.resolve({ balance: 7, version: 2, lastSyncedAt: 't' })
        return Promise.reject(new Error('timeout'))
      })
    };

    const svc = new SyncService(balanceService, balanceRepo, hcmAdapter);
    try {
      await (svc as any).reconcileAll();
    } finally {
      (svc as any).onModuleDestroy?.();
    }
    expect(balanceService.applyHcmBalanceUpdate).toHaveBeenCalledWith('e1', 'l1', 7, 2, 't');
    // e2 should not have triggered an update due to HCM error
    expect(balanceService.applyHcmBalanceUpdate).not.toHaveBeenCalledWith('e2', 'l2', expect.any(Number), expect.any(Number), expect.any(String));
  });
});
