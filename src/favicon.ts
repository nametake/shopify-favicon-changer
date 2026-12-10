import { icons } from '@/icons';
import { getStore, onStoreChanged, Store } from '@/store';
import { IconType } from '@/types';

// Resolved once: chrome.runtime throws after the extension is updated under an open page.
const extensionUrl = chrome.runtime.getURL('');

const originalHrefs = new WeakMap<HTMLLinkElement, string>();

const toUrl = (path: string) => new URL(path, extensionUrl).href;

const applyFavicon = (type: IconType) => {
  const links = document.querySelectorAll<HTMLLinkElement>("link[rel~='icon']");
  links.forEach((link) => {
    if (!link.href.startsWith(extensionUrl)) {
      originalHrefs.set(link, link.href);
    }
    const href =
      type === 'DEFAULT' ? originalHrefs.get(link) : toUrl(icons[type]);
    if (href && link.href !== href) {
      link.href = href;
    }
  });
};

export const watchFavicon = async (selectIcon: (store: Store) => IconType) => {
  let store = await getStore();
  const apply = () => applyFavicon(selectIcon(store));

  onStoreChanged((next) => {
    store = next;
    apply();
  });
  // Body changes are watched as well, because they follow an in-page move to another store.
  new MutationObserver(apply).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributeFilter: ['href'],
  });
  apply();
};
