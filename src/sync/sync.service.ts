import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BalanceEntity } from '../balance/balance.entity';
import { BalanceService } from '../balance/balance.service';
import { HcmAdapter } from '../hcm/hcm.adapter';

@Injectable()
export class SyncService implements OnModuleDestroy {
  private reconcileTimer?: NodeJS.Timeout;
  constructor(
    private readonly balanceService: BalanceService,
    @InjectRepository(BalanceEntity)
    private readonly balanceRepo: Repository<BalanceEntity>,
    private readonly hcmAdapter: HcmAdapter,
  ) {
    this.startReconciliation();
  }
  private startReconciliation() {
    // Guard: only start reconciliation if a balanceRepo with a find() method is provided
    if (!this.balanceRepo || typeof (this.balanceRepo as any).find !== 'function') {
      return;
    }
    // Basic reconciliation every 60 seconds; can be tuned
    this.reconcileTimer = setInterval(() => {
      this.reconcileAll().catch((err) => console.error(' reconciliation error', err));
    }, 60_000);
  }

  async reconcileAll() {
    const rows = await this.balanceRepo.find();
    for (const b of rows) {
      try {
        const hcm = await this.hcmAdapter.getBalance(b.employeeId, b.locationId);
        await this.balanceService.applyHcmBalanceUpdate(b.employeeId, b.locationId, hcm.balance, hcm.version, hcm.lastSyncedAt);
      } catch (e) {
        // swallow non-fatal errors; reconciliation will retry next interval
      }
    }
  }

  onModuleDestroy(): void {
    if (this.reconcileTimer) {
      clearInterval(this.reconcileTimer);
      this.reconcileTimer = undefined;
    }
  }

  handleBatchSync(payload: any) {
    const balances = payload?.balances ?? payload?.items ?? [];
    // Apply batch updates sequentially for simplicity; could parallelize if needed
    const results = [] as any[];
    for (const b of balances) {
      const { employeeId, locationId, balance, version, lastSyncedAt } = b;
      // Use balanceService to apply update; if fails, continue for resilience
      // We ignore errors in this skeleton for now
      // @ts-ignore
      this.balanceService.applyHcmBalanceUpdate?.(employeeId, locationId, balance, version, lastSyncedAt);
      results.push({ employeeId, locationId, balance });
    }
    return { ok: true, updated: results.length };
  }

  async handleRealtimeSync(payload: any) {
    const b = payload || {};
    const { employeeId, locationId, balance, version, lastSyncedAt } = b;
    if (employeeId && locationId) {
      // Apply single balance update
      await this.balanceService.applyHcmBalanceUpdate?.(employeeId, locationId, balance, version, lastSyncedAt);
      return { ok: true };
    }
    return { ok: false, error: 'Invalid payload' };
  }
}
