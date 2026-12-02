/**
 * A small project used by tests:
 *
 *   #
 *   ├── title                (key)
 *   ├── checkout             (folder)
 *   │   ├── pay-now          (key)
 *   │   └── no-values        (key without any values)
 *   └── Header               (component)
 *       └── menu             (folder)
 *           └── logout       (key)
 */
export const USER_ID = 'user-1';
export const PROJECT_ID = 'project-1';
export const EN = 'lang-en';
export const DE = 'lang-de';

export const projectDoc = {
  userId: USER_ID,
  projectId: PROJECT_ID,
  projectName: 'Test project',
  languages: [
    { id: EN, label: 'English', code: 'en', baseLanguage: true, visible: true },
    { id: DE, label: 'German', code: 'de', baseLanguage: false, visible: true },
  ],
  tags: [],
};

const key = (id: string, label: string, type: string, parentId: string, pathCache: string) => ({
  id,
  label,
  type,
  parentId,
  pathCache,
  userId: USER_ID,
  projectId: PROJECT_ID,
  createdAt: 1,
  updatedAt: 1,
});

export const keyDocs = [
  key('k-title', 'title', 'string', PROJECT_ID, '#'),
  key('f-checkout', 'checkout', 'folder', PROJECT_ID, '#'),
  key('k-pay', 'pay-now', 'string', 'f-checkout', '#/f-checkout'),
  key('c-header', 'Header', 'component', PROJECT_ID, '#'),
  key('f-menu', 'menu', 'folder', 'c-header', '#/c-header'),
  key('k-logout', 'logout', 'string', 'f-menu', '#/c-header/f-menu'),
  key('k-empty', 'no-values', 'string', 'f-checkout', '#/f-checkout'),
];

const value = (keyId: string, parentId: string, languageId: string, text: string) => ({
  id: `${keyId}-${languageId}`,
  keyId,
  parentId,
  languageId,
  value: text,
  userId: USER_ID,
  projectId: PROJECT_ID,
});

export const keyValueDocs = [
  value('k-title', PROJECT_ID, EN, 'Say "hi"\nto (everyone)'),
  value('k-title', PROJECT_ID, DE, 'Sag "Hallo"'),
  value('k-pay', 'f-checkout', EN, "It's <b>free</b> & fast"),
  value('k-pay', 'f-checkout', DE, ''),
  value('k-logout', 'f-menu', EN, '@Log out'),
];

/** Values in the shape returned by KeyValueService.getAggregatedValues: { keyId: { languageId: value } } */
export const aggregatedValues = keyValueDocs.reduce((acc, item) => {
  acc[item.keyId] = acc[item.keyId] || {};
  acc[item.keyId][item.languageId] = item;

  return acc;
}, {} as Record<string, Record<string, { value: string }>>);
