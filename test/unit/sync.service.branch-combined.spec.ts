import { SyncService } from '../../src/sync/sync.service'
import { BalanceService } from '../../src/balance/balance.service'
import { BalanceEntity } from '../../src/balance/balance.entity'
import { HcmAdapter } from '../../src/hcm/hcm.adapter'

describe('SyncService reconcile: mixed multiple items', () => {
  it('reconciles multiple items where one succeeds and one fails', async () => {
    const balanceItems = [
      { employeeId: 'e1', locationId: 'l1', balance: 5, version: 1, lastSyncedAt: null } as BalanceEntity,
      { employeeId: 'e2', locationId: 'l2', balance: 5, version: 1, lastSyncedAt: null } as BalanceEntity,
    ];
    const balanceRepo: any = { find: jest.fn().mockResolvedValue(balanceItems) };
    const balanceService: any = { applyHcmBalanceUpdate: jest.fn() };
    const hcmAdapter: any = {
      getBalance: jest.fn().mockImplementation((e: string, l: string) => {
        if (e === 'e1') return Promise.resolve({ balance: 9, version: 2, lastSyncedAt: 't' })
        return Promise.reject(new Error('timeout'))
      })
    };

    const svc = new SyncService(balanceService, balanceRepo, hcmAdapter);
    await (svc as any).reconcileAll();
    expect(balanceService.applyHcmBalanceUpdate).toHaveBeenCalledWith('e1', 'l1', 9, 2, 't');
    // Only one item updated successfully
    expect((balanceService.applyHcmBalanceUpdate as any).mock.calls.length).toBe(1);
    (svc as any).onModuleDestroy?.();
  });
});
