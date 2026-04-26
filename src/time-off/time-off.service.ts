import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TimeOffEntity } from './time-off.entity';
import { BalanceService } from '../balance/balance.service';
import { HcmAdapter } from '../hcm/hcm.adapter';

@Injectable()
export class TimeOffService {
  private static inflight = new Set<string>();
  constructor(
    private readonly balanceService: BalanceService,
    @InjectRepository(TimeOffEntity)
    private readonly repo: Repository<TimeOffEntity>,
    private readonly hcmAdapter: HcmAdapter,
  ) {}

  private generateId(): string {
    return 'TO-' + Math.random().toString(36).substring(2) + '-' + Date.now().toString(36);
  }

  async createTimeOffRequest(payload: any) {
    const { employeeId, locationId, startDate, endDate, days } = payload;
    if (!employeeId || !locationId || !days) {
      throw new Error('Invalid payload');
    }
    const inflightKey = `${employeeId}:${locationId}`;
    if (TimeOffService.inflight.has(inflightKey)) {
      throw new HttpException('Conflict', HttpStatus.CONFLICT);
    }
    TimeOffService.inflight.add(inflightKey);
    try {
      // Step 1: Reserve balance locally (shadow balance)
      await this.balanceService.reserveBalance(employeeId, locationId, Number(days));
      // Step 2: Create a time-off request in PENDING state
      let to: any = this.repo.create({
        employeeId,
        locationId,
        startDate,
        endDate,
        days: Number(days),
        status: 'PENDING',
        hcmRefId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);
      await this.repo.save(to);

      // Step 3: Deduct against HCM (real-time validation)
      const idempotencyKey = this.generateId();
      try {
        const hcmResult: any = await this.hcmAdapter.deduct(employeeId, locationId, Number(days), idempotencyKey);
        // On success, commit and mark as APPROVED
        to.status = 'APPROVED';
        to.hcmRefId = hcmResult?.refId ?? idempotencyKey;
        await this.repo.save(to);
        return { id: to.id, status: to.status, hcmRefId: to.hcmRefId };
      } catch (err) {
        // On failure, rollback local balance reserve and mark as PENDING_HCM for retry
        await this.balanceService.releaseReserved(employeeId, locationId, Number(days));
        to.status = 'PENDING_HCM';
        await this.repo.save(to);
        return { id: to.id, status: to.status };
      } finally {
        TimeOffService.inflight.delete(inflightKey);
      }
    } catch (err: any) {
      TimeOffService.inflight.delete(inflightKey);
      if (err.message === 'Insufficient balance') {
        throw new HttpException('Insufficient balance', HttpStatus.BAD_REQUEST);
      }
      throw err;
    }
  }

  async approveTimeOff(id: string) {
    const t = await this.repo.findOne({ where: { id } as any });
    if (!t) return { id, status: 'NOT_FOUND' };
    if (t.status === 'APPROVED') return { id, status: 'APPROVED' };
    // Only allow transition from common states
    if (['PENDING', 'PENDING_HCM', 'PENDING_REVIEW'].includes(t.status)) {
      t.status = 'APPROVED';
      await this.repo.save(t);
    }
    return { id: t.id, status: t.status };
  }

  async cancelTimeOff(id: string) {
    const t = await this.repo.findOne({ where: { id } as any });
    if (!t) return { id, status: 'NOT_FOUND' };
    if (t.status === 'CANCELLED') return { id, status: 'CANCELLED' };
    // Release any reserved balance days back to available
    await this.balanceService.releaseReserved(t.employeeId, t.locationId, t.days);
    t.status = 'CANCELLED';
    await this.repo.save(t);
    return { id: t.id, status: t.status };
  }

  async getStatus(id: string) {
    const t = await this.repo.findOne({ where: { id } as any });
    if (!t) return { id, status: 'NOT_FOUND' };
    return { id: t.id, status: t.status, hcmRefId: t.hcmRefId };
  }
}
