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

  const [brightness, setBrightness]   = useState(70);
  const [volume, setVolume]           = useState(65);
  const [wifiOn, setWifiOn]           = useState(true);
  const [bluetoothOn, setBluetoothOn] = useState(true);
  const [airdropOn, setAirdropOn]     = useState(true);
  const [focusOn, setFocusOn]         = useState(false);
  const [mirroringOn, setMirroringOn] = useState(false);
  const [stageOn, setStageOn]         = useState(false);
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
          initial={{ opacity: 0, scale: 0.91, y: -10, filter: 'blur(16px)' }}
          animate={{ opacity: 1, scale: 1,    y: 0,   filter: 'blur(0px)'  }}
          exit={{    opacity: 0, scale: 0.91, y: -8,  filter: 'blur(16px)' }}
          transition={{ type: 'spring', stiffness: 550, damping: 36, mass: 0.1 }}
        >

          {/* ══ ROW 1: Wi-Fi (left) | Now Playing (right) ══ */}
          <div className="cc-row1">

            {/* Wi-Fi tile */}
            <div
              className={`cc-tile cc-wifi-tile ${wifiOn ? 'cc-active' : ''}`}
              onClick={() => setWifiOn(!wifiOn)}
            >
              <div className="cc-tile-icon-circle">
                <Wifi size={18} strokeWidth={2.3} />
              </div>
              <div className="cc-tile-label">
                <span className="cc-tile-name">Wi-Fi</span>
                <span className="cc-tile-sub">{wifiOn ? 'Ryuk_5G' : 'Off'}</span>
              </div>
            </div>

            {/* Now Playing tile */}
            <div className="cc-tile cc-np-tile">
              {/* Album art */}
              <div className="cc-np-art-box">
                {currentTrack.coverUrl ? (
                  <img
                    src={currentTrack.coverUrl}
                    alt={currentTrack.title}
                    className={`cc-np-art-img ${isPlaying ? 'spinning' : ''}`}
                  />
                ) : (
                  <Music2 size={28} strokeWidth={1.3} opacity={0.2} />
                )}
              </div>
              {/* Song info */}
              <div className="cc-np-info">
                <div className="cc-np-song">{currentTrack.title || 'Not Playing'}</div>
                <div className="cc-np-artist">{currentTrack.artist || ''}</div>
              </div>
              {/* Controls */}
              <div className="cc-np-btns">
                <button className="cc-np-btn" onClick={prevTrack}>
                  <SkipBack  size={17} strokeWidth={2} fill="currentColor" />
                </button>
                <button className="cc-np-btn play" onClick={togglePlay}>
                  {isPlaying
                    ? <Pause size={20} strokeWidth={2} fill="currentColor" />
                    : <Play  size={20} strokeWidth={2} fill="currentColor" />
                  }
                </button>
                <button className="cc-np-btn" onClick={nextTrack}>
                  <SkipForward size={17} strokeWidth={2} fill="currentColor" />
                </button>
              </div>
            </div>
          </div>

          {/* ══ ROW 2: Bluetooth (left) | AirDrop (right) ══ */}
          <div className="cc-row2">

            {/* Bluetooth tile */}
            <div
              className={`cc-tile cc-bt-tile ${bluetoothOn ? 'cc-active' : ''}`}
              onClick={() => setBluetoothOn(!bluetoothOn)}
            >
              <div className="cc-tile-icon-circle">
                <Bluetooth size={17} strokeWidth={2.3} />
              </div>
              <div className="cc-tile-label">
                <span className="cc-tile-name">Bluetooth</span>
                <span className="cc-tile-sub">{bluetoothOn ? 'On' : 'Off'}</span>
              </div>
            </div>

            {/* AirDrop tile */}
            <div
              className={`cc-tile cc-ad-tile ${airdropOn ? 'cc-active' : ''}`}
              onClick={() => setAirdropOn(!airdropOn)}
            >
              <div className="cc-tile-icon-circle">
                <Radio size={17} strokeWidth={2.3} />
              </div>
              <div className="cc-tile-label">
                <span className="cc-tile-name">AirDrop</span>
                <span className="cc-tile-sub">{airdropOn ? 'Everyone' : 'Off'}</span>
              </div>
            </div>
          </div>

          {/* ══ ROW 3: Focus pill + Screen Mirror + Stage ══ */}
          <div className="cc-row3">

            {/* Focus pill */}
            <div
              className={`cc-tile cc-focus-tile ${focusOn ? 'cc-active' : ''}`}
              onClick={() => setFocusOn(!focusOn)}
            >
              <div className="cc-tile-icon-circle" style={{ width: 28, height: 28, marginBottom: 0 }}>
                {focusOn
                  ? <Moon    size={14} strokeWidth={2} fill="currentColor" />
                  : <BellOff size={14} strokeWidth={2} />
                }
              </div>
              <span className="cc-tile-name" style={{ fontSize: 12 }}>
                {focusOn ? 'Focus' : 'Do Not Disturb'}
              </span>
            </div>

            {/* Screen Mirroring square */}
            <button
              className={`cc-sq-tile ${mirroringOn ? 'cc-active' : ''}`}
              onClick={() => setMirroringOn(!mirroringOn)}
              title="Screen Mirroring"
            >
              <Airplay size={20} strokeWidth={1.8} />
            </button>

            {/* Stage Manager square */}
            <button
              className={`cc-sq-tile ${stageOn ? 'cc-active' : ''}`}
              onClick={() => setStageOn(!stageOn)}
              title="Stage Manager"
            >
              <Layers size={20} strokeWidth={1.8} />
            </button>
          </div>

          {/* ══ ROW 4: Display slider ══ */}
          <div className="cc-slider-block">
            <div className="cc-slider-label">Display</div>
            <div className={`cc-slider-rail ${brightness > 15 ? 'filled' : ''}`}>
              <div className="cc-slider-icon-l"><Monitor size={14} strokeWidth={2.2} /></div>
              <div className="cc-slider-fill" style={{ width: `${Math.max(10, brightness)}%` }} />
              <input
                type="range" className="cc-slider-input"
                min="5" max="100" value={brightness}
                onChange={e => setBrightness(Number(e.target.value))}
              />
              <div className="cc-slider-icon-r"><Sun size={14} strokeWidth={2} /></div>
            </div>
          </div>

          {/* ══ ROW 5: Sound slider ══ */}
          <div className="cc-slider-block">
            <div className="cc-slider-label">Sound</div>
            <div className={`cc-slider-rail ${volume > 15 ? 'filled' : ''}`}>
              <div className="cc-slider-icon-l"><Volume1 size={14} strokeWidth={2.2} /></div>
              <div className="cc-slider-fill" style={{ width: `${Math.max(10, volume)}%` }} />
              <input
                type="range" className="cc-slider-input"
                min="0" max="100" value={volume}
                onChange={e => handleVolume(Number(e.target.value))}
              />
              <div className="cc-slider-icon-r"><Volume2 size={14} strokeWidth={2} /></div>
            </div>
          </div>

        </motion.div>
      )}
    </AnimatePresence>
  );
}
