import React, { useState, useEffect } from 'react';
import { playSystemSound } from '@/hooks/useSound';
import './BootScreen.css';

export default function BootScreen() {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // 1. Play Hello letters chimes (Pentatonic scale ascending)
    const helloTimes = [200, 300, 400, 500, 600, 700];
    const helloFreqs = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25];
    const helloTimers = helloTimes.map((delay, index) => 
      setTimeout(() => {
        playSystemSound('boot-chime', undefined, helloFreqs[index]);
      }, delay)
    );

    // 2. Play Loading box popup pop
    const popTimer = setTimeout(() => {
      playSystemSound('boot-pop');
    }, 1200);

    // 3. Play Copyright text pop
    const copyTimer = setTimeout(() => {
      playSystemSound('boot-chime', undefined, 130.81); // Warm C3 bass note
    }, 1800);

    // 4. Play Loading Bar stepping clicks (10 steps from 1.75s to 4.0s to match CSS steps(10, end) perfectly!)
    const stepTimers = Array.from({ length: 10 }).map((_, step) => {
      const delay = 1750 + step * 250;
      return setTimeout(() => {
        playSystemSound('boot-click');
      }, delay);
    });

    // 5. Play Sliding Wipe Up sound at 4.2s (when pixelWipe animation starts)
    const wipeTimer = setTimeout(() => {
      playSystemSound('boot-wipe');
    }, 4200);

    // Animasinya butuh waktu 4.2s untuk wipe up, ditambah sedikit delay sebelum unmount total.
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 4800); 

    return () => {
      helloTimers.forEach(clearTimeout);
      stepTimers.forEach(clearTimeout);
      clearTimeout(popTimer);
      clearTimeout(copyTimer);
      clearTimeout(wipeTimer);
      clearTimeout(timer);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div className="boot-overlay">
      {/* Teks Hello */}
      <div className="hello-container">
        <span className="hello-letter">h</span>
        <span className="hello-letter">e</span>
        <span className="hello-letter">l</span>
        <span className="hello-letter">l</span>
        <span className="hello-letter">o</span>
        <span className="hello-letter">.</span>
      </div>

      {/* Teks Loading */}
      <div className="loading-text">
        LOADING<span className="dots"></span>
      </div>

      {/* Loading Bar */}
      <div className="loading-box">
        <div className="loading-fill"></div>
      </div>

      {/* Copyright */}
      <div className="copyright-text">© 1985-2026 RYUK OS SYSTEM INC.</div>
    </div>
  );
}
