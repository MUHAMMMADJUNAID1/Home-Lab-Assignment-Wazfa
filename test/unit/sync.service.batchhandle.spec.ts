import { SyncService } from '../../src/sync/sync.service'
import { BalanceService } from '../../src/balance/balance.service'
import { BalanceEntity } from '../../src/balance/balance.entity'
import { HcmAdapter } from '../../src/hcm/hcm.adapter'

describe('SyncService handleBatchSync', () => {
  let svc: any
  it('applies batch balance updates for each item', async () => {
    const balanceService: any = { applyHcmBalanceUpdate: jest.fn() }
    const balanceRepo: any = { find: jest.fn().mockResolvedValue([]) }
    const hcmAdapter: any = { getBalance: jest.fn() }
    svc = new SyncService(balanceService, balanceRepo, hcmAdapter)
    const payload = { balances: [
      { employeeId: 'e1', locationId: 'l1', balance: 4, version: 1, lastSyncedAt: 't' },
      { employeeId: 'e2', locationId: 'l2', balance: 6, version: 1, lastSyncedAt: 't' }
    ]}
    const res = svc.handleBatchSync(payload as any)
    expect(res.ok).toBe(true)
    expect(balanceService.applyHcmBalanceUpdate).toHaveBeenCalledWith('e1','l1',4,1,'t')
    expect(balanceService.applyHcmBalanceUpdate).toHaveBeenCalledWith('e2','l2',6,1,'t')
  })
  afterAll(() => {
    svc?.onModuleDestroy?.()
  })
})
