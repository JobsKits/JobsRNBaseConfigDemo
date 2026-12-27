import { fetch } from 'expo/fetch';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AppState, Linking } from 'react-native';
import {
  InvalidResponse, RateLimited, requestCollection, validUDID,
  type CollectionStatus, type Operation, type Session,
} from './protocol';

type SavedCollection = { session: Session; cookie: string; pairingURL?: string };

export function useDeviceCollection(focused: boolean) {
  const [foreground, setForeground] = useState(AppState.currentState !== 'background');
  const [collection, setCollection] = useState<SavedCollection>();
  const [status, setStatus] = useState<CollectionStatus>('initial');
  const [busy, setBusy] = useState(false);
  const current = useRef<SavedCollection | undefined>(undefined);
  const request = useRef<AbortController | undefined>(undefined);
  // 系统确认框可能在页面退出后才回调，不能复用弹窗打开时的焦点状态。
  const visibleNow = useRef(false);
  const visible = focused && foreground;

  const storeCollection = useCallback((next?: SavedCollection) => {
    current.current = next;
    setCollection(next);
  }, []);

  const open = useCallback(() => {
    if (!visibleNow.current || AppState.currentState === 'background') return;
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
    if (!visibleNow.current || AppState.currentState === 'background' || request.current) return;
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
      const result = await requestCollection(fetch, method, previous?.cookie, pending.signal);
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
    return () => {
      listener.remove();
      current.current = undefined;
    };
  }, []);

  useLayoutEffect(() => {
    if (!visible) return;
    visibleNow.current = true;
    if (current.current) void run('GET');
    return () => {
      visibleNow.current = false;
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
    canOpen: visible && Boolean(collection?.pairingURL) && !busy,
    canClear: visible && Boolean(collection) && !busy,
    open,
    start: () => run('POST'),
    refresh: () => run('GET'),
    clear: () => run('DELETE'),
  };
}
