import { TimeOffService } from '../../src/time-off/time-off.service'
import { TimeOffEntity } from '../../src/time-off/time-off.entity'
import { HttpException, HttpStatus } from '@nestjs/common'

function makeEntity(): TimeOffEntity {
  return {
    id: 't1',
    employeeId: 'e1',
    locationId: 'l1',
    startDate: '',
    endDate: '',
    days: 2,
    status: 'PENDING',
    hcmRefId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as any
}

describe('TimeOffService concurrency', () => {
  it('allows only one concurrent request for same employee/location (409 on second)', async () => {
    const balanceSvc: any = {
      reserveBalance: jest.fn().mockResolvedValue(undefined),
      releaseReserved: jest.fn().mockResolvedValue(undefined),
      getBalance: jest.fn(),
    }
    const repo: any = {
      create: jest.fn().mockImplementation(() => makeEntity()),
      save: jest.fn().mockImplementation((e: any) => Promise.resolve(e)),
      findOne: jest.fn().mockResolvedValue(null),
    }
    const hcmAdapter: any = {
      deduct: jest.fn().mockResolvedValue({ refId: 'hcm-001' }),
      getBalance: jest.fn(),
    }

    const svc1 = new TimeOffService(balanceSvc, repo, hcmAdapter)
    const svc2 = new TimeOffService(balanceSvc, repo, hcmAdapter)

    const p1 = svc1.createTimeOffRequest({ employeeId: 'e1', locationId: 'l1', days: 2, startDate: '', endDate: '' })
    const p2 = svc2.createTimeOffRequest({ employeeId: 'e1', locationId: 'l1', days: 2, startDate: '', endDate: '' })

    const res = await Promise.allSettled([p1, p2])
    const fulfilled = res.filter(r => r.status === 'fulfilled').length
    const rejected = res.filter(r => r.status === 'rejected').length

    expect(fulfilled).toBe(1)
    expect(rejected).toBe(1)

    // Access the rejected case without strict type narrowing
    const rejectedEntry = res.find(r => (r as any).status === 'rejected') as any;
    if (rejectedEntry) {
      const fail = rejectedEntry.reason;
      expect(fail).toBeInstanceOf(HttpException);
      if (fail instanceof HttpException) {
        expect((fail as any).getStatus()).toBe(HttpStatus.CONFLICT);
      }
    } else {
      throw new Error('Expected a rejected Promise in concurrency test');
    }
  })
})
