import { Module } from '@nestjs/common';
import { IdempotencyGuard } from './idempotency.guard';
import { VersionLockGuard } from './version-lock.guard';
import { HttpExceptionFilter } from './http-exception.filter';

@Module({
  providers: [IdempotencyGuard, VersionLockGuard, HttpExceptionFilter],
  exports: [IdempotencyGuard, VersionLockGuard, HttpExceptionFilter],
})
export class CommonModule {}
