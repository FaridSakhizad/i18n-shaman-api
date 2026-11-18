import { randomUUID } from 'node:crypto';

/** Generates a collision-safe entity id (32 hex characters). */
export const generateId = (): string => randomUUID().replace(/-/g, '');
