/**
 * Reports documents that would violate the unique indexes on translation data.
 * Run before deploying the unique indexes; exits with code 1 if duplicates exist.
 *
 *   npm run check:duplicates        (compiled, production)
 *   npm run check:duplicates:dev    (ts-node, local)
 */
import mongoose from 'mongoose';
import { getApiConfig } from '../config/env';

interface DuplicateCheck {
  collection: string;
  description: string;
  groupBy: Record<string, string>;
  /** Reported, but does not fail the check. */
  informational?: boolean;
}

const CHECKS: DuplicateCheck[] = [
  {
    collection: 'keys',
    description: 'keys/folders/components with the same id in a project',
    groupBy: { projectId: '$projectId', id: '$id' },
  },
  {
    collection: 'keyvalues',
    description: 'values with the same id in a project',
    groupBy: { projectId: '$projectId', id: '$id' },
  },
  {
    collection: 'keyvalues',
    description: 'more than one value for the same key and language (informational, no index yet)',
    groupBy: { projectId: '$projectId', keyId: '$keyId', languageId: '$languageId' },
    informational: true,
  },
];

const SAMPLE_SIZE = 20;

async function checkDuplicates(): Promise<number> {
  const connection = await mongoose.connect(getApiConfig().MONGO_URI);
  const db = connection.connection.db;
  let duplicateGroupsTotal = 0;

  for (const { collection, description, groupBy, informational } of CHECKS) {
    const duplicates = await db.collection(collection).aggregate([
      { $group: { _id: groupBy, count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } },
      { $sort: { count: -1 } },
    ], { allowDiskUse: true }).toArray();

    if (!informational) {
      duplicateGroupsTotal += duplicates.length;
    }

    console.log(`\n[${collection}] ${description}: ${duplicates.length} duplicate group(s)`);
    duplicates.slice(0, SAMPLE_SIZE).forEach(({ _id, count }) => console.log(`  ${JSON.stringify(_id)} x${count}`));

    if (duplicates.length > SAMPLE_SIZE) {
      console.log(`  ... and ${duplicates.length - SAMPLE_SIZE} more`);
    }
  }

  await mongoose.disconnect();

  return duplicateGroupsTotal;
}

checkDuplicates()
  .then((total) => {
    console.log(total === 0 ? '\nNo duplicates found.' : `\nFound ${total} duplicate group(s).`);
    process.exit(total === 0 ? 0 : 1);
  })
  .catch(async (error) => {
    console.error('duplicate check failed', error);
    await mongoose.disconnect();
    process.exit(2);
  });
