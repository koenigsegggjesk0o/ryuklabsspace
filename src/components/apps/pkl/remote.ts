// Remote control relay over ntfy.sh (plain HTTPS, works across different networks).
export const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const makeCode = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(6)), b => CODE_CHARS[b % CODE_CHARS.length]).join('');
export const topicFor = (code: string) => `ryukpkl-${code.trim().toLowerCase()}`;

export function publish(code: string, text: string) {
  return fetch(`https://ntfy.sh/${topicFor(code)}`, { method: 'POST', body: text }).catch(() => {});
}

export type RelayStatus = 'connecting' | 'connected' | 'error';

export function subscribe(code: string, onText: (t: string) => void, onStatus: (s: RelayStatus) => void) {
  const es = new EventSource(`https://ntfy.sh/${topicFor(code)}/sse`);
  onStatus('connecting');
  es.onopen = () => onStatus('connected');
  es.onerror = () => onStatus('error'); // EventSource retries by itself
  es.onmessage = e => {
    try {
      const d = JSON.parse(e.data);
      if (d.event === 'message' && typeof d.message === 'string') onText(d.message);
    } catch { /* ignore */ }
  };
  return () => es.close();
}
