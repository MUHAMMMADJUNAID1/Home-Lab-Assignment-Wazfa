import { TimeOffController } from '../../src/time-off/time-off.controller'
import { TimeOffService } from '../../src/time-off/time-off.service'

describe('TimeOffController', () => {
  it('POST delegates to createTimeOffRequest', async () => {
    const service: any = { createTimeOffRequest: jest.fn().mockResolvedValue({ id: 'req-1', status: 'PENDING' }) }
    const ctrl = new TimeOffController(service)
    const res = await ctrl.create({ employeeId: 'e1', locationId: 'l1', days: 1, startDate: '', endDate: '' })
    expect(service.createTimeOffRequest).toHaveBeenCalled()
    expect(res).toEqual({ id: 'req-1', status: 'PENDING' })
  })

  it('GET delegates to getStatus', async () => {
    const service: any = { getStatus: jest.fn().mockResolvedValue({ id: 'req-1', status: 'APPROVED' }) }
    const ctrl = new TimeOffController(service)
    const res = await ctrl.get('req-1')
    expect(service.getStatus).toHaveBeenCalledWith('req-1')
    expect(res).toEqual({ id: 'req-1', status: 'APPROVED' })
  })

  it('PATCH approve delegates', async () => {
    const service: any = { approveTimeOff: jest.fn().mockResolvedValue({ id: 'req-1', status: 'APPROVED' }) }
    const ctrl = new TimeOffController(service)
    const res = await ctrl.approve('req-1')
    expect(service.approveTimeOff).toHaveBeenCalledWith('req-1')
    expect(res).toEqual({ id: 'req-1', status: 'APPROVED' })
  })

  it('PATCH cancel delegates', async () => {
    const service: any = { cancelTimeOff: jest.fn().mockResolvedValue({ id: 'req-1', status: 'CANCELLED' }) }
    const ctrl = new TimeOffController(service)
    const res = await ctrl.cancel('req-1')
    expect(service.cancelTimeOff).toHaveBeenCalledWith('req-1')
    expect(res).toEqual({ id: 'req-1', status: 'CANCELLED' })
  })
})
