import { Controller, Post, Body, Get, Param, Patch } from '@nestjs/common';
import { TimeOffService } from './time-off.service';

@Controller('time-off-requests')
export class TimeOffController {
  constructor(private readonly service: TimeOffService) {}

  @Post()
  async create(@Body() body: any) {
    const result = await this.service.createTimeOffRequest(body);
    return result;
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return this.service.getStatus(id);
  }

  @Patch(':id/approve')
  async approve(@Param('id') id: string) {
    const res = await this.service.approveTimeOff(id);
    return res;
  }

  @Patch(':id/cancel')
  async cancel(@Param('id') id: string) {
    const res = await this.service.cancelTimeOff(id);
    return res;
  }
}
