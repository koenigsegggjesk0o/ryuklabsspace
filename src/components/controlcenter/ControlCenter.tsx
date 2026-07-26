'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWindowManager } from '@/contexts/WindowManager';
import { useSpotify } from '@/contexts/SpotifyContext';
import {
  Wifi, Bluetooth, Radio, Sun, Moon, BellOff,
  Airplay, Layers, Volume1, Volume2, Monitor,
  SkipBack, Play, Pause, SkipForward,
  Music2,
} from 'lucide-react';
import './ControlCenter.css';

export default function ControlCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const { theme, toggleTheme } = useWindowManager();
  const {
    currentTrack, isPlaying, togglePlay, nextTrack, prevTrack,
    volume: spotifyVolume, setVolumeLevel,
  } = useSpotify();

  const [brightness, setBrightness] = useState(80);
  const [volume, setVolume] = useState(65);
  const [wifiOn, setWifiOn] = useState(true);
  const [bluetoothOn, setBluetoothOn] = useState(true);
  const [airdropOn, setAirdropOn] = useState(false);
  const [focusOn, setFocusOn] = useState(false);
  const [stageManagerOn, setStageManagerOn] = useState(false);
  const [mirroringOn, setMirroringOn] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = () => setIsOpen(prev => !prev);
    window.addEventListener('toggle-control-center', handler);
    return () => window.removeEventListener('toggle-control-center', handler);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        const ccButton = document.querySelector('.cc-toggle');
        if (ccButton && ccButton.contains(e.target as Node)) return;
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isOpen]);

  useEffect(() => {
    document.documentElement.style.setProperty('--wallpaper-brightness', `${brightness / 100}`);
  }, [brightness]);

  useEffect(() => {
    setVolume(Math.round(spotifyVolume * 100));
  }, [spotifyVolume]);

  const handleVolumeChange = (newVal: number) => {
    setVolume(newVal);
    setVolumeLevel(newVal / 100);
  };

  const brightFilled = brightness > 15;
  const volFilled = volume > 15;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={panelRef}
          className="cc"
          initial={{ opacity: 0, scale: 0.94, y: -8, filter: 'blur(12px)' }}
          animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 0.94, y: -6, filter: 'blur(12px)' }}
          transition={{ type: 'spring', stiffness: 520, damping: 38, mass: 0.12 }}
        >
          {/* ── Row 1: Connectivity + Now Playing ── */}
          <div className="cc-grid">

            {/* Left: Wi-Fi, Bluetooth, AirDrop */}
            <div className="cc-tile cc-connectivity">
              <button className="cc-conn-item" onClick={() => setWifiOn(!wifiOn)}>
                <div className={`cc-conn-icon ${wifiOn ? 'active' : ''}`}>
                  <Wifi size={16} strokeWidth={2.2} />
                </div>
                <div className="cc-conn-text">
                  <span className="cc-conn-title">Wi-Fi</span>
                  <span className="cc-conn-sub">{wifiOn ? 'Ryuk_5G' : 'Off'}</span>
                </div>
              </button>

              <button className="cc-conn-item" onClick={() => setBluetoothOn(!bluetoothOn)}>
                <div className={`cc-conn-icon ${bluetoothOn ? 'active' : ''}`}>
                  <Bluetooth size={16} strokeWidth={2.2} />
                </div>
                <div className="cc-conn-text">
                  <span className="cc-conn-title">Bluetooth</span>
                  <span className="cc-conn-sub">{bluetoothOn ? 'On' : 'Off'}</span>
                </div>
              </button>

              <button className="cc-conn-item" onClick={() => setAirdropOn(!airdropOn)}>
                <div className={`cc-conn-icon ${airdropOn ? 'active' : ''}`}>
                  <Radio size={16} strokeWidth={2.2} />
                </div>
                <div className="cc-conn-text">
                  <span className="cc-conn-title">AirDrop</span>
                  <span className="cc-conn-sub">{airdropOn ? 'Everyone' : 'Contacts'}</span>
                </div>
              </button>
            </div>

            {/* Right: Now Playing */}
            <div className="cc-tile cc-now-playing">
              <div className="cc-np-header">
                {currentTrack.coverUrl ? (
                  <img
                    src={currentTrack.coverUrl}
                    alt={currentTrack.title}
                    className={`cc-np-art-img ${isPlaying ? 'spinning' : ''}`}
                  />
                ) : (
                  <div className="cc-np-art">
                    <Music2 size={20} strokeWidth={1.5} opacity={0.3} />
                  </div>
                )}
                <div className="cc-np-meta">
                  <div className="cc-np-title">{currentTrack.title || 'Not Playing'}</div>
                  <div className="cc-np-artist">{currentTrack.artist || ''}</div>
                </div>
                <div className="cc-np-waveform">
                  {isPlaying && (
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" opacity="0.6">
                      <rect x="0" y="4" width="2.5" height="6" rx="1.2">
                        <animate attributeName="height" values="6;10;4;8;6" dur="1.1s" repeatCount="indefinite" />
                        <animate attributeName="y" values="4;2;5;3;4" dur="1.1s" repeatCount="indefinite" />
                      </rect>
                      <rect x="4" y="2" width="2.5" height="10" rx="1.2">
                        <animate attributeName="height" values="10;4;8;6;10" dur="0.9s" repeatCount="indefinite" />
                        <animate attributeName="y" values="2;5;3;4;2" dur="0.9s" repeatCount="indefinite" />
                      </rect>
                      <rect x="8" y="3" width="2.5" height="8" rx="1.2">
                        <animate attributeName="height" values="8;12;5;9;8" dur="1.3s" repeatCount="indefinite" />
                        <animate attributeName="y" values="3;1;4.5;2.5;3" dur="1.3s" repeatCount="indefinite" />
                      </rect>
                    </svg>
                  )}
                </div>
              </div>

              <div className="cc-np-controls">
                <button className="cc-np-btn" onClick={prevTrack}>
                  <SkipBack size={20} strokeWidth={2} fill="currentColor" />
                </button>
                <button className="cc-np-btn cc-play-pause" onClick={togglePlay}>
                  {isPlaying
                    ? <Pause size={22} strokeWidth={2} fill="currentColor" />
                    : <Play size={22} strokeWidth={2} fill="currentColor" />
                  }
                </button>
                <button className="cc-np-btn" onClick={nextTrack}>
                  <SkipForward size={20} strokeWidth={2} fill="currentColor" />
                </button>
              </div>
            </div>
          </div>

          {/* ── Row 2: Screen Mirroring + Stage Manager ── */}
          <div className="cc-mini-row">
            <button
              className={`cc-mini-sq ${mirroringOn ? 'active' : ''}`}
              onClick={() => setMirroringOn(!mirroringOn)}
              title="Screen Mirroring"
            >
              <Airplay size={22} strokeWidth={1.8} />
            </button>
            <button
              className={`cc-mini-sq ${stageManagerOn ? 'active' : ''}`}
              onClick={() => setStageManagerOn(!stageManagerOn)}
              title="Stage Manager"
            >
              <Layers size={22} strokeWidth={1.8} />
            </button>
          </div>

          {/* ── Row 3: Do Not Disturb + Dark Mode ── */}
          <div className="cc-pills-row">
            <button className={`cc-pill ${focusOn ? 'active' : ''}`} onClick={() => setFocusOn(!focusOn)}>
              <div className="cc-pill-icon">
                <BellOff size={16} strokeWidth={2} />
              </div>
              <span>Do Not Disturb</span>
            </button>
            <button className={`cc-pill ${theme === 'dark' ? 'active' : ''}`} onClick={toggleTheme}>
              <div className="cc-pill-icon">
                {theme === 'dark'
                  ? <Moon size={16} strokeWidth={2} fill="currentColor" />
                  : <Sun size={16} strokeWidth={2} />
                }
              </div>
              <span>Dark Mode</span>
            </button>
          </div>

          {/* ── Row 4: Display + Sound Sliders ── */}
          <div className="cc-sliders">
            {/* Brightness */}
            <div className={`cc-slider-wrap ${brightFilled ? 'filled' : ''}`}>
              <div className="cc-slider-icon">
                <Monitor size={16} strokeWidth={2.2} />
              </div>
              <div className="cc-slider-fill" style={{ width: `${Math.max(10, brightness)}%` }} />
              <input
                type="range"
                className="cc-slider-input"
                min="5"
                max="100"
                value={brightness}
                onChange={e => setBrightness(Number(e.target.value))}
              />
              <div className="cc-slider-icon-right">
                <Sun size={14} strokeWidth={2} />
              </div>
            </div>

            {/* Volume */}
            <div className={`cc-slider-wrap ${volFilled ? 'filled' : ''}`}>
              <div className="cc-slider-icon">
                <Volume1 size={16} strokeWidth={2.2} />
              </div>
              <div className="cc-slider-fill" style={{ width: `${Math.max(10, volume)}%` }} />
              <input
                type="range"
                className="cc-slider-input"
                min="0"
                max="100"
                value={volume}
                onChange={e => handleVolumeChange(Number(e.target.value))}
              />
              <div className="cc-slider-icon-right">
                <Volume2 size={14} strokeWidth={2} />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
