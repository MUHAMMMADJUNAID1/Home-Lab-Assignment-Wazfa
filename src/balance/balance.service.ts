import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BalanceEntity } from './balance.entity';

@Injectable()
export class BalanceService {
  constructor(
    @InjectRepository(BalanceEntity)
    private balanceRepo: Repository<BalanceEntity>,
  ) { }

  async getBalance(employeeId: string, locationId: string) {
    let b = await this.balanceRepo.findOne({ where: { employeeId, locationId } });
    if (!b) {
      b = this.balanceRepo.create({ employeeId, locationId, balance: 0, reserved: 0, lastSyncedAt: null } as any) as unknown as BalanceEntity;
      await this.balanceRepo.save(b as any);
    }
    return {
      employeeId: b?.employeeId,
      locationId: b?.locationId,
      balance: b?.balance,
      reserved: b?.reserved,
      version: b?.version,
      lastSyncedAt: b?.lastSyncedAt,
      stale: false
    };
  }

  async reserveBalance(employeeId: string, locationId: string, days: number) {
    const b = await this.balanceRepo.findOne({ where: { employeeId, locationId } });
    if (!b) {
      // initialize if missing
      const created = this.balanceRepo.create({ employeeId, locationId, balance: 0, reserved: 0, lastSyncedAt: null } as any) as unknown as BalanceEntity;
      await this.balanceRepo.save(created as any);
      // re-fetch
      const fresh = await this.balanceRepo.findOne({ where: { employeeId, locationId } });
      if (!fresh) throw new Error('Balance record creation failed');
      if (fresh.balance < days) throw new Error('Insufficient balance');
      fresh.balance -= days;
      fresh.reserved += days;
      await this.balanceRepo.save(fresh);
      return fresh;
    }
    if (b.balance < days) throw new Error('Insufficient balance');
    b.balance -= days;
    b.reserved += days;
    await this.balanceRepo.save(b);
    return b;
  }

  async releaseReserved(employeeId: string, locationId: string, days: number) {
    const b = await this.balanceRepo.findOne({ where: { employeeId, locationId } });
    if (!b) throw new Error('Balance not found');
    b.balance += days;
    b.reserved -= days;
    if (b.reserved < 0) b.reserved = 0;
    await this.balanceRepo.save(b);
    return b;
  }

  async applyHcmBalanceUpdate(employeeId: string, locationId: string, balance: number, version?: number, lastSyncedAt?: string) {
    let b = await this.balanceRepo.findOne({ where: { employeeId, locationId } });
    if (!b) {
      b = this.balanceRepo.create({ employeeId, locationId, balance, reserved: 0, lastSyncedAt: lastSyncedAt ?? null } as any) as unknown as BalanceEntity;
      await this.balanceRepo.save(b as any);
      return b;
    }
    const canUpdate = typeof version === 'number' ? version > b.version : true;
    if (canUpdate) {
      b.balance = balance;
      if (lastSyncedAt) b.lastSyncedAt = lastSyncedAt;
      await this.balanceRepo.save(b as any);
    }
    return b;
  }
}
