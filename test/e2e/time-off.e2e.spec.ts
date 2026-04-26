import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../src/app.module';

describe('TimeOff E2E', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    await app.init();
  });

  it('placeholder endpoint test', async () => {
    const res = await request(app.getHttpServer()).get('/health');
    // Health endpoint placeholder; ensure server responds
    expect(res.status).toBeGreaterThanOrEqual(200);
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });
});
