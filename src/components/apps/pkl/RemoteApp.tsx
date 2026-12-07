'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { publish, subscribe, RelayStatus } from './remote';

const KEY = 'pkl-remote-code';

export default function RemoteApp() {
  const [input, setInput] = useState('');
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<RelayStatus>('connecting');
  const [state, setState] = useState('');

  useEffect(() => {
    try { const c = localStorage.getItem(KEY); if (c) setInput(c); } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (!code) return;
    const off = subscribe(
      code,
      t => { if (t.startsWith('state:')) setState(t.slice(6)); },
      s => { setStatus(s); if (s === 'connected') publish(code, 'cmd:hello'); },
    );
    return off;
  }, [code]);

  const connect = useCallback(() => {
    const c = input.trim().toUpperCase();
    if (c.length < 4) return;
    try { localStorage.setItem(KEY, c); } catch { /* ignore */ }
    setState('');
    setCode(c);
  }, [input]);

  const send = (cmd: 'next' | 'prev') => {
    navigator.vibrate?.(15);
    publish(code, `cmd:${cmd}`);
  };

  const btn: React.CSSProperties = {
    flex: 1, fontSize: 28, fontWeight: 700, border: 0, borderRadius: 16,
    background: '#1a7f37', color: '#fff', cursor: 'pointer', touchAction: 'manipulation',
  };

  if (!code) {
    return (
      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12, height: '100%', background: '#f2f2f2', color: '#222' }}>
        <b style={{ fontSize: 18 }}>Remote PKL</b>
        <span style={{ fontSize: 13 }}>Buka <code>pkl</code> di laptop, lalu masukkan kode yang tampil di bawah slide.</span>
        <input
          value={input}
          onChange={e => setInput(e.target.value.toUpperCase())}
          onKeyDown={e => { e.stopPropagation(); if (e.key === 'Enter') connect(); }}
          placeholder="KODE"
          maxLength={6}
          autoCapitalize="characters"
          style={{ fontSize: 28, textAlign: 'center', letterSpacing: 6, padding: 10, borderRadius: 10, border: '1px solid #bbb' }}
        />
        <button onClick={connect} style={{ ...btn, flex: 'none', fontSize: 18, padding: 12 }}>Hubungkan</button>
      </div>
    );
  }

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, height: '100%', background: '#f2f2f2', color: '#222' }}>
      <div style={{ textAlign: 'center', fontSize: 13 }}>
        Kode <b>{code}</b> · {status === 'connected' ? '● terhubung' : status === 'error' ? '● gagal, mencoba lagi' : '● menghubungkan'}
      </div>
      <div style={{ textAlign: 'center', fontSize: 40, fontWeight: 700 }}>{state ? `Slide ${state}` : '—'}</div>
      <div style={{ display: 'flex', gap: 12, flex: 1, minHeight: 120 }}>
        <button style={{ ...btn, background: '#555' }} onClick={() => send('prev')}>‹ Prev</button>
        <button style={btn} onClick={() => send('next')}>Next ›</button>
      </div>
      <button onClick={() => setCode('')} style={{ border: 0, background: 'transparent', color: '#666', fontSize: 12 }}>Ganti kode</button>
    </div>
  );
}
