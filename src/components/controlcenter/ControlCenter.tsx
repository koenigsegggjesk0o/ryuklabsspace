'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWindowManager } from '@/contexts/WindowManager';
import { useSpotify } from '@/contexts/SpotifyContext';
import {
  Wifi, Bluetooth, Radio,
  Moon, Sun, BellOff,
  Airplay, Layers,
  Volume1, Volume2, Monitor,
  SkipBack, Play, Pause, SkipForward,
  Music2, Calculator, Timer, Camera, Contrast
} from 'lucide-react';
import './ControlCenter.css';

export default function ControlCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const { theme, toggleTheme, openWindow } = useWindowManager();
  const {
    currentTrack, isPlaying, togglePlay, nextTrack, prevTrack,
    volume: spotifyVolume, setVolumeLevel,
  } = useSpotify();

  const [brightness, setBrightness]   = useState(75);
  const [volume, setVolume]           = useState(65);
  const [wifiOn, setWifiOn]           = useState(true);
  const [bluetoothOn, setBluetoothOn] = useState(true);
  const [airdropOn, setAirdropOn]     = useState(true);
  const [focusOn, setFocusOn]         = useState(false);
  const [mirroringOn, setMirroringOn] = useState(false);
  const [stageOn, setStageOn]         = useState(false);
  const [contrastOn, setContrastOn]   = useState(false);
  const [timerOn, setTimerOn]         = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = () => setIsOpen(p => !p);
    window.addEventListener('toggle-control-center', handler);
    return () => window.removeEventListener('toggle-control-center', handler);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        const btn = document.querySelector('.cc-toggle');
        if (btn && btn.contains(e.target as Node)) return;
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [isOpen]);

  useEffect(() => {
    document.documentElement.style.setProperty('--wallpaper-brightness', `${brightness / 100}`);
  }, [brightness]);

  useEffect(() => { setVolume(Math.round(spotifyVolume * 100)); }, [spotifyVolume]);

  const handleVolume = (v: number) => { setVolume(v); setVolumeLevel(v / 100); };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={panelRef}
          className="cc"
          initial={{ opacity: 0, scale: 0.92, y: -12, filter: 'blur(16px)' }}
          animate={{ opacity: 1, scale: 1,    y: 0,   filter: 'blur(0px)'  }}
          exit={{    opacity: 0, scale: 0.92, y: -8,  filter: 'blur(16px)' }}
          transition={{ type: 'spring', stiffness: 550, damping: 36, mass: 0.1 }}
        >
          {/* ══ TOP SECTION: Grid of Connectivity + Now Playing ══ */}
          <div className="cc-top-grid">

            {/* Top-Left: Wi-Fi Pill (Spans 2 columns) */}
            <div
              className={`cc-pill-tile cc-wifi-tile ${wifiOn ? 'active' : ''}`}
              onClick={() => setWifiOn(!wifiOn)}
            >
              <div className="cc-circle-icon">
                <Wifi size={17} strokeWidth={2.4} />
              </div>
              <div className="cc-pill-text">
                <span className="cc-pill-title">Wi-Fi</span>
                <span className="cc-pill-sub">{wifiOn ? 'Home' : 'Off'}</span>
              </div>
            </div>

            {/* Below Wi-Fi: Bluetooth & AirDrop Circular Buttons */}
            <div className="cc-circ-buttons-row">
              <button
                className={`cc-circ-btn ${bluetoothOn ? 'active' : ''}`}
                onClick={() => setBluetoothOn(!bluetoothOn)}
                title="Bluetooth"
              >
                <Bluetooth size={19} strokeWidth={2.2} />
              </button>
              <button
                className={`cc-circ-btn ${airdropOn ? 'active' : ''}`}
                onClick={() => setAirdropOn(!airdropOn)}
                title="AirDrop"
              >
                <Radio size={19} strokeWidth={2.2} />
              </button>
            </div>

            {/* Right Side: Now Playing Box (Spans 2 rows vertically) */}
            <div className="cc-np-box">
              <div className="cc-np-art">
                {currentTrack.coverUrl ? (
                  <img
                    src={currentTrack.coverUrl}
                    alt={currentTrack.title}
                    className={`cc-np-art-img ${isPlaying ? 'spinning' : ''}`}
                  />
                ) : (
                  <div className="cc-np-placeholder">
                    <Music2 size={32} strokeWidth={1.3} opacity={0.35} />
                  </div>
                )}
              </div>
              <div className="cc-np-details">
                <div className="cc-np-title">{currentTrack.title || 'Not Playing'}</div>
                <div className="cc-np-artist">{currentTrack.artist || 'Select a track'}</div>
              </div>
              <div className="cc-np-controls">
                <button className="cc-np-ctrl-btn" onClick={prevTrack}>
                  <SkipBack size={15} strokeWidth={2.2} fill="currentColor" />
                </button>
                <button className="cc-np-ctrl-btn play" onClick={togglePlay}>
                  {isPlaying
                    ? <Pause size={18} strokeWidth={2.2} fill="currentColor" />
                    : <Play size={18} strokeWidth={2.2} fill="currentColor" />
                  }
                </button>
                <button className="cc-np-ctrl-btn" onClick={nextTrack}>
                  <SkipForward size={15} strokeWidth={2.2} fill="currentColor" />
                </button>
              </div>
            </div>

          </div>

          {/* ══ ROW 3: Focus Pill + 2 Square/Circ Icon Buttons ══ */}
          <div className="cc-mid-row">
            <div
              className={`cc-pill-tile cc-focus-tile ${focusOn ? 'active' : ''}`}
              onClick={() => setFocusOn(!focusOn)}
            >
              <div className="cc-circle-icon">
                {focusOn ? <Moon size={16} strokeWidth={2.2} fill="currentColor" /> : <BellOff size={16} strokeWidth={2.2} />}
              </div>
              <span className="cc-focus-title">Focus</span>
            </div>

            <button
              className={`cc-icon-sq-btn ${stageOn ? 'active' : ''}`}
              onClick={() => setStageOn(!stageOn)}
              title="Stage Manager"
            >
              <Layers size={19} strokeWidth={2} />
            </button>

            <button
              className={`cc-icon-sq-btn ${mirroringOn ? 'active' : ''}`}
              onClick={() => setMirroringOn(!mirroringOn)}
              title="Screen Mirroring"
            >
              <Airplay size={19} strokeWidth={2} />
            </button>
          </div>

          {/* ══ ROW 4: Display Slider ══ */}
          <div className="cc-slider-card">
            <div className="cc-slider-title">Display</div>
            <div className="cc-slider-row">
              <Sun size={13} strokeWidth={2.2} className="cc-slider-min-icon" />
              <div className="cc-slider-track">
                <div className="cc-slider-fill" style={{ width: `${brightness}%` }} />
                <input
                  type="range"
                  className="cc-range-input"
                  min="10"
                  max="100"
                  value={brightness}
                  onChange={e => setBrightness(Number(e.target.value))}
                />
              </div>
              <Sun size={17} strokeWidth={2.2} className="cc-slider-max-icon" />
            </div>
          </div>

          {/* ══ ROW 5: Sound Slider ══ */}
          <div className="cc-slider-card">
            <div className="cc-slider-title">Sound</div>
            <div className="cc-slider-row">
              <Volume1 size={14} strokeWidth={2.2} className="cc-slider-min-icon" />
              <div className="cc-slider-track">
                <div className="cc-slider-fill" style={{ width: `${volume}%` }} />
                <input
                  type="range"
                  className="cc-range-input"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={e => handleVolume(Number(e.target.value))}
                />
              </div>
              <Volume2 size={17} strokeWidth={2.2} className="cc-slider-max-icon" />
              <button className="cc-airplay-btn" title="AirPlay Options">
                <Airplay size={14} strokeWidth={2} />
              </button>
            </div>
          </div>

          {/* ══ ROW 6: 4 Quick Circular Action Buttons ══ */}
          <div className="cc-quick-actions-row">
            <button
              className={`cc-action-circ-btn ${theme === 'dark' ? 'active' : ''}`}
              onClick={toggleTheme}
              title="Toggle Theme / Dark Mode"
            >
              <Contrast size={18} strokeWidth={2} />
            </button>
            <button
              className="cc-action-circ-btn"
              onClick={() => openWindow('calculator')}
              title="Calculator"
            >
              <Calculator size={18} strokeWidth={2} />
            </button>
            <button
              className={`cc-action-circ-btn ${timerOn ? 'active' : ''}`}
              onClick={() => setTimerOn(!timerOn)}
              title="Timer / Stopwatch"
            >
              <Timer size={18} strokeWidth={2} />
            </button>
            <button
              className="cc-action-circ-btn"
              onClick={() => {
                const nav = window.navigator as any;
                if (nav.mediaDevices?.getDisplayMedia) {
                  nav.mediaDevices.getDisplayMedia({ video: true }).catch(() => {});
                }
              }}
              title="Screenshot / Screen Recording"
            >
              <Camera size={18} strokeWidth={2} />
            </button>
          </div>

          {/* ══ ROW 7: Edit Controls Pill ══ */}
          <div className="cc-edit-controls-wrap">
            <button className="cc-edit-controls-btn">
              Edit Controls
            </button>
          </div>

        </motion.div>
      )}
    </AnimatePresence>
  );
}
