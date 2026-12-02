import { Injectable } from '@nestjs/common';
import { escapeAndroidString, toAndroidResourceName } from './export-escaping';

interface IKeyFolderStructure {
  [key: string]: any;
}

interface IComponentStructure {
  [key: string]: any;
}

@Injectable()
export class KeyTreeService {
  buildHierarchy(data, rootId) {
    const map = new Map();

    data.forEach((item) => {
      map.set(item.id, { ...item, children: [] });
    });

    const result = [];

    data.forEach((item) => {
      if (item.parentId === rootId) {
        result.push(map.get(item.id));
      } else {
        const parent = map.get(item.parentId);

        if (parent) {
          parent.children.push(map.get(item.id));
        }
      }
    });

    return result;
  }

  buildHierarchyForJsonExport(
    keysDataArray,
    valuesDataTree,
    rootId,
    languageId,
  ): {
    localesData: IKeyFolderStructure;
    componentsData: IComponentStructure;
  } {
    const map = new Map();

    keysDataArray.forEach((item) => {
      map.set(item.id, { ...item, children: {} });
    });

    const result: {
      localesData: IKeyFolderStructure;
      componentsData: IComponentStructure;
    } = {
      localesData: {},
      componentsData: {},
    };

    keysDataArray.forEach((item) => {
      if (item.parentId === rootId) {
        const key = map.get(item.id);

        if (item.type === 'string') {
          const { value = '' } = valuesDataTree[key.id] && valuesDataTree[key.id][languageId] ? valuesDataTree[key.id][languageId] : {};

          result.localesData[key.label] = value;
        }

        if (item.type === 'folder') {
          result.localesData[key.label] = key.children;
        }

        if (item.type === 'component') {
          result.componentsData[key.label] = key.children;
        }
      } else {
        const parent = map.get(item.parentId);

        if (parent) {
          const key = map.get(item.id);

          if (item.type === 'string') {
            const { value = '' } = valuesDataTree[key.id] && valuesDataTree[key.id][languageId] ? valuesDataTree[key.id][languageId] : {};

            parent.children[key.label] = value;
          }

          if (item.type === 'folder') {
            parent.children[key.label] = key.children;
          }
        }
      }
    });

    return result;
  }

  buildLinearKeyValueArray(
    keysDataArray,
    valuesDataTree,
    rootId,
    languageId,
  ): {
    localesData: IKeyFolderStructure;
    componentsData: IComponentStructure;
  } {
    const keysDataMap = new Map();

    keysDataArray.forEach((item) => {
      keysDataMap.set(item.id, { ...item, children: {} });
    });

    const result: {
      localesData: { [key: string]: string }[];
      componentsData: { [key: string]: object[] };
    } = {
      localesData: [],
      componentsData: {},
    };

    keysDataArray.forEach((keysDataItem) => {
      const { id: keyId, label, pathCache, type } = keysDataItem;

      if (type !== 'string') {
        return;
      }

      const { value = '' } = valuesDataTree[keyId] && valuesDataTree[keyId][languageId] ? valuesDataTree[keyId][languageId] : {};

      const pathCacheArray = pathCache.split('/');

      let keyIsComponentsChild = false;

      const firstParentData = keysDataMap.get(pathCacheArray[1]);

      if (pathCacheArray.length >= 2) {
        keyIsComponentsChild = firstParentData.type === 'component';
      }

      const labelArray = [];

      pathCacheArray.forEach((pathCacheItem) => {
        if (!keysDataMap.has(pathCacheItem)) {
          return;
        }

        const { label, type } = keysDataMap.get(pathCacheItem);

        if (type === 'component') {
          return;
        }

        labelArray.push(label);
      });

      labelArray.push(label);

      if (keyIsComponentsChild) {
        if (!result.componentsData[firstParentData.label]) {
          result.componentsData[firstParentData.label] = [];
        }

        result.componentsData[firstParentData.label].push({
          key: labelArray.join('.'),
          value,
        });
      } else {
        result.localesData.push({
          key: labelArray.join('.'),
          value,
        });
      }
    });

    return this.sortLinearResult(result, ({ key }) => key);
  }

  buildLinearArrayForXml(
    keysDataArray,
    valuesDataTree,
    rootId,
    languageId,
  ): {
    localesData: IKeyFolderStructure;
    componentsData: IComponentStructure;
  } {
    const keysDataMap = new Map();

    keysDataArray.forEach((item) => {
      keysDataMap.set(item.id, { ...item, children: {} });
    });

    const result: {
      localesData: any[];
      componentsData: { [key: string]: object[] };
    } = {
      localesData: [],
      componentsData: {},
    };

    keysDataArray.forEach((keysDataItem) => {
      const { id: keyId, label, pathCache, type } = keysDataItem;

      if (type !== 'string') {
        return;
      }

      const { value = '' } = valuesDataTree[keyId] && valuesDataTree[keyId][languageId] ? valuesDataTree[keyId][languageId] : {};

      const pathCacheArray = pathCache.split('/');

      let keyIsComponentsChild = false;

      const firstParentData = keysDataMap.get(pathCacheArray[1]);

      if (pathCacheArray.length >= 2) {
        keyIsComponentsChild = firstParentData.type === 'component';
      }

      const labelArray = [];

      pathCacheArray.forEach((pathCacheItem) => {
        if (!keysDataMap.has(pathCacheItem)) {
          return;
        }

        const { label, type } = keysDataMap.get(pathCacheItem);

        if (type === 'component') {
          return;
        }

        labelArray.push(label);
      });

      labelArray.push(label);

      if (keyIsComponentsChild) {
        if (!result.componentsData[firstParentData.label]) {
          result.componentsData[firstParentData.label] = [];
        }

        result.componentsData[firstParentData.label].push({
          type: 'element',
          name: 'string',
          attributes: {
            name: toAndroidResourceName(labelArray.join('.')),
          },
          elements: [
            {
              type: 'text',
              text: escapeAndroidString(value),
            },
          ],
        });
      } else {
        result.localesData.push({
          type: 'element',
          name: 'string',
          attributes: {
            name: toAndroidResourceName(labelArray.join('.')),
          },
          elements: [
            {
              type: 'text',
              text: escapeAndroidString(value),
            },
          ],
        });
      }
    });

    return this.sortLinearResult(result, ({ attributes }) => attributes.name);
  }

  /** Sorts flat export entries by key so exported files are deterministic. */
  private sortLinearResult<T extends { localesData: any[]; componentsData: { [key: string]: any[] } }>(
    result: T,
    getKey: (entry: any) => string,
  ): T {
    const compare = (left: any, right: any) => {
      const leftKey = getKey(left);
      const rightKey = getKey(right);

      if (leftKey === rightKey) {
        return 0;
      }

      return leftKey < rightKey ? -1 : 1;
    };

    result.localesData.sort(compare);
    Object.values(result.componentsData).forEach((entries) => entries.sort(compare));

    return result;
  }
}
