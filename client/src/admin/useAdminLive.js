import { useEffect, useRef, useState } from 'react';
import { getValidToken } from '../api/authApi';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export function useAdminLiveConnection(enabled) {
  const [status, setStatus] = useState('connecting');
  useEffect(() => {
    if (!enabled) return undefined;
    let stopped = false;
    let reconnect;
    let refreshTimer;
    let fallback;
    let controller;
    let retry = 1000;
    const refresh = () => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        window.dispatchEvent(new CustomEvent('marcob-catalog-refresh'));
        window.dispatchEvent(new CustomEvent('marcob-admin-live-update'));
      }, 150);
    };
    const connect = async () => {
      controller = new AbortController();
      try {
        const token = await getValidToken();
        if (stopped) return;
        if (!token) { setStatus('unauthorized'); return; }
        const response = await fetch(`${API_BASE}/api/admin/events`, {
          headers: { Accept: 'text/event-stream', Authorization: `Bearer ${token}` },
          signal: controller.signal,
          cache: 'no-store',
        });
        if (response.status === 401 || response.status === 403) {
          setStatus('unauthorized');
          // Tokens may be refreshed elsewhere. Retry with the latest token, never in the URL.
          reconnect = setTimeout(connect, 30000);
          return;
        }
        if (!response.ok || !response.body || !response.headers.get('content-type')?.includes('text/event-stream')) {
          throw new Error('SSE unavailable');
        }
        clearInterval(fallback);
        fallback = undefined;
        setStatus('connected');
        retry = 1000;
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        try {
          while (!stopped) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
            let boundary;
            while ((boundary = buffer.indexOf('\n\n')) >= 0) {
              const block = buffer.slice(0, boundary);
              buffer = buffer.slice(boundary + 2);
              const event = block.split('\n').find((line) => line.startsWith('event:'))?.slice(6).trim();
              if (event === 'ready' || event === 'change') refresh();
            }
          }
        } finally { reader.releaseLock(); }
      } catch (error) {
        if (stopped || error.name === 'AbortError') return;
      }
      if (!stopped) {
        setStatus('reconnecting');
        // Slow polling keeps operators current on proxies that cannot stream SSE.
        if (!fallback) fallback = setInterval(refresh, 30000);
        reconnect = setTimeout(connect, retry);
        retry = Math.min(retry * 2, 30000);
      }
    };
    connect();
    const online = () => {
      clearTimeout(reconnect);
      controller?.abort();
      connect();
    };
    window.addEventListener('online', online);
    return () => {
      stopped = true;
      controller?.abort();
      clearTimeout(reconnect);
      clearTimeout(refreshTimer);
      clearInterval(fallback);
      window.removeEventListener('online', online);
    };
  }, [enabled]);
  return status;
}

/** Defer form refreshes while editing; list views can refresh immediately. */
export function useAdminLiveRevision(paused = false) {
  const [revision, setRevision] = useState(0);
  const pending = useRef(false);
  const pauseRef = useRef(paused);
  pauseRef.current = paused;
  useEffect(() => {
    const listener = () => {
      if (pauseRef.current) {
        pending.current = true;
        window.dispatchEvent(new CustomEvent('marcob-admin-refresh-deferred'));
      } else setRevision((current) => current + 1);
    };
    window.addEventListener('marcob-admin-live-update', listener);
    return () => window.removeEventListener('marcob-admin-live-update', listener);
  }, []);
  useEffect(() => {
    if (!paused && pending.current) {
      pending.current = false;
      setRevision((current) => current + 1);
      window.dispatchEvent(new CustomEvent('marcob-admin-refresh-resumed'));
    }
  }, [paused]);
  return revision;
}
