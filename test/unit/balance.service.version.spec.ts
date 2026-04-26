import { BalanceService } from '../../src/balance/balance.service';
import { BalanceEntity } from '../../src/balance/balance.entity';

describe('BalanceService.applyHcmBalanceUpdate (version gating)', () => {
  it('updates when version is newer', async () => {
    const existing = { employeeId: 'e1', locationId: 'l1', balance: 5, reserved: 0, version: 1, lastSyncedAt: null } as any;
    const repo: any = {
      findOne: jest.fn().mockResolvedValue(existing),
      save: jest.fn().mockImplementation((arg: any) => Promise.resolve(arg)),
    };
    const svc = new BalanceService(repo);
    const updated = await svc.applyHcmBalanceUpdate('e1', 'l1', 8, 2, 't');
    expect(updated.balance).toBe(8);
    expect(repo.save).toHaveBeenCalled();
    const savedArg = (repo.save as jest.Mock).mock.calls[0][0];
    expect(savedArg.balance).toBe(8);
    expect(savedArg.lastSyncedAt).toBe('t');
  });

  it('does not update when version is not newer', async () => {
    const existing = { employeeId: 'e1', locationId: 'l1', balance: 5, reserved: 0, version: 3, lastSyncedAt: null } as any;
    const repo: any = {
      findOne: jest.fn().mockResolvedValue(existing),
      save: jest.fn(),
    };
    const svc = new BalanceService(repo);
    const updated = await svc.applyHcmBalanceUpdate('e1', 'l1', 4, 1, 't2');
    expect(repo.save).not.toHaveBeenCalled();
    expect(updated.balance).toBe(5);
  });
});
