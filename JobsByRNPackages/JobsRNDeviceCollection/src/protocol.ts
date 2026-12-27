import type { fetch as ExpoFetch } from 'expo/fetch';

export const collectionSite = 'https://jobs-device-info-pages.pages.dev';
export const collectionFieldKeys = [
  'udid', 'imei', 'imei2', 'iccid', 'meid', 'osVersion', 'modelName',
  'serial', 'modelNumber', 'seid', 'product', 'version',
] as const;

type CollectionFieldKey = typeof collectionFieldKeys[number];
export type CollectionDevice = Partial<Record<CollectionFieldKey, string>> & {
  sources: Record<string, unknown>;
};
export type Session = {
  state: 'waiting' | 'received';
  expiration: number;
  device?: CollectionDevice;
  rejected: boolean;
};
export type Operation = 'GET' | 'POST' | 'DELETE';
export type CollectionStatus = 'initial' | 'waiting' | 'received' | 'browser' | 'expired' | 'offline'
  | 'invalid' | 'openingFailed' | 'busy' | 'rejected' | 'clearFailed' | 'rateLimited';

export function validUDID(value: string | undefined): boolean {
  return /^(?:[0-9a-f]{40}|[0-9a-f]{8}-[0-9a-f]{16})$/i.test(value ?? '');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function decodeSession(value: unknown): Session {
  if (!isRecord(value) || (value.state !== 'waiting' && value.state !== 'received') || typeof value.expiresAt !== 'string') {
    throw new InvalidResponse();
  }
  const expiration = Date.parse(value.expiresAt);
  if (!Number.isFinite(expiration)) throw new InvalidResponse();

  const data = value.device;
  let device: CollectionDevice | undefined;
  if (isRecord(data)) {
    device = { sources: isRecord(data.fieldSources) ? data.fieldSources : {} };
    for (const key of collectionFieldKeys) {
      const raw = data[key];
      if (typeof raw !== 'string') continue;
      const field = raw.trim();
      if (field && field.length <= 320 && !/[\p{Cc}]/u.test(field) && (key !== 'udid' || validUDID(field))) {
        device[key] = field;
      }
    }
  }
  return { state: value.state, expiration, device, rejected: isRecord(value.callbackError) };
}

export class InvalidResponse extends Error {}
export class RateLimited extends Error {}

export async function requestCollection(
  fetch: typeof ExpoFetch,
  method: Operation,
  cookie: string | undefined,
  signal: AbortSignal,
) {
  const headers: Record<string, string> = { Accept: 'application/json', Origin: collectionSite, 'Cache-Control': 'no-store' };
  if (cookie) headers.Cookie = cookie;
  if (method === 'POST') headers['Content-Type'] = 'application/json';

  const response = await fetch(collectionSite + (method === 'POST' ? '/api/pair' : '/api/session'), {
    method,
    headers,
    body: method === 'POST' ? '{}' : undefined,
    // Keep the collection cookie in this page's memory and out of the app/browser cookie jar.
    credentials: 'omit',
    redirect: 'error',
    signal,
  });
  if (response.status === 429) throw new RateLimited();
  if (!response.ok) throw new Error('Collection request failed');

  const data: unknown = await response.json().catch(() => { throw new InvalidResponse(); });
  if (!isRecord(data) || data.ok !== true) throw new InvalidResponse();
  const session = data.session == null ? undefined : decodeSession(data.session);
  if (method !== 'POST') return { session };
  const nextCookie = /^jobs_device_session=[A-Za-z0-9_-]{43}(?=;|$)/.exec(response.headers.get('set-cookie') ?? '')?.[0];
  if (!session || !nextCookie || typeof data.pairToken !== 'string' || !/^[0-9a-f]{64}$/.test(data.pairToken)) {
    throw new InvalidResponse();
  }
  return { session, cookie: nextCookie, pairingURL: collectionSite + '/#pair=' + data.pairToken };
}
