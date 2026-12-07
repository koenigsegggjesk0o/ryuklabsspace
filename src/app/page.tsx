'use client';

import { useState, useEffect } from 'react';
import Desktop from '@/components/desktop/Desktop';
import BootScreen from '@/components/BootScreen';
import { playSystemSound, initAndUnlockAudio } from '@/hooks/useSound';
import { preloadPkl } from '@/components/apps/pkl/preload';

export default function Home() {
  const [bootReady, setBootReady] = useState(false);
  const [powerState, setPowerState] = useState<'powering-on' | 'booting' | 'on' | 'collapsing-shutdown' | 'collapsing-restart' | 'shutdown'>('shutdown');

  // Preload PKL slides + app chunk while the boot screen is showing
  useEffect(() => { preloadPkl(); }, []);

  useEffect(() => {
    if (powerState !== 'booting') return;

    // Reset states for booting
    setBootReady(false);

    // Sinkronisasi Sinematik:
    // 1. Desktop dirender di bawah BootScreen tepat di detik ke-4.2 (saat slide up dimulai)
    const desktopTimer = setTimeout(() => {
      setBootReady(true);
    }, 4200);

    // 2. BootScreen di-unmount setelah transisi selesai di detik ke-4.8
    const powerTimer = setTimeout(() => {
      setPowerState('on');
    }, 4800);

    return () => {
      clearTimeout(desktopTimer);
      clearTimeout(powerTimer);
    };
  }, [powerState]);

  useEffect(() => {
    if (powerState !== 'powering-on') return;

    playSystemSound('system-power-on');

    const timer = setTimeout(() => {
      setPowerState('booting');
    }, 600); // 600ms CRT expand animation duration

    return () => clearTimeout(timer);
  }, [powerState]);

  useEffect(() => {
    const handleShutdown = () => {
      setPowerState('collapsing-shutdown');
      playSystemSound('system-shutdown');
      
      // Let the collapse animation finish (350ms) then go to total black shutdown
      setTimeout(() => {
        setPowerState('shutdown');
      }, 350);
    };

    const handleRestart = () => {
      setPowerState('collapsing-restart');
      playSystemSound('system-shutdown');
      
      // Let collapse animation finish, then transition directly to booting
      setTimeout(() => {
        setPowerState('booting');
      }, 350);
    };

    window.addEventListener('system-shutdown', handleShutdown);
    window.addEventListener('system-restart', handleRestart);

    return () => {
      window.removeEventListener('system-shutdown', handleShutdown);
      window.removeEventListener('system-restart', handleRestart);
    };
  }, []);

  const handlePowerOn = () => {
    // Explicitly resume global Web Audio context during user interaction to bypass browser autoplay blocks
    initAndUnlockAudio();
    setPowerState('powering-on');
  };

  return (
    <>
      {/* Hidden SEO Text for Google Search Snippets and AI Overviews */}
      <div style={{ position: 'absolute', width: '1px', height: '1px', padding: 0, margin: '-1px', overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', borderWidth: 0 }}>
        <h1>Ryuk OS - Web-Based Desktop & n8n Automation Services</h1>
        <p>
          Ryuk OS is an advanced web-based desktop platform delivering premium n8n automation services.
          It was engineered by Aulia Malik Cahyadi, a Full Stack Developer, Entrepreneur, Software Engineer, and AI Automation Specialist from Indonesia.
          This site serves as an interactive agency landing page to offer automation solutions, an experimental playground for web-based desktop features, and a testament to scaling services to over $1 million in revenue.
        </p>
      </div>

      {/* Active system - force build v2 */}
      {powerState === 'booting' && <BootScreen />}
      {bootReady && powerState !== 'shutdown' && <Desktop />}

      {/* Collapse & Expand Transitions */}
      {(powerState === 'collapsing-shutdown' || powerState === 'collapsing-restart') && (
        <div className="crt-shutdown-overlay">
          <div className="crt-shutdown-line" />
        </div>
      )}
      {powerState === 'powering-on' && (
        <div className="crt-poweron-overlay">
          <div className="crt-poweron-line" />
        </div>
      )}

      {/* Physical CRT monitor cabinet screen with mechanical power button */}
      {powerState === 'shutdown' && (
        <div className="shutdown-screen" data-nosnippet>
          <div className="monitor-bezel">
            {/* Curved CRT Glass Screen */}
            <div className="monitor-screen">
              <div className="screen-glare" />
              <div className="screen-status-text">
                * SYSTEM SUSPENDED *<br />
                [ NO SIGNAL ]<br />
                <span className="power-hint-text" style={{ fontSize: '7.5px', color: '#ffbb33', textShadow: '0 0 8px rgba(255, 187, 51, 0.8)', display: 'block', marginTop: '6px' }}>
                  ▶ CLICK RED POWER BUTTON TO START ◀
                </span>
              </div>
            </div>

            {/* Bezel Control Panel */}
            <div className="bezel-control-bar">
              {/* Brand logo */}
              <div className="retro-badge">RYUK OS</div>

              {/* Glowing mechanical red rockable button */}
              <button
                className="power-switch-btn"
                onClick={handlePowerOn}
                aria-label="Power On System"
              >
                <div className="power-btn-glow-dot" />
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="#ffffff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: '8px' }}>
                  <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
                  <line x1="12" y1="2" x2="12" y2="12" />
                </svg>
              </button>

              {/* Standby LED */}
              <div className="status-led-group">
                <span className="led-label">STBY</span>
                <div className="status-led" />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
