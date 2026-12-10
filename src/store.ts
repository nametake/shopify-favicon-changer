import { IconType, isIconType } from '@/types';

const STORAGE_KEY = 'SHOPIFY_FAVICON_CHANGER_STORAGE';

type StoreIcon = {
  name: string;
  type: IconType;
};

export type Store = {
  partnerIcon: IconType;
  devIcon: IconType;
  adminDefaultIcon: IconType;
  storeIcons: StoreIcon[];
};

export const initStore: Store = {
  partnerIcon: 'RED',
  devIcon: 'BLUE',
  adminDefaultIcon: 'ORANGE',
  storeIcons: [],
};

const isRecord = (data: unknown): data is { [key: string]: unknown } =>
  typeof data === 'object' && data !== null;

const parseIconType = (data: unknown, fallback: IconType): IconType =>
  isIconType(data) ? data : fallback;

const parseStoreIcons = (data: unknown): StoreIcon[] => {
  if (!Array.isArray(data)) return [];
  return data.flatMap((storeIcon: unknown) =>
    isRecord(storeIcon) && typeof storeIcon.name === 'string'
      ? [
          {
            name: storeIcon.name,
            type: parseIconType(storeIcon.type, 'DEFAULT'),
          },
        ]
      : [],
  );
};

// Falls back field by field so that one broken value does not discard every setting.
const parseStore = (data: unknown): Store => {
  if (!isRecord(data)) return initStore;
  return {
    partnerIcon: parseIconType(data.partnerIcon, initStore.partnerIcon),
    devIcon: parseIconType(data.devIcon, initStore.devIcon),
    adminDefaultIcon: parseIconType(
      data.adminDefaultIcon,
      initStore.adminDefaultIcon,
    ),
    storeIcons: parseStoreIcons(data.storeIcons),
  };
};

export const getStore = async (): Promise<Store> => {
  const items = await chrome.storage.sync.get(STORAGE_KEY);
  return parseStore(items[STORAGE_KEY]);
};

export const saveStore = (store: Store): Promise<void> =>
  chrome.storage.sync.set({ [STORAGE_KEY]: store });

export const onStoreChanged = (listener: (store: Store) => void) => {
  chrome.storage.onChanged.addListener((changes) => {
    const change = changes[STORAGE_KEY];
    if (change) listener(parseStore(change.newValue));
  });
};
