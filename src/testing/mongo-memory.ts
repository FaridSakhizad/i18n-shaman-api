import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose, { Connection } from 'mongoose';
import { ProjectSchema } from '../translations/schemas/Project.schema';
import { KeySchema } from '../translations/schemas/Key.schema';
import { KeyValueSchema } from '../translations/schemas/KeyValue.schema';
import { RawLanguageSchema } from '../translations/schemas/RawLanguage.schema';

export interface TestDatabase {
  connection: Connection;
  providers: { provide: string; useValue: unknown }[];
  clear: () => Promise<void>;
  stop: () => Promise<void>;
}

/**
 * Starts an in-memory MongoDB and returns Nest providers for the translation models,
 * registered under the same tokens and model names as in production.
 */
export const startTestDatabase = async (): Promise<TestDatabase> => {
  const server = await MongoMemoryServer.create();
  const connection = await mongoose.createConnection(server.getUri(), { dbName: 'i18nshaman-test' }).asPromise();

  const projectModel = connection.model('Project', ProjectSchema);
  const keyModel = connection.model('Key', KeySchema);
  const keyValueModel = connection.model('KeyValue', KeyValueSchema);
  const rawLanguageModel = connection.model('Language', RawLanguageSchema);

  // Build indexes (including unique ones) before tests write data.
  await Promise.all([projectModel, keyModel, keyValueModel, rawLanguageModel].map((model) => model.init()));

  return {
    connection,
    providers: [
      { provide: 'PROJECT_MODEL', useValue: projectModel },
      { provide: 'KEY_MODEL', useValue: keyModel },
      { provide: 'KEY_VALUE_MODEL', useValue: keyValueModel },
      { provide: 'RAW_LANGUAGE_MODEL', useValue: rawLanguageModel },
    ],
    clear: async () => {
      await Promise.all(Object.values(connection.collections).map((collection) => collection.deleteMany({})));
    },
    stop: async () => {
      await connection.close();
      await server.stop();
    },
  };
};
