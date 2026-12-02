import { Test } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { SearchService } from './search.service';
import { KeyTreeService } from './key-tree.service';
import { ProjectAccessService } from './project-access.service';
import { KeyValueService } from './key-value.service';
import { startTestDatabase, TestDatabase } from '../testing/mongo-memory';
import { keyDocs, keyValueDocs, PROJECT_ID, projectDoc, USER_ID } from '../testing/fixtures';

const collectIds = (nodes: { id: string; children?: unknown[] }[]): string[] => nodes.flatMap(
  (node) => [node.id, ...collectIds((node.children || []) as { id: string }[])],
);

describe('SearchService (MongoDB)', () => {
  let db: TestDatabase;
  let service: SearchService;

  const search = (searchQuery: string, options: Partial<Record<'exact' | 'caseSensitive' | 'inValues', boolean>> = {}) => service.performSearch({
    userId: USER_ID,
    projectId: PROJECT_ID,
    searchQuery,
    exact: false,
    caseSensitive: false,
    inKeys: true,
    inValues: true,
    inFolders: true,
    inComponents: true,
    ...options,
  });

  beforeAll(async () => {
    db = await startTestDatabase();

    const moduleRef = await Test.createTestingModule({
      providers: [SearchService, KeyTreeService, ProjectAccessService, KeyValueService, ...db.providers],
    }).compile();

    service = moduleRef.get(SearchService);

    await db.connection.model('Project').create(projectDoc);
    await db.connection.model('Key').insertMany(keyDocs);
    await db.connection.model('KeyValue').insertMany(keyValueDocs);
  });

  afterAll(async () => {
    await db?.stop();
  });

  it('finds keys by label and returns them with their parents', async () => {
    const result = await search('pay');

    expect(collectIds(result.keys)).toEqual(['f-checkout', 'k-pay']);
  });

  it('finds keys by value', async () => {
    const result = await search('log out');

    expect(collectIds(result.keys)).toContain('k-logout');
  });

  it('treats regex characters literally instead of failing', async () => {
    const result = await search('(everyone)');

    expect(collectIds(result.keys)).toEqual(['k-title']);
  });

  it('does not throw on an unbalanced pattern', async () => {
    await expect(search('[')).resolves.toBeDefined();
  });

  it('supports exact matching with special characters', async () => {
    const result = await search("It's <b>free</b> & fast", { exact: true });

    expect(collectIds(result.keys)).toContain('k-pay');
  });

  it('respects case sensitivity', async () => {
    expect(collectIds((await search('TITLE', { inValues: false })).keys)).toEqual(['k-title']);
    expect(collectIds((await search('TITLE', { inValues: false, caseSensitive: true })).keys)).toEqual([]);
  });

  it('rejects an empty query', async () => {
    await expect(search('')).rejects.toBeInstanceOf(BadRequestException);
  });
});
