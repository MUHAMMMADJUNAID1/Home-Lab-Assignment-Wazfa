import { SyncService } from '../../src/sync/sync.service'
import { BalanceService } from '../../src/balance/balance.service'
import { BalanceEntity } from '../../src/balance/balance.entity'
import { HcmAdapter } from '../../src/hcm/hcm.adapter'

describe('SyncService reconciliation', () => {
  it('reconciles balances by calling HCM and applying updates', async () => {
    const balanceItems = [
      { id: 'bal1', employeeId: 'e1', locationId: 'l1', balance: 5, reserved: 0, version: 1, lastSyncedAt: null },
    ] as BalanceEntity[];
    const balanceRepo: any = {
      find: jest.fn().mockResolvedValue(balanceItems)
    };
    const balanceService: any = { applyHcmBalanceUpdate: jest.fn() };
    const hcmAdapter: any = {
      getBalance: jest.fn().mockImplementation((e: string, l: string) => Promise.resolve({ balance: 6, version: 2, lastSyncedAt: 't2' }))
    };

    const svc = new SyncService(balanceService, balanceRepo, hcmAdapter);
    try {
      // directly invoke reconcileAll
      await (svc as any).reconcileAll();
      expect(balanceService.applyHcmBalanceUpdate).toHaveBeenCalledWith('e1', 'l1', 6, 2, 't2');
    } finally {
      (svc as any).onModuleDestroy?.();
    }
  });

  it('gracefully handles HCM error during reconcile', async () => {
    const balanceItems = [
      { id: 'bal1', employeeId: 'e1', locationId: 'l1', balance: 5, reserved: 0, version: 1, lastSyncedAt: null },
    ] as BalanceEntity[];
    const balanceRepo: any = {
      find: jest.fn().mockResolvedValue(balanceItems)
    };
    const balanceService: any = { applyHcmBalanceUpdate: jest.fn() };
    const hcmAdapter: any = {
      getBalance: jest.fn().mockRejectedValue(new Error('timeout'))
    };

    const svc = new SyncService(balanceService, balanceRepo, hcmAdapter);
    try {
      await (svc as any).reconcileAll();
    } catch {}
    expect(balanceService.applyHcmBalanceUpdate).not.toHaveBeenCalled();
    (svc as any).onModuleDestroy?.();
  });
});
