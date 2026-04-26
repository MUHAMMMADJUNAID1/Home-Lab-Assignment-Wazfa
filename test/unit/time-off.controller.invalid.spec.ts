import { TimeOffController } from '../../src/time-off/time-off.controller';
import { TimeOffService } from '../../src/time-off/time-off.service';

describe('TimeOffController invalid payload', () => {
  it('POST with invalid payload should throw', async () => {
    const service: any = { createTimeOffRequest: jest.fn().mockRejectedValue(new Error('Invalid payload')) };
    const ctrl = new TimeOffController(service as any);
    await expect(ctrl.create({} as any)).rejects.toThrow('Invalid payload');
  });
});
