'use client';

import { useSearchParams } from 'next/navigation';
import { useSyncExternalStore } from 'react';

const noParams = new URLSearchParams();
const subscribe = () => () => undefined;
const clientReady = () => true;
const serverReady = () => false;

export function useBrowseParams() {
  const params = useSearchParams();
  // The Worker serves the same prerendered HTML for every query on this route.
  const hydrated = useSyncExternalStore(subscribe, clientReady, serverReady);
  return hydrated ? params : noParams;
}
