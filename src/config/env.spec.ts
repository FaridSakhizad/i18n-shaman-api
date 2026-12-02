import { buildMongoUri } from './env';

describe('buildMongoUri', () => {
  it('builds a URI with credentials and auth source', () => {
    expect(buildMongoUri({
      MONGO_DB_USER: 'user',
      MONGO_DB_PASSWORD: 'p@ss:word',
      MONGO_HOST: 'localhost',
      MONGO_PORT: 27017,
      MONGO_DB_NAME: 'i18nShaman',
      MONGO_AUTH_SOURCE: 'admin',
    })).toBe('mongodb://user:p%40ss%3Aword@localhost:27017/i18nShaman?authSource=admin');
  });

  it('omits credentials and auth source when they are not set', () => {
    expect(buildMongoUri({
      MONGO_HOST: 'localhost',
      MONGO_PORT: 27017,
      MONGO_DB_NAME: 'i18nShaman',
    })).toBe('mongodb://localhost:27017/i18nShaman');
  });
});
