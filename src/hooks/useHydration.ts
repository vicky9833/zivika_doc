import { useEffect, useState } from 'react';

/**
 * Returns false on the first (server-side / pre-hydration) render,
 * then true after the component mounts on the client.
 *
 * Use this to guard reads from Zustand `persist` stores so that the
 * UI doesn't flash empty content before localStorage data is loaded.
 */
export function useHydration(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);
  return hydrated;
}
