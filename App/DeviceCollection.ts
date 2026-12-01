import { useIsFocused } from '@react-navigation/native';
import { fetch } from 'expo/fetch';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking } from 'react-native';

export const collectionSite = 'https://jobs-device-info-pages.pages.dev';
export const collectionFieldKeys = [
  'udid', 'imei', 'imei2', 'iccid', 'meid', 'osVersion', 'modelName',
  'serial', 'modelNumber', 'seid', 'product', 'version',
] as const;

type CollectionFieldKey = typeof collectionFieldKeys[number];
type CollectionDevice = Partial<Record<CollectionFieldKey, string>> & {
  sources: Record<string, unknown>;
};
type Session = {
  state: 'waiting' | 'received';
  expiration: number;
  device?: CollectionDevice;
  rejected: boolean;
};
type SavedCollection = { session: Session; cookie: string; pairingURL?: string };
type Operation = 'GET' | 'POST' | 'DELETE';
type CollectionStatus = 'initial' | 'waiting' | 'received' | 'browser' | 'expired' | 'offline'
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

class InvalidResponse extends Error {}
class RateLimited extends Error {}

async function requestCollection(method: Operation, cookie: string | undefined, signal: AbortSignal) {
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

export function useDeviceCollection() {
  const focused = useIsFocused();
  const [foreground, setForeground] = useState(AppState.currentState !== 'background');
  const [collection, setCollection] = useState<SavedCollection>();
  const [status, setStatus] = useState<CollectionStatus>('initial');
  const [busy, setBusy] = useState(false);
  const current = useRef<SavedCollection | undefined>(undefined);
  const request = useRef<AbortController | undefined>(undefined);
  const visible = focused && foreground;

  const storeCollection = useCallback((next?: SavedCollection) => {
    current.current = next;
    setCollection(next);
  }, []);

  const open = useCallback(() => {
    const active = current.current;
    if (!active?.pairingURL) return;
    if (active.session.expiration <= Date.now()) {
      storeCollection();
      setStatus('expired');
      return;
    }
    void Linking.openURL(active.pairingURL).catch(() => {
      if (current.current === active) setStatus('openingFailed');
    });
  }, [storeCollection]);

  const run = useCallback(async (method: Operation) => {
    if (request.current) return;
    let previous = current.current;
    if (previous && previous.session.expiration <= Date.now()) {
      storeCollection();
      setStatus('expired');
      previous = undefined;
      if (method === 'GET') return;
    }
    if (method === 'DELETE') {
      storeCollection();
      setStatus('clearFailed');
    }

    const pending = new AbortController();
    request.current = pending;
    setBusy(true);
    const timeout = setTimeout(() => pending.abort(), 6_000);
    try {
      const result = await requestCollection(method, previous?.cookie, pending.signal);
      if (request.current !== pending) return;
      const session = result.session;
      const cookie = result.cookie ?? previous?.cookie;
      if (method === 'DELETE' || !session || !cookie || session.expiration <= Date.now()) {
        storeCollection();
        setStatus(method !== 'DELETE' && (previous || session) ? 'expired' : 'initial');
        return;
      }
      storeCollection({ session, cookie, pairingURL: result.pairingURL ?? previous?.pairingURL });
      setStatus(session.state === 'received' ? (validUDID(session.device?.udid) ? 'received' : 'browser')
        : session.rejected ? 'rejected' : 'waiting');
      if (method === 'POST') open();
    } catch (error) {
      if (request.current !== pending) return;
      setStatus(method === 'DELETE' ? 'clearFailed' : error instanceof RateLimited ? 'rateLimited'
        : error instanceof InvalidResponse ? 'invalid' : 'offline');
    } finally {
      clearTimeout(timeout);
      if (request.current === pending) {
        request.current = undefined;
        setBusy(false);
      }
    }
  }, [open, storeCollection]);

  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') setForeground(true);
      if (state === 'background') setForeground(false);
    });
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (current.current) void run('GET');
    return () => {
      request.current?.abort();
      request.current = undefined;
      setBusy(false);
    };
  }, [run, visible]);

  useEffect(() => {
    if (!visible || busy || !collection) return;
    const remaining = Math.max(0, collection.session.expiration - Date.now());
    const delay = collection.session.state === 'received' ? remaining : Math.min(8_000, remaining);
    const poll = setTimeout(() => void run('GET'), delay);
    return () => clearTimeout(poll);
  }, [busy, collection, run, visible]);

  return {
    status: busy ? 'busy' as const : status,
    busy,
    device: collection?.session.device,
    canOpen: Boolean(collection?.pairingURL) && !busy,
    canClear: Boolean(collection) && !busy,
    open,
    run,
  };
}
