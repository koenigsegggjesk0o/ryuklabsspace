'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import './PklApp.css';

const TOTAL = 10;
const slideSrc = (i: number) => `/pkl/slide-${String(i + 1).padStart(2, '0')}.jpg`;

export default function PklApp() {
  const [index, setIndex] = useState(0);
  const [isFull, setIsFull] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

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

  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
    else if (e.key === 'Home') setIndex(0);
    else if (e.key === 'End') setIndex(TOTAL - 1);
    else if (e.key === 'F11' && document.fullscreenElement) { e.preventDefault(); document.exitFullscreen(); }
  }, [next, prev]);

  return (
    <div
      ref={boxRef}
      className={`pkl-app ${isFull ? 'pkl-full' : ''}`}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div className="pkl-stage" onClick={next}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={slideSrc(index)} alt={`Slide ${index + 1}`} className="pkl-slide" draggable={false} />
      </div>
      {!isFull && (
        <div className="pkl-bar" onClick={e => e.stopPropagation()}>
          <button onClick={prev} disabled={index === 0} aria-label="Previous">‹</button>
          <span>{index + 1} / {TOTAL}</span>
          <button onClick={next} disabled={index === TOTAL - 1} aria-label="Next">›</button>
          <button className="pkl-fs" onClick={toggleFullscreen}>Layar penuh</button>
        </div>
      )}
    </div>
  );
}
