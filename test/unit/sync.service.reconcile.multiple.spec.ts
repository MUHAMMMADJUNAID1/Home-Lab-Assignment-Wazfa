import { SyncService } from '../../src/sync/sync.service'
describe('SyncService reconcile multiple', () => {
  it('reconciles multiple balances', async () => {
    const balanceRepo: any = {
      find: jest.fn().mockResolvedValue([
        { employeeId: 'e1', locationId: 'l1', balance: 5, version: 1, lastSyncedAt: null },
        { employeeId: 'e2', locationId: 'l2', balance: 3, version: 1, lastSyncedAt: null },
      ])
    };
    const balanceService: any = { applyHcmBalanceUpdate: jest.fn() };
    const hcmAdapter: any = { getBalance: jest.fn().mockImplementation((e, l) => Promise.resolve({ balance: 7, version: 2, lastSyncedAt: 't' })) };
    const svc = new SyncService(balanceService, balanceRepo, hcmAdapter);
    try {
      await (svc as any).reconcileAll();
      expect(balanceService.applyHcmBalanceUpdate).toHaveBeenCalledWith('e1', 'l1', 7, 2, 't');
      expect(balanceService.applyHcmBalanceUpdate).toHaveBeenCalledWith('e2', 'l2', 7, 2, 't');
    } finally {
      (svc as any).onModuleDestroy?.();
    }
  });
});
