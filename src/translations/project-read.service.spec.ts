import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ProjectReadService } from './project-read.service';
import { ProjectAccessService } from './project-access.service';
import { KeyValueService } from './key-value.service';
import { EFilter, ESearchParams } from './interfaces/project.interface';
import { GetProjectByIdDto } from './dto/get-project-by-id.dto';
import { startTestDatabase, TestDatabase } from '../testing/mongo-memory';
import { keyDocs, keyValueDocs, PROJECT_ID, projectDoc, USER_ID } from '../testing/fixtures';

describe('ProjectReadService (MongoDB)', () => {
  let db: TestDatabase;
  let service: ProjectReadService;

  const read = async (params: Partial<GetProjectByIdDto> = {}) => {
    const result = await service.getUserProjectById({
      projectId: PROJECT_ID,
      page: 0,
      itemsPerPage: 50,
      ...params,
    }, USER_ID);

    return (result.keys as unknown as { id: string }[]).map(({ id }) => id).sort();
  };

  beforeAll(async () => {
    db = await startTestDatabase();

    const moduleRef = await Test.createTestingModule({
      providers: [ProjectReadService, ProjectAccessService, KeyValueService, ...db.providers],
    }).compile();

    service = moduleRef.get(ProjectReadService);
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

  it('lists only the direct children of the project root', async () => {
    expect(await read()).toEqual(['c-header', 'f-checkout', 'k-title']);
  });

  it('lists only the direct children of a subfolder', async () => {
    expect(await read({ subFolderId: 'f-checkout' })).toEqual(['k-empty', 'k-pay']);
  });

  it('returns 404 for an unknown subfolder', async () => {
    await expect(read({ subFolderId: 'missing' })).rejects.toBeInstanceOf(NotFoundException);
  });

  it('hides keys without values and keys whose values are all empty', async () => {
    await db.connection.model('KeyValue').updateMany({ keyId: 'k-pay' }, { $set: { value: '' } });

    expect(await read({ subFolderId: 'f-checkout', filters: [EFilter.hideEmpty] })).toEqual([]);
  });

  it('keeps keys that have at least one non-empty value when hiding empty ones', async () => {
    expect(await read({ subFolderId: 'f-checkout', filters: [EFilter.hideEmpty] })).toEqual(['k-pay']);
  });

  it('searches by label and value across the whole project', async () => {
    expect(await read({ searchQuery: 'pay' })).toEqual(['k-pay']);
    expect(await read({ searchQuery: 'log out' })).toEqual(['k-logout']);
  });

  it('treats regex characters in the search query literally', async () => {
    expect(await read({ searchQuery: '(everyone)' })).toEqual(['k-title']);
    expect(await read({ searchQuery: '[' })).toEqual([]);
  });

  it('applies type filters to value matches too', async () => {
    expect(await read({ searchQuery: 'log out', searchParams: [ESearchParams.skipKeys] })).toEqual([]);
  });
});
