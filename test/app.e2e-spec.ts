import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

describe('App (e2e)', () => {
  let app: INestApplication;
  let mongo: MongoMemoryServer;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    const { hostname, port } = new URL(mongo.getUri());

    // The e2e test has to provide configuration through the environment, like production does.
    // eslint-disable-next-line no-restricted-syntax
    Object.assign(process.env, {
      NODE_ENV: 'test',
      LOG_LEVEL: 'silent',
      MONGO_HOST: hostname,
      MONGO_PORT: port,
      MONGO_DB_NAME: 'i18nshaman-e2e',
      MONGO_DB_USER: '',
      MONGO_DB_PASSWORD: '',
      MONGO_AUTH_SOURCE: '',
    });

    // Imported after the environment is set: configuration is read on module load.
    const { AppModule } = await import('../src/app.module');

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    // The database provider uses the default mongoose connection, which app.close() does not end.
    await mongoose.disconnect();
    await mongo?.stop();
  });

  it('GET /health', () => request(app.getHttpServer())
    .get('/health')
    .expect(200)
    .expect(({ body }) => {
      expect(body.success).toBe(true);
      expect(body.data).toEqual({ status: 'ok' });
    }));

  it('rejects unauthenticated access to projects', () => request(app.getHttpServer())
    .get('/getUserProjects')
    .expect(401));
});
