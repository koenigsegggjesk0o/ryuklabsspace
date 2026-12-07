'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import './PklApp.css';
import { makeCode, publish, subscribe, RelayStatus } from './remote';

import { PKL_TOTAL as TOTAL, pklSlideSrc as slideSrc } from './preload';

export default function PklApp() {
  const [index, setIndex] = useState(0);
  const [isFull, setIsFull] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const [code, setCode] = useState('');
  const [relay, setRelay] = useState<RelayStatus>('connecting');
  const indexRef = useRef(0);
  indexRef.current = index;

  const next = useCallback(() => setIndex(i => Math.min(i + 1, TOTAL - 1)), []);
  const prev = useCallback(() => setIndex(i => Math.max(i - 1, 0)), []);

  const toggleFullscreen = useCallback(async () => {
    const el = boxRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
        // Best effort: keep Esc from exiting so F11 is the way out (Chromium only).
        const kb = (navigator as unknown as { keyboard?: { lock?: (keys: string[]) => Promise<void> } }).keyboard;
        kb?.lock?.(['Escape']).catch(() => {});
      }
    } catch {
      /* fullscreen not allowed */
    }
  }, []);

  // Remote control: pairing code + relay subscription
  useEffect(() => { setCode(makeCode()); }, []);
  useEffect(() => {
    if (!code) return;
    return subscribe(
      code,
      t => {
        if (t === 'cmd:next') next();
        else if (t === 'cmd:prev') prev();
        else if (t === 'cmd:hello') publish(code, `state:${indexRef.current + 1}/${TOTAL}`);
      },
      setRelay,
    );
  }, [code, next, prev]);
  useEffect(() => {
    if (code && relay === 'connected') publish(code, `state:${index + 1}/${TOTAL}`);
  }, [index, code, relay]);

  // Window's green button and title-bar double-click send this event
  useEffect(() => {
    const handler = () => { toggleFullscreen(); };
    window.addEventListener('pkl-fullscreen', handler);
    return () => window.removeEventListener('pkl-fullscreen', handler);
  }, [toggleFullscreen]);

  useEffect(() => {
    const onChange = () => {
      const full = document.fullscreenElement === boxRef.current;
      setIsFull(full);
      if (!full) {
        const kb = (navigator as unknown as { keyboard?: { unlock?: () => void } }).keyboard;
        kb?.unlock?.();
      }
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const handleKey = useCallback((e: { key: string; preventDefault: () => void }) => {
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
    else if (e.key === 'Home') setIndex(0);
    else if (e.key === 'End') setIndex(TOTAL - 1);
    else if (e.key === 'F11' && document.fullscreenElement) { e.preventDefault(); document.exitFullscreen(); }
  }, [next, prev]);

  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    e.stopPropagation();
    handleKey(e);
  }, [handleKey]);

  // In fullscreen, arrow keys must work even if focus is lost
  useEffect(() => {
    if (!isFull) return;
    boxRef.current?.focus();
    const onWinKey = (e: KeyboardEvent) => handleKey(e);
    window.addEventListener('keydown', onWinKey);
    return () => window.removeEventListener('keydown', onWinKey);
  }, [isFull, handleKey]);

  // Focus on open so arrow keys work right away
  useEffect(() => { boxRef.current?.focus(); }, []);

  return (
    <div
      ref={boxRef}
      className={`pkl-app ${isFull ? 'pkl-full' : ''}`}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div className="pkl-stage" onClick={next}>
        {Array.from({ length: TOTAL }, (_, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            src={slideSrc(i)}
            alt={`Slide ${i + 1}`}
            className={`pkl-slide ${i === index ? 'active' : i < index ? 'before' : 'after'}`}
            draggable={false}
            loading="eager"
            decoding="async"
          />
        ))}
      </div>
      {!isFull && (
        <div className="pkl-bar" onClick={e => e.stopPropagation()}>
          <button onClick={prev} disabled={index === 0} aria-label="Previous">‹</button>
          <span>{index + 1} / {TOTAL}</span>
          <button onClick={next} disabled={index === TOTAL - 1} aria-label="Next">›</button>
          <button className="pkl-fs" onClick={toggleFullscreen}>Layar penuh</button>
          <span className={`pkl-remote ${relay}`} title="Ketik 'remote' di Terminal HP lalu masukkan kode ini">
            Remote: <b>{code || '...'}</b> {relay === 'connected' ? '● siap' : relay === 'error' ? '● gagal' : '● menghubungkan'}
          </span>
        </div>
      )}
    </div>
  );
}
