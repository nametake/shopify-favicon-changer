import { watchFavicon } from '@/favicon';

const getStoreName = () => {
  const url = new URL(location.href);
  return url.pathname.split('/')[2];
};

watchFavicon((store) => {
  const storeName = getStoreName();
  return (
    store.storeIcons.find((icon) => icon.name === storeName)?.type ??
    store.adminDefaultIcon
  );
});
