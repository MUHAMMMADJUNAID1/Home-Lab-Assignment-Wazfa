import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../../src/app.module';
import request from 'supertest';

describe('Metrics integration', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    await app.init();
  });

  it('GET /metrics returns a snapshot', async () => {
    const res = await request(app.getHttpServer()).get('/metrics');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('reconciliationsCompleted');
    expect(res.body).toHaveProperty('reconciledItems');
    expect(res.body).toHaveProperty('failedReconciliations');
  });

  afterAll(async () => {
    if (app) await app.close();
  });
});
