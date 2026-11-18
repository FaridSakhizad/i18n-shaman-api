import { PassThrough } from 'stream';
import AdmZip from 'adm-zip';
import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ExportService } from './export.service';
import { KeyTreeService } from './key-tree.service';
import { ProjectAccessService } from './project-access.service';
import { KeyValueService } from './key-value.service';
import { startTestDatabase, TestDatabase } from '../testing/mongo-memory';
import { keyDocs, keyValueDocs, PROJECT_ID, projectDoc, USER_ID } from '../testing/fixtures';

/** Minimal Express-like response that collects the streamed zip. */
const createResponse = () => {
  const stream = new PassThrough();
  const chunks: Buffer[] = [];
  const headers: Record<string, string> = {};

  stream.on('data', (chunk) => chunks.push(chunk));

  const finished = new Promise<AdmZip>((resolve) => {
    stream.on('end', () => resolve(new AdmZip(Buffer.concat(chunks))));
  });

  return Object.assign(stream, {
    headers,
    finished,
    setHeader: (name: string, value: string) => {
      headers[name] = value;
    },
  });
};

const readEntries = (zip: AdmZip): Record<string, string> => Object.fromEntries(
  zip.getEntries().map((entry) => [entry.entryName, entry.getData().toString('utf8')]),
);

describe('ExportService (MongoDB)', () => {
  let db: TestDatabase;
  let service: ExportService;

  beforeAll(async () => {
    db = await startTestDatabase();

    const moduleRef = await Test.createTestingModule({
      providers: [ExportService, KeyTreeService, ProjectAccessService, KeyValueService, ...db.providers],
    }).compile();

    service = moduleRef.get(ExportService);
  });

  beforeEach(async () => {
    await db.clear();
    await db.connection.model('Project').create(projectDoc);
    await db.connection.model('Key').insertMany(keyDocs);
    await db.connection.model('KeyValue').insertMany(keyValueDocs);
  });

  afterAll(async () => {
    await db?.stop();
  });

  it('exports JSON locale and component files per language', async () => {
    const res = createResponse();

    await service.exportProjectToJson(PROJECT_ID, {} as never, USER_ID, res);
    const files = readEntries(await res.finished);

    expect(res.headers['Content-Type']).toBe('application/zip');
    expect(Object.keys(files).sort()).toEqual(['de.json', 'de/Header.json', 'en.json', 'en/Header.json']);
    expect(JSON.parse(files['en.json'])).toEqual({
      title: 'Say "hi"\nto (everyone)',
      checkout: { 'pay-now': "It's <b>free</b> & fast", 'no-values': '' },
    });
    expect(JSON.parse(files['en/Header.json'])).toEqual({ menu: { logout: '@Log out' } });
  });

  it('exports valid Android XML wrapped in <resources>, sorted by name', async () => {
    const res = createResponse();

    await service.exportProjectToAndroidXml(PROJECT_ID, {} as never, USER_ID, res);
    const files = readEntries(await res.finished);

    expect(files['en.xml']).toBe([
      '<?xml version="1.0" encoding="utf-8"?>',
      '<resources>',
      '  <string name="checkout.no_values"></string>',
      '  <string name="checkout.pay_now">It\\\'s &lt;b&gt;free&lt;/b&gt; &amp; fast</string>',
      '  <string name="title">Say \\"hi\\"\\nto (everyone)</string>',
      '</resources>',
    ].join('\n'));
    expect(files['en/Header.xml']).toContain('<string name="menu.logout">\\@Log out</string>');
  });

  it('exports escaped Apple .strings files, sorted by key', async () => {
    const res = createResponse();

    await service.exportProjectToAppleStrings(PROJECT_ID, {} as never, USER_ID, res);
    const files = readEntries(await res.finished);

    expect(files['en.strings']).toBe([
      '"checkout.no-values" = "";',
      '"checkout.pay-now" = "It\'s <b>free</b> & fast";',
      '"title" = "Say \\"hi\\"\\nto (everyone)";',
    ].join('\n'));
    expect(files['de.strings']).toContain('"title" = "Sag \\"Hallo\\"";');
  });

  it('does not export values of languages removed from the project', async () => {
    await db.connection.model('Project').updateOne({ projectId: PROJECT_ID }, { $pull: { languages: { code: 'de' } } });
    const res = createResponse();

    await service.exportProjectToJson(PROJECT_ID, {} as never, USER_ID, res);
    const files = readEntries(await res.finished);

    expect(Object.keys(files).sort()).toEqual(['en.json', 'en/Header.json']);
  });

  it("refuses to export another user's project", async () => {
    await expect(service.exportProjectToJson(PROJECT_ID, {} as never, 'someone-else', createResponse()))
      .rejects.toBeInstanceOf(NotFoundException);
  });
});
