import { useEffect, useState } from 'react';
import { getStore, saveStore, Store } from '@/store';

export const useStore = () => {
  // null until the saved settings are loaded, so that they are never overwritten by defaults.
  const [store, setStore] = useState<Store | null>(null);

  useEffect(() => {
    getStore().then(setStore);
  }, []);

  return {
    store,
    set: (fn: (store: Store) => Store) => {
      if (!store) return;
      const next = fn(store);
      // Updated before saving: waiting for the storage drops keys typed in the meantime.
      setStore(next);
      saveStore(next);
    },
  };
};
