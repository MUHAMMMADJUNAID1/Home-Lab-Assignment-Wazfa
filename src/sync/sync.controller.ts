import { Controller, Post, Body } from '@nestjs/common';
import { SyncService } from './sync.service';

@Controller('sync')
export class SyncController {
  constructor(private readonly service: SyncService) {}

  @Post('batch')
  batch(@Body() body: any) {
    return this.service.handleBatchSync(body);
  }

  @Post('realtime')
  realtime(@Body() body: any) {
    return this.service.handleRealtimeSync(body);
  }
}
