import { SyncController } from '../../src/sync/sync.controller'
import { SyncService } from '../../src/sync/sync.service'

describe('SyncController', () => {
  it('POST batch delegates', async () => {
    const service: any = { handleBatchSync: jest.fn().mockReturnValue({ ok: true }) };
    const ctrl = new SyncController(service as any)
    const res = ctrl.batch({ balances: [] } as any)
    expect(service.handleBatchSync).toHaveBeenCalledWith({ balances: [] })
    expect(res).toEqual({ ok: true })
  })
  it('POST realtime delegates', async () => {
    const service: any = { handleRealtimeSync: jest.fn().mockReturnValue({ ok: true }) };
    const ctrl = new SyncController(service as any)
    const res = ctrl.realtime({ foo: 'bar' } as any)
    expect(service.handleRealtimeSync).toHaveBeenCalledWith({ foo: 'bar' })
    expect(res).toEqual({ ok: true })
  })
})
