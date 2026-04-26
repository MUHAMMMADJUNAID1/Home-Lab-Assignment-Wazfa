import { TimeOffService } from '../../src/time-off/time-off.service';
import { TimeOffEntity } from '../../src/time-off/time-off.entity';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeEntity(partial: Partial<TimeOffEntity> = {}): TimeOffEntity {
  return {
    id: 'req-uuid-1',
    employeeId: 'e1',
    locationId: 'l1',
    startDate: '2024-06-01',
    endDate: '2024-06-05',
    days: 3,
    status: 'PENDING',
    hcmRefId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...partial,
  } as TimeOffEntity;
}

function makeRepo(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    ...overrides,
  } as any;
}

function makeBalanceService(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    reserveBalance: jest.fn().mockResolvedValue(undefined),
    releaseReserved: jest.fn().mockResolvedValue(undefined),
    getBalance: jest.fn(),
    ...overrides,
  } as any;
}

function makeHcmAdapter(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    deduct: jest.fn().mockResolvedValue({ refId: 'hcm-ref-001' }),
    getBalance: jest.fn(),
    setSilentError: jest.fn(),
    ...overrides,
  } as any;
}

// ---------------------------------------------------------------------------
// createTimeOffRequest
// ---------------------------------------------------------------------------
describe('TimeOffService.createTimeOffRequest', () => {
  it('returns APPROVED status when HCM deduct succeeds', async () => {
    const entity = makeEntity();
    const repo = makeRepo({
      create: jest.fn().mockReturnValue(entity),
      save: jest.fn().mockResolvedValue(entity),
    });
    const balanceSvc = makeBalanceService();
    const hcm = makeHcmAdapter();
    const svc = new TimeOffService(balanceSvc, repo, hcm);

    const result = await svc.createTimeOffRequest({
      employeeId: 'e1',
      locationId: 'l1',
      startDate: '2024-06-01',
      endDate: '2024-06-05',
      days: 3,
    });

    expect(balanceSvc.reserveBalance).toHaveBeenCalledWith('e1', 'l1', 3);
    expect(hcm.deduct).toHaveBeenCalledWith('e1', 'l1', 3, expect.any(String));
    expect(result.status).toBe('APPROVED');
    expect(result.hcmRefId).toBe('hcm-ref-001');
  });

  it('falls back to PENDING_HCM and releases reservation when HCM deduct fails', async () => {
    const entity = makeEntity();
    const repo = makeRepo({
      create: jest.fn().mockReturnValue(entity),
      save: jest.fn().mockResolvedValue(entity),
    });
    const balanceSvc = makeBalanceService();
    const hcm = makeHcmAdapter({
      deduct: jest.fn().mockRejectedValue(new Error('HCM deduct failed')),
    });
    const svc = new TimeOffService(balanceSvc, repo, hcm);

    const result = await svc.createTimeOffRequest({
      employeeId: 'e1',
      locationId: 'l1',
      startDate: '2024-06-01',
      endDate: '2024-06-05',
      days: 3,
    });

    expect(balanceSvc.releaseReserved).toHaveBeenCalledWith('e1', 'l1', 3);
    expect(result.status).toBe('PENDING_HCM');
    expect(result).not.toHaveProperty('hcmRefId');
  });

  it('falls back to PENDING_HCM on silent HCM error', async () => {
    const entity = makeEntity();
    const repo = makeRepo({
      create: jest.fn().mockReturnValue(entity),
      save: jest.fn().mockResolvedValue(entity),
    });
    const balanceSvc = makeBalanceService();
    const hcm = makeHcmAdapter({
      deduct: jest.fn().mockRejectedValue(new Error('Silent HCM error')),
    });
    const svc = new TimeOffService(balanceSvc, repo, hcm);

    const result = await svc.createTimeOffRequest({
      employeeId: 'e1',
      locationId: 'l1',
      startDate: '2024-06-01',
      endDate: '2024-06-05',
      days: 3,
    });

    expect(result.status).toBe('PENDING_HCM');
    expect(balanceSvc.releaseReserved).toHaveBeenCalled();
  });

  it('throws "Invalid payload" when employeeId is missing', async () => {
    const svc = new TimeOffService(makeBalanceService(), makeRepo(), makeHcmAdapter());

    await expect(
      svc.createTimeOffRequest({ locationId: 'l1', days: 3 }),
    ).rejects.toThrow('Invalid payload');
  });

  it('throws "Invalid payload" when days is missing', async () => {
    const svc = new TimeOffService(makeBalanceService(), makeRepo(), makeHcmAdapter());

    await expect(
      svc.createTimeOffRequest({ employeeId: 'e1', locationId: 'l1' }),
    ).rejects.toThrow('Invalid payload');
  });

  it('throws when reserveBalance throws (insufficient balance)', async () => {
    const balanceSvc = makeBalanceService({
      reserveBalance: jest.fn().mockRejectedValue(new Error('Insufficient balance')),
    });
    const svc = new TimeOffService(balanceSvc, makeRepo(), makeHcmAdapter());

    await expect(
      svc.createTimeOffRequest({ employeeId: 'e1', locationId: 'l1', days: 999 }),
    ).rejects.toThrow('Insufficient balance');
  });

  it('uses refId from HCM response when available', async () => {
    const entity = makeEntity();
    const repo = makeRepo({
      create: jest.fn().mockReturnValue(entity),
      save: jest.fn().mockResolvedValue(entity),
    });
    const hcm = makeHcmAdapter({
      deduct: jest.fn().mockResolvedValue({ refId: 'HCM-CUSTOM-REF' }),
    });
    const svc = new TimeOffService(makeBalanceService(), repo, hcm);

    const result = await svc.createTimeOffRequest({
      employeeId: 'e1',
      locationId: 'l1',
      days: 2,
    });

    expect(result.hcmRefId).toBe('HCM-CUSTOM-REF');
  });

  it('falls back to idempotency key as hcmRefId when HCM returns no refId', async () => {
    const entity = makeEntity();
    const repo = makeRepo({
      create: jest.fn().mockReturnValue(entity),
      save: jest.fn().mockResolvedValue(entity),
    });
    const hcm = makeHcmAdapter({
      deduct: jest.fn().mockResolvedValue({}), // no refId in response
    });
    const svc = new TimeOffService(makeBalanceService(), repo, hcm);

    const result = await svc.createTimeOffRequest({
      employeeId: 'e1',
      locationId: 'l1',
      days: 2,
    });

    expect(result.hcmRefId).toMatch(/^TO-/); // falls back to generated idempotency key
  });
});

// ---------------------------------------------------------------------------
// approveTimeOff / cancelTimeOff
// ---------------------------------------------------------------------------
describe('TimeOffService.approveTimeOff', () => {
  it('returns APPROVED status for the given id', async () => {
    const entity = { id: 'req-123', status: 'PENDING', employeeId: 'e1', locationId: 'l1', days: 1 } as any;
    const repo = makeRepo({
      findOne: jest.fn().mockResolvedValue(entity),
      save: jest.fn().mockResolvedValue({ ...entity, status: 'APPROVED' }),
    });
    const svc = new TimeOffService(makeBalanceService(), repo, makeHcmAdapter());
    const result = await svc.approveTimeOff('req-123');
    expect(result).toEqual({ id: 'req-123', status: 'APPROVED' });
  });
});

describe('TimeOffService.cancelTimeOff', () => {
  it('returns CANCELLED status for the given id', async () => {
    const entity = { id: 'req-123', status: 'PENDING', employeeId: 'e1', locationId: 'l1', days: 1 } as any;
    const repo = makeRepo({ findOne: jest.fn().mockResolvedValue(entity), save: jest.fn().mockResolvedValue({ ...entity, status: 'CANCELLED' }) });
    const svc = new TimeOffService(makeBalanceService(), repo, makeHcmAdapter());
    const result = await svc.cancelTimeOff('req-123');
    expect(result).toEqual({ id: 'req-123', status: 'CANCELLED' });
  });
});

// ---------------------------------------------------------------------------
// getStatus
// ---------------------------------------------------------------------------
describe('TimeOffService.getStatus', () => {
  it('returns status and hcmRefId for a known request', async () => {
    const entity = makeEntity({ id: 'req-abc', status: 'APPROVED', hcmRefId: 'HCM-001' });
    const repo = makeRepo({
      findOne: jest.fn().mockResolvedValue(entity),
    });
    const svc = new TimeOffService(makeBalanceService(), repo, makeHcmAdapter());

    const result = await svc.getStatus('req-abc');

    expect(result).toEqual({ id: 'req-abc', status: 'APPROVED', hcmRefId: 'HCM-001' });
  });

  it('returns NOT_FOUND status for an unknown id', async () => {
    const repo = makeRepo({
      findOne: jest.fn().mockResolvedValue(null),
    });
    const svc = new TimeOffService(makeBalanceService(), repo, makeHcmAdapter());

    const result = await svc.getStatus('unknown-id');

    expect(result).toEqual({ id: 'unknown-id', status: 'NOT_FOUND' });
  });
});
