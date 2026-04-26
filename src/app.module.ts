import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BalanceModule } from './balance/balance.module';
import { HealthModule } from './health/health.module';
import { TimeOffModule } from './time-off/time-off.module';
import { SyncModule } from './sync/sync.module';
import { HcmModule } from './hcm/hcm.module';
import { CommonModule } from './common/common.module';
import { MetricsModule } from './metrics/metrics.module';
import { BalanceEntity } from './balance/balance.entity';
import { TimeOffEntity } from './time-off/time-off.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'timeoff.db',
      entities: [BalanceEntity, TimeOffEntity],
      synchronize: true,
    }),
    BalanceModule,
    TimeOffModule,
    SyncModule,
    HcmModule,
    CommonModule,
    MetricsModule,
    HealthModule,
  ],
})
export class AppModule {}
