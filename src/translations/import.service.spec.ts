import { Test } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { Model } from 'mongoose';
import { ImportService } from './import.service';
import { LanguageService } from './language.service';
import { ProjectAccessService } from './project-access.service';
import { startTestDatabase, TestDatabase } from '../testing/mongo-memory';
import { EN, PROJECT_ID, projectDoc, USER_ID } from '../testing/fixtures';

const file = (originalname: string, content: unknown) => ({
  originalname,
  buffer: Buffer.from(typeof content === 'string' ? content : JSON.stringify(content)),
}) as Express.Multer.File;

describe('ImportService (MongoDB)', () => {
  let db: TestDatabase;
  let service: ImportService;
  let languageService: LanguageService;
  let keyModel: Model<any>;
  let keyValueModel: Model<any>;
  let projectModel: Model<any>;

  const importLocales = (files: Express.Multer.File[], metaData: { name: string; code: string }[]) => service.importDataToProject({
    projectId: PROJECT_ID,
    files,
    metaData: JSON.stringify(metaData),
  }, USER_ID);

  const projectLanguageCodes = async () => {
    const project = await projectModel.findOne({ projectId: PROJECT_ID }).lean<{ languages: { code: string }[] }>();

    return project.languages.map(({ code }) => code).sort();
  };

  beforeAll(async () => {
    db = await startTestDatabase();

    const moduleRef = await Test.createTestingModule({
      providers: [ImportService, LanguageService, ProjectAccessService, ...db.providers],
    }).compile();

    service = moduleRef.get(ImportService);
    languageService = moduleRef.get(LanguageService);
    keyModel = db.connection.model('Key');
    keyValueModel = db.connection.model('KeyValue');
    projectModel = db.connection.model('Project');
  });

  beforeEach(async () => {
    jest.restoreAllMocks();
    await db.clear();
    await projectModel.create({ ...projectDoc, languages: [projectDoc.languages[0]] });
    await db.connection.model('Language').insertMany([
      { id: EN, code: 'en', label: 'English' },
      { id: 'lang-fr', code: 'fr', label: 'French' },
    ]);
  });

  afterAll(async () => {
    await db?.stop();
  });

  it('imports nested JSON locales and adds missing project languages', async () => {
    await importLocales(
      [
        file('en.json', { title: 'Hello', checkout: { pay: 'Pay now' } }),
        file('fr.json', { title: 'Bonjour', checkout: { pay: 'Payer' } }),
      ],
      [{ name: 'en.json', code: 'en' }, { name: 'fr.json', code: 'fr' }],
    );

    const keys = await keyModel.find({ projectId: PROJECT_ID }).lean();
    const folder = keys.find(({ label }) => label === 'checkout');
    const pay = keys.find(({ label }) => label === 'pay');

    expect(keys.map(({ label }) => label).sort()).toEqual(['checkout', 'pay', 'title']);
    expect(folder.type).toBe('folder');
    expect(pay.parentId).toBe(folder.id);
    expect(pay.pathCache).toBe(`#/${folder.id}`);

    const payValues = await keyValueModel.find({ keyId: pay.id }).lean();

    expect(payValues.map(({ languageId, value }) => [languageId, value]).sort()).toEqual([
      [EN, 'Pay now'],
      ['lang-fr', 'Payer'],
    ]);
    expect(await projectLanguageCodes()).toEqual(['en', 'fr']);
  });

  it('imports a component file under a new component node', async () => {
    await service.importComponentsDataToProject({
      projectId: PROJECT_ID,
      files: [file('Header.json', { menu: { logout: 'Log out' } })],
      metaData: [{ name: 'Header', code: 'en', languageId: EN }],
    }, USER_ID);

    const keys = await keyModel.find({ projectId: PROJECT_ID }).lean();
    const component = keys.find(({ label }) => label === 'Header');
    const menu = keys.find(({ label }) => label === 'menu');

    expect(component).toMatchObject({ type: 'component', parentId: PROJECT_ID, pathCache: '#' });
    expect(menu.parentId).toBe(component.id);
  });

  it('rejects invalid JSON without writing anything', async () => {
    await expect(importLocales(
      [file('en.json', { title: 'Hello' }), file('fr.json', '{ broken')],
      [{ name: 'en.json', code: 'en' }, { name: 'fr.json', code: 'fr' }],
    )).rejects.toBeInstanceOf(BadRequestException);

    expect(await keyModel.countDocuments()).toBe(0);
    expect(await projectLanguageCodes()).toEqual(['en']);
  });

  it('rejects unsupported languages without writing anything', async () => {
    await expect(importLocales([file('xx.json', { title: 'x' })], [{ name: 'xx.json', code: 'xx' }]))
      .rejects.toBeInstanceOf(BadRequestException);

    expect(await keyModel.countDocuments()).toBe(0);
  });

  it('rolls back keys when writing values fails', async () => {
    jest.spyOn(keyValueModel, 'insertMany').mockRejectedValueOnce(new Error('write failed'));

    await expect(importLocales(
      [file('fr.json', { title: 'Bonjour', checkout: { pay: 'Payer' } })],
      [{ name: 'fr.json', code: 'fr' }],
    )).rejects.toThrow('write failed');

    expect(await keyModel.countDocuments()).toBe(0);
    expect(await keyValueModel.countDocuments()).toBe(0);
    expect(await projectLanguageCodes()).toEqual(['en']);
  });

  it('rolls back keys and values when adding project languages fails', async () => {
    jest.spyOn(languageService, 'addMultipleProjectLanguages').mockRejectedValueOnce(new Error('language failed'));

    await expect(importLocales(
      [file('fr.json', { title: 'Bonjour' })],
      [{ name: 'fr.json', code: 'fr' }],
    )).rejects.toThrow('language failed');

    expect(await keyModel.countDocuments()).toBe(0);
    expect(await keyValueModel.countDocuments()).toBe(0);
  });

  it('keeps data from earlier imports when a later import is rolled back', async () => {
    await importLocales([file('en.json', { title: 'Hello' })], [{ name: 'en.json', code: 'en' }]);
    jest.spyOn(keyValueModel, 'insertMany').mockRejectedValueOnce(new Error('write failed'));

    await expect(importLocales([file('fr.json', { other: 'Autre' })], [{ name: 'fr.json', code: 'fr' }]))
      .rejects.toThrow('write failed');

    expect((await keyModel.find().lean()).map(({ label }) => label)).toEqual(['title']);
    expect(await keyValueModel.countDocuments()).toBe(1);
  });
});
