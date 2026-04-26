import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BalanceModule } from '../balance/balance.module';
import { HcmModule } from '../hcm/hcm.module';
import { BalanceEntity } from '../balance/balance.entity';
import { SyncService } from './sync.service';
import { SyncController } from './sync.controller';

@Module({
  imports: [BalanceModule, HcmModule, TypeOrmModule.forFeature([BalanceEntity])],
  controllers: [SyncController],
  providers: [SyncService],
})
export class SyncModule {}
