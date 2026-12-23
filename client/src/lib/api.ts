import type { SiteBootstrapData } from '../types/site';

export async function fetchBootstrapData(signal?: AbortSignal): Promise<SiteBootstrapData> {
  const response = await fetch('/api/bootstrap', {
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    let message = 'Unable to load organization content right now.';
    try {
      const body = (await response.json()) as { error?: string };
      if (body && typeof body.error === 'string' && body.error.trim()) {
        message = body.error;
      }
    } catch {
      // Keep default friendly message
    }
    throw new Error(message);
  }

  return (await response.json()) as SiteBootstrapData;
}
