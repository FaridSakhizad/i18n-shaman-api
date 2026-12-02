import { startTestDatabase, TestDatabase } from '../../testing/mongo-memory';
import { keyDocs, keyValueDocs, PROJECT_ID } from '../../testing/fixtures';

describe('unique id indexes (MongoDB)', () => {
  let db: TestDatabase;

  beforeAll(async () => {
    db = await startTestDatabase();
  });

  beforeEach(async () => {
    await db.clear();
  });

  afterAll(async () => {
    await db?.stop();
  });

  it('rejects two keys with the same id in one project', async () => {
    const keyModel = db.connection.model('Key');

    await keyModel.create(keyDocs[0]);

    await expect(keyModel.create({ ...keyDocs[0], label: 'other' })).rejects.toMatchObject({ code: 11000 });
  });

  it('allows the same key id in different projects', async () => {
    const keyModel = db.connection.model('Key');

    await keyModel.create(keyDocs[0]);

    await expect(keyModel.create({ ...keyDocs[0], projectId: `${PROJECT_ID}-copy` })).resolves.toBeDefined();
  });

  it('rejects two values with the same id in one project', async () => {
    const keyValueModel = db.connection.model('KeyValue');

    await keyValueModel.create(keyValueDocs[0]);

    await expect(keyValueModel.create({ ...keyValueDocs[0], value: 'other' })).rejects.toMatchObject({ code: 11000 });
  });
});
