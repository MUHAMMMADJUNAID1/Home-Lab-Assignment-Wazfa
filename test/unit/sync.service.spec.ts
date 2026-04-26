import { SyncService } from '../../src/sync/sync.service'
import { BalanceService } from '../../src/balance/balance.service'
import { HcmAdapter } from '../../src/hcm/hcm.adapter'
import { BalanceEntity } from '../../src/balance/balance.entity'

describe('SyncService', () => {
  it('handleBatchSync calls balanceService for each item', async () => {
    const balanceService: any = { applyHcmBalanceUpdate: jest.fn() };
    const balanceRepo: any = {};
    const hcmAdapter: any = { getBalance: jest.fn() };
    const svc = new SyncService(balanceService, balanceRepo, hcmAdapter);
    const payload = { balances: [ { employeeId: 'e1', locationId: 'l1', balance: 10, version: 1, lastSyncedAt: 't' } ] };
    const res = svc.handleBatchSync(payload as any);
    expect(res).toHaveProperty('ok', true);
    expect(balanceService.applyHcmBalanceUpdate).toHaveBeenCalledWith('e1', 'l1', 10, 1, 't');
  });

  it('handleRealtimeSync calls balanceService for one item', async () => {
    const balanceService: any = { applyHcmBalanceUpdate: jest.fn() };
    const balanceRepo: any = {};
    const hcmAdapter: any = { getBalance: jest.fn() };
    const svc = new SyncService(balanceService, balanceRepo, hcmAdapter);
    const payload = { employeeId: 'e1', locationId: 'l1', balance: 5, version: 2, lastSyncedAt: 't2' };
    const res = svc.handleRealtimeSync(payload as any);
    expect(res).toHaveProperty('ok', true);
    expect(balanceService.applyHcmBalanceUpdate).toHaveBeenCalledWith('e1', 'l1', 5, 2, 't2');
  });
});
