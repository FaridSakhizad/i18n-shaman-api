import { KeyTreeService } from './key-tree.service';
import { aggregatedValues, DE, EN, keyDocs, PROJECT_ID } from '../testing/fixtures';

describe('KeyTreeService', () => {
  const service = new KeyTreeService();

  describe('buildHierarchyForJsonExport', () => {
    it('nests folders and splits components into separate trees', () => {
      const result = service.buildHierarchyForJsonExport(keyDocs, aggregatedValues, PROJECT_ID, EN);

      expect(result.localesData).toEqual({
        title: 'Say "hi"\nto (everyone)',
        checkout: {
          'pay-now': "It's <b>free</b> & fast",
          'no-values': '',
        },
      });
      expect(result.componentsData).toEqual({
        Header: {
          menu: { logout: '@Log out' },
        },
      });
    });

    it('exports missing translations as empty strings', () => {
      const result = service.buildHierarchyForJsonExport(keyDocs, aggregatedValues, PROJECT_ID, DE);

      expect(result.componentsData.Header.menu.logout).toBe('');
    });
  });

  describe('buildLinearKeyValueArray', () => {
    it('flattens key paths with dots, skips component names and sorts by key', () => {
      const result = service.buildLinearKeyValueArray(keyDocs, aggregatedValues, PROJECT_ID, EN);

      expect(result.localesData).toEqual([
        { key: 'checkout.no-values', value: '' },
        { key: 'checkout.pay-now', value: "It's <b>free</b> & fast" },
        { key: 'title', value: 'Say "hi"\nto (everyone)' },
      ]);
      expect(result.componentsData).toEqual({
        Header: [{ key: 'menu.logout', value: '@Log out' }],
      });
    });
  });

  describe('buildLinearArrayForXml', () => {
    it('creates Android <string> elements with sanitized names and escaped values', () => {
      const result = service.buildLinearArrayForXml(keyDocs, aggregatedValues, PROJECT_ID, EN);

      expect(result.localesData[1]).toEqual({
        type: 'element',
        name: 'string',
        attributes: { name: 'checkout.pay_now' },
        elements: [{ type: 'text', text: "It\\'s <b>free</b> & fast" }],
      });
      expect(result.componentsData.Header[0].attributes.name).toBe('menu.logout');
      expect(result.componentsData.Header[0].elements[0].text).toBe('\\@Log out');
    });
  });
});
