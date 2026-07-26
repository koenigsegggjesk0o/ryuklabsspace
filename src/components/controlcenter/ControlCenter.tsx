'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWindowManager } from '@/contexts/WindowManager';
import { useSpotify } from '@/contexts/SpotifyContext';
import {
  Wifi, Bluetooth, Radio,
  Sun, Moon, BellOff,
  Airplay, Layers,
  Volume1, Volume2, Monitor,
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

  const [brightness, setBrightness] = useState(70);
  const [volume, setVolume] = useState(65);
  const [wifiOn, setWifiOn]           = useState(true);
  const [bluetoothOn, setBluetoothOn] = useState(true);
  const [airdropOn, setAirdropOn]     = useState(true);
  const [focusOn, setFocusOn]         = useState(false);
  const [mirroringOn, setMirroringOn] = useState(false);
  const [stageOn, setStageOn]         = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  /* ── open/close via event ── */
  useEffect(() => {
    const handler = () => setIsOpen(prev => !prev);
    window.addEventListener('toggle-control-center', handler);
    return () => window.removeEventListener('toggle-control-center', handler);
  }, []);

  /* ── close on outside click ── */
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        const ccBtn = document.querySelector('.cc-toggle');
        if (ccBtn && ccBtn.contains(e.target as Node)) return;
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isOpen]);

  /* ── brightness CSS var ── */
  useEffect(() => {
    document.documentElement.style.setProperty('--wallpaper-brightness', `${brightness / 100}`);
  }, [brightness]);

  /* ── sync volume with Spotify ── */
  useEffect(() => {
    setVolume(Math.round(spotifyVolume * 100));
  }, [spotifyVolume]);

  const handleVolumeChange = (v: number) => {
    setVolume(v);
    setVolumeLevel(v / 100);
  };

  const brightFilled = brightness > 15;
  const volFilled    = volume > 15;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={panelRef}
          className="cc"
          initial={{ opacity: 0, scale: 0.92, y: -10, filter: 'blur(14px)' }}
          animate={{ opacity: 1, scale: 1,    y: 0,   filter: 'blur(0px)'  }}
          exit={{    opacity: 0, scale: 0.92, y: -8,  filter: 'blur(14px)' }}
          transition={{ type: 'spring', stiffness: 540, damping: 38, mass: 0.1 }}
        >

          {/* ══ ROW 1 — Connectivity + Now Playing grid ══ */}
          <div className="cc-top-row">

            {/* Wi-Fi tile */}
            <div
              className={`cc-tile cc-wifi-tile ${wifiOn ? 'active' : ''}`}
              onClick={() => setWifiOn(!wifiOn)}
            >
              <div className="cc-conn-top">
                <div className="cc-conn-icon-wrap">
                  <Wifi size={17} strokeWidth={2.4} />
                </div>
                <div className="cc-conn-label">
                  <span className="cc-conn-name">Wi-Fi</span>
                  <span className="cc-conn-status">{wifiOn ? 'Ryuk_5G' : 'Off'}</span>
                </div>
              </div>
            </div>

            {/* Now Playing — spans 3 rows right column */}
            <div className="cc-tile cc-np-tile">
              <div className="cc-np-art-wrap">
                {currentTrack.coverUrl ? (
                  <img
                    src={currentTrack.coverUrl}
                    alt={currentTrack.title}
                    className={`cc-np-art-img ${isPlaying ? 'spinning' : ''}`}
                  />
                ) : (
                  <Music2 size={28} strokeWidth={1.4} opacity={0.25} />
                )}
              </div>

              <div className="cc-np-meta">
                <div className="cc-np-title">{currentTrack.title || 'Not Playing'}</div>
                <div className="cc-np-artist">{currentTrack.artist || ''}</div>
              </div>

              <div className="cc-np-controls">
                <button className="cc-np-btn" onClick={prevTrack}>
                  <SkipBack  size={18} strokeWidth={2} fill="currentColor" />
                </button>
                <button className="cc-np-btn cc-play-btn" onClick={togglePlay}>
                  {isPlaying
                    ? <Pause size={22} strokeWidth={2} fill="currentColor" />
                    : <Play  size={22} strokeWidth={2} fill="currentColor" />
                  }
                </button>
                <button className="cc-np-btn" onClick={nextTrack}>
                  <SkipForward size={18} strokeWidth={2} fill="currentColor" />
                </button>
              </div>
            </div>

            {/* Bluetooth tile */}
            <div
              className={`cc-tile cc-bt-tile ${bluetoothOn ? 'active' : ''}`}
              onClick={() => setBluetoothOn(!bluetoothOn)}
            >
              <div className="cc-conn-top">
                <div className="cc-conn-icon-wrap">
                  <Bluetooth size={17} strokeWidth={2.4} />
                </div>
                <div className="cc-conn-label">
                  <span className="cc-conn-name">Bluetooth</span>
                  <span className="cc-conn-status">{bluetoothOn ? 'On' : 'Off'}</span>
                </div>
              </div>
            </div>

            {/* AirDrop tile */}
            <div
              className={`cc-tile cc-ad-tile ${airdropOn ? 'active' : ''}`}
              onClick={() => setAirdropOn(!airdropOn)}
            >
              <div className="cc-conn-top">
                <div className="cc-conn-icon-wrap">
                  <Radio size={17} strokeWidth={2.4} />
                </div>
                <div className="cc-conn-label">
                  <span className="cc-conn-name">AirDrop</span>
                  <span className="cc-conn-status">{airdropOn ? 'Everyone' : 'Off'}</span>
                </div>
              </div>
            </div>

          </div>
          {/* ══ ROW 2 — Focus pill + mini squares ══ */}
          <div className="cc-mid-row">
            <div
              className={`cc-tile cc-focus-tile ${focusOn ? 'active' : ''}`}
              onClick={() => setFocusOn(!focusOn)}
            >
              <div className="cc-focus-icon">
                {focusOn
                  ? <Moon size={15} strokeWidth={2} fill="currentColor" />
                  : <BellOff size={15} strokeWidth={2} />
                }
              </div>
              <span className="cc-focus-name">
                {focusOn ? 'Focus' : 'Do Not Disturb'}
              </span>
            </div>

            <button
              className={`cc-mini-sq ${mirroringOn ? 'active' : ''}`}
              onClick={() => setMirroringOn(!mirroringOn)}
              title="Screen Mirroring"
            >
              <Airplay size={20} strokeWidth={1.8} />
            </button>

            <button
              className={`cc-mini-sq ${stageOn ? 'active' : ''}`}
              onClick={() => setStageOn(!stageOn)}
              title="Stage Manager"
            >
              <Layers size={20} strokeWidth={1.8} />
            </button>
          </div>

          {/* ══ ROW 3 — Display slider ══ */}
          <div className="cc-slider-block">
            <div className="cc-slider-label">Display</div>
            <div className={`cc-slider-wrap ${brightFilled ? 'filled' : ''}`}>
              <div className="cc-slider-icon-left">
                <Monitor size={15} strokeWidth={2.2} />
              </div>
              <div className="cc-slider-fill" style={{ width: `${Math.max(10, brightness)}%` }} />
              <input
                type="range"
                className="cc-slider-input"
                min="5" max="100"
                value={brightness}
                onChange={e => setBrightness(Number(e.target.value))}
              />
              <div className="cc-slider-icon-right">
                <Sun size={15} strokeWidth={2} />
              </div>
            </div>
          </div>

          {/* ══ ROW 4 — Sound slider ══ */}
          <div className="cc-slider-block">
            <div className="cc-slider-label">Sound</div>
            <div className={`cc-slider-wrap ${volFilled ? 'filled' : ''}`}>
              <div className="cc-slider-icon-left">
                <Volume1 size={15} strokeWidth={2.2} />
              </div>
              <div className="cc-slider-fill" style={{ width: `${Math.max(10, volume)}%` }} />
              <input
                type="range"
                className="cc-slider-input"
                min="0" max="100"
                value={volume}
                onChange={e => handleVolumeChange(Number(e.target.value))}
              />
              <div className="cc-slider-icon-right">
                <Volume2 size={15} strokeWidth={2} />
              </div>
            </div>
          </div>

        </motion.div>
      )}
    </AnimatePresence>
  );
}
