import { SyncService } from '../../src/sync/sync.service'
import { BalanceService } from '../../src/balance/balance.service'
import { BalanceEntity } from '../../src/balance/balance.entity'
import { HcmAdapter } from '../../src/hcm/hcm.adapter'

describe('SyncService handleRealtimeSync', () => {
  let svc: any
  it('applies single balance update for realtime', async () => {
    const balanceService: any = { applyHcmBalanceUpdate: jest.fn() }
    const balanceRepo: any = { find: jest.fn().mockResolvedValue([]) }
    const hcmAdapter: any = { getBalance: jest.fn() }
    svc = new SyncService(balanceService, balanceRepo, hcmAdapter)
    const payload = { employeeId: 'e1', locationId: 'l1', balance: 3, version: 2, lastSyncedAt: 't' }
    const res = svc.handleRealtimeSync(payload as any)
    expect(res.ok).toBe(true)
    expect(balanceService.applyHcmBalanceUpdate).toHaveBeenCalledWith('e1','l1',3,2,'t')
  })
  afterAll(() => {
    svc?.onModuleDestroy?.()
  })
})
