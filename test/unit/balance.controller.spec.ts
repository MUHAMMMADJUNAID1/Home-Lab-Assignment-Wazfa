import { BalanceController } from '../../src/balance/balance.controller'
import { BalanceService } from '../../src/balance/balance.service'

describe('BalanceController', () => {
  it('delegates to BalanceService.getBalance', async () => {
    const service: any = { getBalance: jest.fn().mockResolvedValue({ employeeId: 'e1', locationId: 'l1', balance: 5 }) }
    const ctrl = new BalanceController(service)
    const res = await ctrl.getBalance('e1', 'l1')
    expect(service.getBalance).toHaveBeenCalledWith('e1', 'l1')
    expect(res).toEqual({ employeeId: 'e1', locationId: 'l1', balance: 5 })
  })
})
