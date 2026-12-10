import { vi } from 'vitest';

const STORAGE_KEY = 'SHOPIFY_FAVICON_CHANGER_STORAGE';

type ChangeListener = (changes: {
  [key: string]: { newValue?: unknown };
}) => void;

/**
 * Installs an in-memory `chrome` global.
 * Passing `undefined` reproduces a fresh install, where nothing is stored yet.
 */
export const stubChrome = (initial: unknown) => {
  let stored = initial;
  const listeners = new Set<ChangeListener>();

  const save = (value: unknown) => {
    stored = value;
    listeners.forEach((listener) =>
      listener({ [STORAGE_KEY]: { newValue: value } }),
    );
  };

  const get = vi.fn(async () =>
    stored === undefined ? {} : { [STORAGE_KEY]: stored },
  );
  const set = vi.fn(async (items: { [key: string]: unknown }) => {
    await Promise.resolve();
    save(items[STORAGE_KEY]);
  });

  vi.stubGlobal('chrome', {
    runtime: {
      getURL: (path: string) =>
        `chrome-extension://test/${path.replace(/^\//, '')}`,
    },
    storage: {
      sync: { get, set },
      onChanged: {
        addListener: (listener: ChangeListener) => listeners.add(listener),
        removeListener: (listener: ChangeListener) =>
          listeners.delete(listener),
      },
    },
  });

  return { get, set, save, current: () => stored };
};
