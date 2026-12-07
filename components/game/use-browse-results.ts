'use client';

import { useEffect, useState } from 'react';

type BrowseResult<T> = { url: string; value: T } | { url: string; error: true };

export function useBrowseResults<T>(url: string | null) {
  const [response, setResponse] = useState<BrowseResult<T> | null>(null);

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();

    fetch(url, { signal: controller.signal })
      .then(async result => {
        if (!result.ok) throw new Error('Catalogue request failed');
        const value: T = await result.json();
        if (!controller.signal.aborted) setResponse({ url, value });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResponse({ url, error: true });
      });

    return () => controller.abort();
  }, [url]);

  if (!url) return { state: 'idle' as const, value: undefined };
  if (response?.url !== url) return { state: 'loading' as const, value: undefined };
  if ('error' in response) return { state: 'error' as const, value: undefined };
  return { state: 'ready' as const, value: response.value };
}
