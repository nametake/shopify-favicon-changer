import { afterEach, describe, expect, it, vi } from 'vitest';
import { getStore, initStore } from '@/store';
import { stubChrome } from '@/testing/chrome';

afterEach(() => {
  vi.unstubAllGlobals();
});

/**
 * Action: read the settings from chrome.storage
 *
 * Factors and levels:
 *   Factor 1: stored data
 *     Level 1: missing (fresh install)
 *     Level 2: not an object
 *     Level 3: an object
 *   Factor 2: icon of a fixed page (only when the data is an object)
 *     Level 1: known type
 *     Level 2: unknown type
 *   Factor 3: storeIcons (only when the data is an object)
 *     Level 1: empty
 *     Level 2: all valid
 *     Level 3: mix of valid entries, an unknown type and a malformed entry
 *     Level 4: not an array
 *
 * Decision table:
 *   No | stored     | page icon | storeIcons   | expected
 *    1 | missing    | -         | -            | initStore
 *    2 | not object | -         | -            | initStore
 *    3 | object     | known     | empty        | as stored
 *    4 | object     | known     | all valid    | as stored
 *    5 | object     | unknown   | all valid    | only that page icon falls back to its initial value
 *    6 | object     | known     | mix          | unknown type becomes DEFAULT, malformed entry is dropped
 *    7 | object     | known     | not an array | storeIcons becomes empty
 */
describe('getStore', () => {
  const tests: { name: string; stored: unknown; want: unknown }[] = [
    {
      name: 'returns initStore when nothing is stored',
      stored: undefined,
      want: initStore,
    },
    {
      name: 'returns initStore when the stored data is not an object',
      stored: 'broken',
      want: initStore,
    },
    {
      name: 'returns the stored data when the store list is empty',
      stored: {
        partnerIcon: 'PINK',
        devIcon: 'GREEN',
        adminDefaultIcon: 'DEFAULT',
        storeIcons: [],
      },
      want: {
        partnerIcon: 'PINK',
        devIcon: 'GREEN',
        adminDefaultIcon: 'DEFAULT',
        storeIcons: [],
      },
    },
    {
      name: 'returns the stored data when every entry is valid',
      stored: {
        partnerIcon: 'PINK',
        devIcon: 'YELLOW',
        adminDefaultIcon: 'RED',
        storeIcons: [{ name: 'shop-a', type: 'PURPLE' }],
      },
      want: {
        partnerIcon: 'PINK',
        devIcon: 'YELLOW',
        adminDefaultIcon: 'RED',
        storeIcons: [{ name: 'shop-a', type: 'PURPLE' }],
      },
    },
    {
      name: 'keeps the other settings when one page icon is unknown',
      stored: {
        partnerIcon: 'NOT_YET_ADDED',
        devIcon: 'YELLOW',
        adminDefaultIcon: 'PINK',
        storeIcons: [{ name: 'shop-a', type: 'PURPLE' }],
      },
      want: {
        partnerIcon: initStore.partnerIcon,
        devIcon: 'YELLOW',
        adminDefaultIcon: 'PINK',
        storeIcons: [{ name: 'shop-a', type: 'PURPLE' }],
      },
    },
    {
      name: 'turns an unknown store icon into DEFAULT and drops a malformed entry',
      stored: {
        partnerIcon: 'PINK',
        devIcon: 'YELLOW',
        adminDefaultIcon: 'RED',
        storeIcons: [
          { name: 'shop-a', type: 'PURPLE' },
          { name: 'shop-b', type: 'NOT_YET_ADDED' },
          { type: 'BLUE' },
          null,
        ],
      },
      want: {
        partnerIcon: 'PINK',
        devIcon: 'YELLOW',
        adminDefaultIcon: 'RED',
        storeIcons: [
          { name: 'shop-a', type: 'PURPLE' },
          { name: 'shop-b', type: 'DEFAULT' },
        ],
      },
    },
    {
      name: 'returns an empty store list when storeIcons is not an array',
      stored: {
        partnerIcon: 'PINK',
        devIcon: 'YELLOW',
        adminDefaultIcon: 'RED',
        storeIcons: 'broken',
      },
      want: {
        partnerIcon: 'PINK',
        devIcon: 'YELLOW',
        adminDefaultIcon: 'RED',
        storeIcons: [],
      },
    },
  ];

  it.each(tests)('$name', async ({ stored, want }) => {
    stubChrome(stored);
    expect(await getStore()).toEqual(want);
  });
});
