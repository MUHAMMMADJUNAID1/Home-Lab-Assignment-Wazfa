import { BalanceService } from '../../src/balance/balance.service';
import { BalanceEntity } from '../../src/balance/balance.entity';

/** Build a minimal mock of a TypeORM Repository<BalanceEntity> */
function makeMockRepo(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    ...overrides,
  } as any;
}

/** Factory that returns a plain BalanceEntity-shaped object */
function makeBalance(
  partial: Partial<BalanceEntity> = {},
): BalanceEntity {
  return {
    id: 'uuid-1',
    employeeId: 'e1',
    locationId: 'l1',
    balance: 10,
    reserved: 0,
    version: 1,
    lastSyncedAt: null,
    ...partial,
  } as BalanceEntity;
}

// ---------------------------------------------------------------------------
// getBalance
// ---------------------------------------------------------------------------
describe('BalanceService.getBalance', () => {
  it('returns existing balance record', async () => {
    const record = makeBalance({ balance: 5, reserved: 2 });
    const repo = makeMockRepo({
      findOne: jest.fn().mockResolvedValue(record),
    });
    const svc = new BalanceService(repo);

    const res = await svc.getBalance('e1', 'l1');

    expect(repo.findOne).toHaveBeenCalledWith({ where: { employeeId: 'e1', locationId: 'l1' } });
    expect(res).toMatchObject({
      employeeId: 'e1',
      locationId: 'l1',
      balance: 5,
      reserved: 2,
      version: 1,
      lastSyncedAt: null,
      stale: false,
    });
  });

  it('creates a default record when none exists and returns balance=0', async () => {
    const created = makeBalance({ balance: 0, reserved: 0 });
    const repo = makeMockRepo({
      findOne: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockReturnValue(created),
      save: jest.fn().mockResolvedValue(created),
    });
    const svc = new BalanceService(repo);

    const res = await svc.getBalance('e1', 'l1');

    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({ employeeId: 'e1', locationId: 'l1', balance: 0, reserved: 0 }),
    );
    expect(repo.save).toHaveBeenCalled();
    expect(res).toHaveProperty('balance', 0);
    expect(res).toHaveProperty('stale', false);
  });
});

// ---------------------------------------------------------------------------
// reserveBalance
// ---------------------------------------------------------------------------
describe('BalanceService.reserveBalance', () => {
  it('deducts balance and increments reserved when sufficient funds exist', async () => {
    const record = makeBalance({ balance: 10, reserved: 0 });
    const repo = makeMockRepo({
      findOne: jest.fn().mockResolvedValue(record),
      save: jest.fn().mockResolvedValue(record),
    });
    const svc = new BalanceService(repo);

    await svc.reserveBalance('e1', 'l1', 3);

    expect(repo.save).toHaveBeenCalled();
    expect(record.balance).toBe(7);
    expect(record.reserved).toBe(3);
  });

  it('throws "Insufficient balance" when balance < requested days', async () => {
    const record = makeBalance({ balance: 2, reserved: 0 });
    const repo = makeMockRepo({
      findOne: jest.fn().mockResolvedValue(record),
    });
    const svc = new BalanceService(repo);

    await expect(svc.reserveBalance('e1', 'l1', 5)).rejects.toThrow('Insufficient balance');
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('initialises a new record and throws "Insufficient balance" when balance=0 and days>0', async () => {
    const created = makeBalance({ balance: 0, reserved: 0 });
    // findOne returns null first time (record missing), then the freshly created record
    const repo = makeMockRepo({
      findOne: jest.fn()
        .mockResolvedValueOnce(null)     // record does not exist
        .mockResolvedValueOnce(created), // after creation
      create: jest.fn().mockReturnValue(created),
      save: jest.fn().mockResolvedValue(created),
    });
    const svc = new BalanceService(repo);

    await expect(svc.reserveBalance('e1', 'l1', 3)).rejects.toThrow('Insufficient balance');
  });

  it('initialises a new record and deducts when fresh balance >= days', async () => {
    const created = makeBalance({ balance: 3, reserved: 0 });
    // findOne returns null first, then the freshly created record
    const repo = makeMockRepo({
      findOne: jest.fn()
        .mockResolvedValueOnce(null) // missing record
        .mockResolvedValueOnce(created), // after create
      create: jest.fn().mockReturnValue(created),
      save: jest.fn().mockResolvedValue(created),
    });
    const svc = new BalanceService(repo);

    const res = await svc.reserveBalance('e1', 'l1', 2);
    // balance should be 3-2 = 1, reserved should be 2
    expect(res.balance).toBe(1);
    expect(res.reserved).toBe(2);
  });

  it('throws if created record cannot be re-fetched', async () => {
    const created = makeBalance({ balance: 0, reserved: 0 });
    const repo = makeMockRepo({
      findOne: jest.fn()
        .mockResolvedValueOnce(null) // record does not exist
        .mockResolvedValueOnce(null), // re-fetch also fails
      create: jest.fn().mockReturnValue(created),
      save: jest.fn().mockResolvedValue(created),
    });
    const svc = new BalanceService(repo);

    await expect(svc.reserveBalance('e1', 'l1', 1)).rejects.toThrow('Balance record creation failed');
  });
});

// ---------------------------------------------------------------------------
// releaseReserved
// ---------------------------------------------------------------------------
describe('BalanceService.releaseReserved', () => {
  it('adds days back to balance and reduces reserved', async () => {
    const record = makeBalance({ balance: 7, reserved: 3 });
    const repo = makeMockRepo({
      findOne: jest.fn().mockResolvedValue(record),
      save: jest.fn().mockResolvedValue(record),
    });
    const svc = new BalanceService(repo);

    await svc.releaseReserved('e1', 'l1', 3);

    expect(record.balance).toBe(10);
    expect(record.reserved).toBe(0);
    expect(repo.save).toHaveBeenCalled();
  });

  it('clamps reserved to 0 if release exceeds reserved amount', async () => {
    const record = makeBalance({ balance: 7, reserved: 1 });
    const repo = makeMockRepo({
      findOne: jest.fn().mockResolvedValue(record),
      save: jest.fn().mockResolvedValue(record),
    });
    const svc = new BalanceService(repo);

    await svc.releaseReserved('e1', 'l1', 5);

    expect(record.reserved).toBe(0); // clamped, not -4
    expect(record.balance).toBe(12);
  });

  it('throws "Balance not found" when record does not exist', async () => {
    const repo = makeMockRepo({
      findOne: jest.fn().mockResolvedValue(null),
    });
    const svc = new BalanceService(repo);

    await expect(svc.releaseReserved('e1', 'l1', 3)).rejects.toThrow('Balance not found');
  });
});
