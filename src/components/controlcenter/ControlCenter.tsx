'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWindowManager } from '@/contexts/WindowManager';
import { useSpotify } from '@/contexts/SpotifyContext';
import './ControlCenter.css';

export default function ControlCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const { theme, toggleTheme } = useWindowManager();
  const { currentTrack, isPlaying, togglePlay, nextTrack, prevTrack, volume: spotifyVolume, setVolumeLevel } = useSpotify();
  
  const [brightness, setBrightness] = useState(100);
  const [volume, setVolume] = useState(65);
  const [wifiOn, setWifiOn] = useState(true);
  const [bluetoothOn, setBluetoothOn] = useState(true);
  const [airdropOn, setAirdropOn] = useState(false);
  const [focusOn, setFocusOn] = useState(false);
  const [stageManagerOn, setStageManagerOn] = useState(false);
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

  // Synchronize internal slider volume state with real Spotify audio engine volume
  useEffect(() => {
    setVolume(Math.round(spotifyVolume * 100));
  }, [spotifyVolume]);

  const handleVolumeChange = (newVal: number) => {
    setVolume(newVal);
    setVolumeLevel(newVal / 100);
  };

  // Determine if slider icons need to be inverted (if slider is > ~25%)
  const brightInvert = brightness > 15;
  const volInvert = volume > 15;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={panelRef}
          className="cc"
          initial={{ opacity: 0, scale: 0.97, y: -10, filter: 'blur(10px)' }}
          animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 0.97, y: -5, filter: 'blur(10px)' }}
          transition={{ type: 'spring', stiffness: 500, damping: 40, mass: 0.15 }}
        >
          {/* Top Grid: Connectivity & Now Playing */}
          <div className="cc-grid">
            {/* Left: Connectivity */}
            <div className="cc-module cc-connectivity">
              <button className="cc-conn-item" onClick={() => setWifiOn(!wifiOn)}>
                <div className={`cc-conn-icon ${wifiOn ? 'active' : ''}`}><WifiSVG /></div>
                <div className="cc-conn-text">
                  <span className="cc-conn-title">Wi-Fi</span>
                  <span className="cc-conn-sub">{wifiOn ? 'Home' : 'Off'}</span>
                </div>
              </button>
              <button className="cc-conn-item" onClick={() => setBluetoothOn(!bluetoothOn)}>
                <div className={`cc-conn-icon ${bluetoothOn ? 'active' : ''}`}><BluetoothSVG /></div>
                <div className="cc-conn-text">
                  <span className="cc-conn-title">Bluetooth</span>
                  <span className="cc-conn-sub">{bluetoothOn ? 'On' : 'Off'}</span>
                </div>
              </button>
              <button className="cc-conn-item" onClick={() => setAirdropOn(!airdropOn)}>
                <div className={`cc-conn-icon ${airdropOn ? 'active' : ''}`}><AirdropSVG /></div>
                <div className="cc-conn-text">
                  <span className="cc-conn-title">AirDrop</span>
                  <span className="cc-conn-sub">{airdropOn ? 'Everyone' : 'Contacts'}</span>
                </div>
              </button>
            </div>

            {/* Right: Now Playing */}
            <div className="cc-module cc-now-playing">
              <div className="cc-np-header">
                {currentTrack.coverUrl ? (
                  <img 
                    src={currentTrack.coverUrl} 
                    alt={currentTrack.title}
                    className={`cc-np-art-img ${isPlaying ? 'spinning' : ''}`}
                  />
                ) : (
                  <div className="cc-np-art">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" opacity="0.4">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-7.5c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                    </svg>
                  </div>
                )}
                
                {/* Meta details */}
                <div className="cc-np-meta">
                  <div className="cc-np-title">{currentTrack.title}</div>
                  <div className="cc-np-artist">{currentTrack.artist}</div>
                </div>

                <div className="cc-np-waveform">
                  <SpeakerWaveSVG />
                </div>
              </div>
              <div className="cc-np-controls">
                <button className="cc-np-btn" onClick={prevTrack}><PrevSVG /></button>
                <button className="cc-np-btn cc-play-pause" onClick={togglePlay}>
                  {isPlaying ? <PauseSVG /> : <PlaySVG />}
                </button>
                <button className="cc-np-btn" onClick={nextTrack}><NextSVG /></button>
              </div>
            </div>
          </div>

          {/* Mini Squares: Screen Mirroring & Stage Manager */}
          <div className="cc-mini-row">
            <button className="cc-mini-sq" >
              <ScreenMirroringSVG />
            </button>
            <button className={`cc-mini-sq ${stageManagerOn ? 'active' : ''}`} style={{ background: stageManagerOn ? 'var(--accent)' : ''}} onClick={() => setStageManagerOn(!stageManagerOn)}>
              <StageManagerSVG />
            </button>
          </div>

          {/* Focus & Dark Mode Pills */}
          <div className="cc-pills-row">
            <button className={`cc-pill ${focusOn ? 'active' : ''}`} onClick={() => setFocusOn(!focusOn)}>
              <div className="cc-pill-icon"><FocusSVG /></div>
              <span style={{ fontSize: 13, fontWeight: 600 }}>Do Not Disturb</span>
            </button>
            <button className={`cc-pill ${theme === 'dark' ? 'active' : ''}`} onClick={toggleTheme}>
              <div className="cc-pill-icon">{theme === 'dark' ? <MoonSVG /> : <SunSVG />}</div>
              <span style={{ fontSize: 13, fontWeight: 600 }}>Dark Mode</span>
            </button>
          </div>

          {/* Sliders Area */}
          <div className="cc-sliders">
            {/* Display */}
            <div className={`cc-slider-wrap ${brightInvert ? 'filled' : ''}`}>
              <div className="cc-slider-icon"><DisplaySVG /></div>
              <div className="cc-slider-fill" style={{ width: `${Math.max(8, brightness)}%` }} />
              <input type="range" className="cc-slider-input" min="5" max="100" value={brightness} onChange={e => setBrightness(Number(e.target.value))} />
            </div>

            {/* Sound */}
            <div className={`cc-slider-wrap ${volInvert ? 'filled' : ''}`}>
              <div className="cc-slider-icon"><SoundSVG /></div>
              <div className="cc-slider-fill" style={{ width: `${Math.max(8, volume)}%` }} />
              <input type="range" className="cc-slider-input" min="0" max="100" value={volume} onChange={e => handleVolumeChange(Number(e.target.value))} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { 
  Wifi, Bluetooth, Radio, Monitor, Volume2, 
  Sun, Moon, Target, Layers, Airplay, Speaker,
  SkipBack, Play, Pause, SkipForward
} from 'lucide-react';

/* ===== Exact Lucide Premium SVGs ===== */
function WifiSVG() { return <Wifi size={20} strokeWidth={2} />; }
function BluetoothSVG() { return <Bluetooth size={20} strokeWidth={2} />; }
function AirdropSVG() { return <Radio size={20} strokeWidth={2} />; }
function DisplaySVG() { return <Monitor size={20} strokeWidth={2} />; }
function SoundSVG() { return <Volume2 size={20} strokeWidth={2} />; }
function SunSVG() { return <Sun size={20} strokeWidth={2} />; }
function MoonSVG() { return <Moon size={20} strokeWidth={2} fill="currentColor" />; }
function FocusSVG() { return <Target size={20} strokeWidth={2} />; }
function StageManagerSVG() { return <Layers size={20} strokeWidth={1.5} />; }
function ScreenMirroringSVG() { return <Airplay size={20} strokeWidth={1.5} />; }
function SpeakerWaveSVG() { return <Speaker size={18} strokeWidth={2} />; }
function PrevSVG() { return <SkipBack size={18} strokeWidth={2} fill="currentColor" />; }
function PlaySVG() { return <Play size={22} strokeWidth={2} fill="currentColor" />; }
function PauseSVG() { return <Pause size={22} strokeWidth={2} fill="currentColor" />; }
function NextSVG() { return <SkipForward size={18} strokeWidth={2} fill="currentColor" />; }
