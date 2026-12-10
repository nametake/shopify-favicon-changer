import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stubChrome } from '@/testing/chrome';

const ORIGINAL = 'https://cdn.example.com/original.png';

const scripts = {
  admin: () => import('@/contents/admin'),
  dev: () => import('@/contents/dev'),
  partners: () => import('@/contents/partners'),
};

// Content scripts run on import and never stop, so observers are tracked here and
// disconnected after each test.
const observers: MutationObserver[] = [];
const NativeMutationObserver = globalThis.MutationObserver;

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

const run = async (script: keyof typeof scripts) => {
  await scripts[script]();
  await settle();
};

const mutate = async () => {
  document.body.append(document.createElement('div'));
  await settle();
};

const hrefs = () =>
  [...document.querySelectorAll<HTMLLinkElement>("link[rel~='icon']")].map(
    (link) => link.href,
  );

const iconUrl = (color: string) =>
  expect.stringMatching(new RegExp(`^chrome-extension://test/.*${color}.*png`));

const settings = {
  partnerIcon: 'RED',
  devIcon: 'BLUE',
  adminDefaultIcon: 'ORANGE',
  storeIcons: [
    { name: 'shop-a', type: 'PINK' },
    { name: 'shop-default', type: 'DEFAULT' },
  ],
};

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal(
    'MutationObserver',
    class extends NativeMutationObserver {
      constructor(callback: MutationCallback) {
        super(callback);
        observers.push(this);
      }
    },
  );
  document.head.innerHTML = `<link rel="icon" href="${ORIGINAL}">`;
  document.body.innerHTML = '';
  history.replaceState({}, '', '/');
});

afterEach(() => {
  observers.splice(0).forEach((observer) => observer.disconnect());
  vi.unstubAllGlobals();
});

/**
 * Action: choose the icon for the page being shown
 *
 * Factors and levels:
 *   Factor 1: page
 *     Level 1: partners
 *     Level 2: dev
 *     Level 3: admin
 *   Factor 2: stored data
 *     Level 1: missing (fresh install)
 *     Level 2: present
 *   Factor 3: store in the URL (admin only)
 *     Level 1: not registered
 *     Level 2: registered with a color
 *     Level 3: registered as DEFAULT
 *
 * Decision table:
 *   No | page     | stored  | store in the URL    | expected
 *    1 | partners | missing | -                   | RED
 *    2 | dev      | missing | -                   | BLUE
 *    3 | admin    | missing | not registered      | ORANGE
 *    4 | partners | present | -                   | partnerIcon
 *    5 | dev      | present | -                   | devIcon
 *    6 | admin    | present | not registered      | adminDefaultIcon
 *    7 | admin    | present | registered (color)  | icon of the store
 *    8 | admin    | present | registered, DEFAULT | unchanged
 */
describe('icon selection', () => {
  const tests: {
    name: string;
    script: keyof typeof scripts;
    stored: unknown;
    path: string;
    want: unknown;
  }[] = [
    {
      name: 'shows red on partners when nothing is stored',
      script: 'partners',
      stored: undefined,
      path: '/',
      want: [iconUrl('red')],
    },
    {
      name: 'shows blue on dev when nothing is stored',
      script: 'dev',
      stored: undefined,
      path: '/',
      want: [iconUrl('blue')],
    },
    {
      name: 'shows orange on admin when nothing is stored',
      script: 'admin',
      stored: undefined,
      path: '/store/shop-a',
      want: [iconUrl('orange')],
    },
    {
      name: 'shows partnerIcon on partners when settings exist',
      script: 'partners',
      stored: { ...settings, partnerIcon: 'YELLOW' },
      path: '/',
      want: [iconUrl('yellow')],
    },
    {
      name: 'shows devIcon on dev when settings exist',
      script: 'dev',
      stored: { ...settings, devIcon: 'PURPLE' },
      path: '/',
      want: [iconUrl('purple')],
    },
    {
      name: 'shows adminDefaultIcon on admin when the store is not registered',
      script: 'admin',
      stored: settings,
      path: '/store/shop-unknown/products',
      want: [iconUrl('orange')],
    },
    {
      name: 'shows the icon of the store on admin when the store is registered',
      script: 'admin',
      stored: settings,
      path: '/store/shop-a/products',
      want: [iconUrl('pink')],
    },
    {
      name: 'keeps the original icon on admin when the store is registered as DEFAULT',
      script: 'admin',
      stored: settings,
      path: '/store/shop-default',
      want: [ORIGINAL],
    },
  ];

  it.each(tests)('$name', async ({ script, stored, path, want }) => {
    stubChrome(stored);
    history.replaceState({}, '', path);
    await run(script);
    expect(hrefs()).toEqual(want);
  });
});

describe('following page changes', () => {
  it('replaces every icon link when the page has several', async () => {
    stubChrome(settings);
    document.head.innerHTML = `
      <link rel="icon" href="${ORIGINAL}">
      <link rel="shortcut icon" href="${ORIGINAL}">
      <link rel="apple-touch-icon" href="${ORIGINAL}">
    `;
    await run('dev');
    await mutate();
    expect(hrefs()).toEqual([iconUrl('blue'), iconUrl('blue')]);
  });

  it('replaces an icon link added to the head later', async () => {
    stubChrome(settings);
    document.head.innerHTML = '';
    await run('dev');
    document.head.innerHTML = `<link rel="icon" href="${ORIGINAL}">`;
    await settle();
    expect(hrefs()).toEqual([iconUrl('blue')]);
  });

  it('replaces the icon again when the page rewrites its href', async () => {
    stubChrome(settings);
    await run('dev');
    document.querySelector<HTMLLinkElement>("link[rel~='icon']")!.href =
      'https://cdn.example.com/rewritten.png';
    await settle();
    expect(hrefs()).toEqual([iconUrl('blue')]);
  });

  it('switches the icon when the page moves to another store', async () => {
    stubChrome(settings);
    history.replaceState({}, '', '/store/shop-a');
    await run('admin');
    history.replaceState({}, '', '/store/shop-unknown');
    await mutate();
    expect(hrefs()).toEqual([iconUrl('orange')]);
  });

  it('restores the original icon when the page moves to a DEFAULT store', async () => {
    stubChrome(settings);
    history.replaceState({}, '', '/store/shop-a');
    await run('admin');
    await mutate();
    history.replaceState({}, '', '/store/shop-default');
    await mutate();
    expect(hrefs()).toEqual([ORIGINAL]);
  });

  it('does not read the storage again on every DOM change', async () => {
    const { get } = stubChrome(settings);
    await run('dev');
    await mutate();
    await mutate();
    await mutate();
    expect(get).toHaveBeenCalledTimes(1);
  });
});

describe('following setting changes', () => {
  it('switches the icon without a reload when the color changes', async () => {
    const { save } = stubChrome(settings);
    await run('dev');
    save({ ...settings, devIcon: 'YELLOW' });
    await settle();
    expect(hrefs()).toEqual([iconUrl('yellow')]);
  });

  it('restores the original icon without a reload when the setting becomes DEFAULT', async () => {
    const { save } = stubChrome(settings);
    await run('dev');
    await mutate();
    save({ ...settings, devIcon: 'YELLOW' });
    await settle();
    save({ ...settings, devIcon: 'DEFAULT' });
    await settle();
    expect(hrefs()).toEqual([ORIGINAL]);
  });
});
