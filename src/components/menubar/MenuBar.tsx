'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wifi, Battery, BatteryCharging, Search, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { useWindowManager } from '@/contexts/WindowManager';
import { useSpotify } from '@/contexts/SpotifyContext';
import { useBattery } from '@/hooks/useBattery';
import { useSound, playSystemSound } from '@/hooks/useSound';
import {
  FinderIcon, SafariIcon, MailIcon, TerminalIcon, PhotosIcon, SettingsIcon, MessagesIcon, NotesIcon,
} from '@/components/dock/Dock';
import { Play, Pause, SkipForward, SkipBack } from 'lucide-react';
import WeatherWidget from './WeatherWidget';
import './MenuBar.css';

// Map app IDs to their SVG icon components for the Dynamic Island
const APP_ICON_MAP: Record<string, React.FC> = {
  finder: FinderIcon,
  safari: SafariIcon,
  mail: MailIcon,
  terminal: TerminalIcon,
  photos: PhotosIcon,
  settings: SettingsIcon,
  messages: MessagesIcon,
  notes: NotesIcon,
};

interface MenuItem {
  label: string;
  items?: { label: string; shortcut?: string; disabled?: boolean; divider?: boolean; action?: () => void }[];
}

export default function MenuBar() {
  const { activeWindowId, windows, theme, closeWindow, minimizeWindow, maximizeWindow, openWindow } = useWindowManager();
  const { play, isMuted, toggleMute } = useSound();
  const [clock, setClock] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [showControlCenter, setShowControlCenter] = useState(false);
  const menuBarRef = useRef<HTMLDivElement>(null);
  const battery = useBattery();
  const { currentTrack, isPlaying, togglePlay, nextTrack, prevTrack, currentTime, duration, seek } = useSpotify();
  const [isMobile, setIsMobile] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(1000);

  useEffect(() => {
    const check = () => {
      setIsMobile(window.innerWidth <= 768);
      setViewportWidth(window.innerWidth);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Dynamic Island State
  const [diExpanded, setDiExpanded] = useState(false);
  const [diMessage, setDiMessage] = useState<string | null>(null);
  
  // Flash Dynamic Island when battery charging state changes
  const prevCharging = useRef(battery.charging);
  useEffect(() => {
    if (battery.supported && battery.charging !== prevCharging.current) {
      prevCharging.current = battery.charging;
      playSystemSound('jiji-beep');
      setDiMessage(battery.charging ? '🔋 Power Connected ⚡' : '🔋 On Battery');
      setDiExpanded(true);
      const t = setTimeout(() => {
        setDiExpanded(false);
        setTimeout(() => setDiMessage(null), 400); // clear after collapse
      }, 3500); // stay expanded slightly longer
      return () => clearTimeout(t);
    }
  }, [battery.charging, battery.supported]);

  // Flash Dynamic Island when an app opens
  const prevActiveWindow = useRef(activeWindowId);
  useEffect(() => {
    let t1: NodeJS.Timeout;
    let t2: NodeJS.Timeout;

    if (activeWindowId && activeWindowId !== prevActiveWindow.current) {
      prevActiveWindow.current = activeWindowId;
      const w = windows.find(w => w.id === activeWindowId);
      if (w) {
        setDiMessage(w.title);
        setDiExpanded(true);
        t1 = setTimeout(() => {
          setDiExpanded(false);
          t2 = setTimeout(() => setDiMessage(null), 400);
        }, 2000);
      }
    } else if (!activeWindowId) {
      prevActiveWindow.current = null;
      setDiExpanded(false);
      setDiMessage(null);
    }
    
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [activeWindowId, windows]);

  // Flash Dynamic Island on custom events (e.g. Wi-Fi status or Volume level)
  useEffect(() => {
    let t1: NodeJS.Timeout;
    let t2: NodeJS.Timeout;
    
    const handleFlash = (e: Event) => {
      const msg = (e as CustomEvent).detail;
      if (msg) {
        setDiMessage(msg);
        setDiExpanded(true);
        t1 = setTimeout(() => {
          setDiExpanded(false);
          t2 = setTimeout(() => setDiMessage(null), 400);
        }, 2200);
      }
    };
    window.addEventListener('flash-dynamic-island', handleFlash);
    return () => {
      window.removeEventListener('flash-dynamic-island', handleFlash);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  // Handle Dynamic Island via Music state
  useEffect(() => {
    if (isPlaying && !diExpanded) {
      // Small pulse or brief expansion when song starts if needed
    }
  }, [currentTrack, isPlaying]);

  const formatMinSec = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // Live clock
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        })
      );
      setDateStr(
        now.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        })
      );
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  // Close menu on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const activeWindow = windows.find(w => w.id === activeWindowId);
  const appName = activeWindow?.title || 'Ryuk OS';

  const menus: MenuItem[] = [
    {
      label: appName,
      items: [
        { label: `About ${appName}`, action: () => openWindow('settings') },
        { label: '', divider: true },
        { label: 'Settings...', shortcut: '⌘,', action: () => openWindow('settings') },
        { label: '', divider: true },
        { label: `Hide ${appName}`, shortcut: '⌘H', action: () => { if (activeWindowId) minimizeWindow(activeWindowId); } },
        { label: 'Hide Others', shortcut: '⌥⌘H', action: () => { windows.forEach(w => { if (w.id !== activeWindowId && w.isOpen) minimizeWindow(w.id); }) } },
        { label: '', divider: true },
        { label: `Quit ${appName}`, shortcut: '⌘Q', action: () => { if (activeWindowId) closeWindow(activeWindowId); } },
      ],
    },
    {
      label: 'File',
      items: [
        { label: 'New Window', shortcut: '⌘N', action: () => { if (activeWindowId) openWindow(activeWindowId); else openWindow('finder'); } },
        { label: 'New Tab', shortcut: '⌘T', action: () => window.dispatchEvent(new CustomEvent('new-tab')) },
        { label: '', divider: true },
        { label: 'Close Window', shortcut: '⌘W', action: () => { if (activeWindowId) closeWindow(activeWindowId); } },
      ],
    },
    {
      label: 'Edit',
      items: [
        { label: 'Undo', shortcut: '⌘Z', action: () => document.execCommand('undo') },
        { label: 'Redo', shortcut: '⇧⌘Z', action: () => document.execCommand('redo') },
        { label: '', divider: true },
        { label: 'Cut', shortcut: '⌘X', action: () => document.execCommand('cut') },
        { label: 'Copy', shortcut: '⌘C', action: () => document.execCommand('copy') },
        { label: 'Paste', shortcut: '⌘V', action: () => { navigator.clipboard?.readText().then(t => document.execCommand('insertText', false, t)).catch(() => document.execCommand('paste')); } },
        { label: 'Select All', shortcut: '⌘A', action: () => document.execCommand('selectAll') },
      ],
    },
    {
      label: 'View',
      items: [
        { label: 'as Icons', shortcut: '⌘1', action: () => window.dispatchEvent(new CustomEvent('change-view', { detail: 'grid' })) },
        { label: 'as List', shortcut: '⌘2', action: () => window.dispatchEvent(new CustomEvent('change-view', { detail: 'list' })) },
        { label: 'as Columns', shortcut: '⌘3', action: () => window.dispatchEvent(new CustomEvent('change-view', { detail: 'columns' })) },
        { label: '', divider: true },
        { label: 'Show Sidebar', shortcut: '⌥⌘S', action: () => window.dispatchEvent(new CustomEvent('toggle-sidebar')) },
      ],
    },
    {
      label: 'Go',
      items: [
        { label: 'Back', shortcut: '⌘[', action: () => window.history.back() },
        { label: 'Forward', shortcut: '⌘]', action: () => window.history.forward() },
        { label: '', divider: true },
        { label: 'Home', action: () => openWindow('finder') },
        { label: 'Documents', action: () => openWindow('finder') },
        { label: 'Desktop', action: () => windows.forEach(w => minimizeWindow(w.id)) },
      ],
    },
    {
      label: 'Window',
      items: [
        { label: 'Minimize', shortcut: '⌘M', action: () => { if (activeWindowId) minimizeWindow(activeWindowId); } },
        { label: 'Zoom', action: () => { if (activeWindowId) maximizeWindow(activeWindowId); } },
        { label: '', divider: true },
        { label: 'Bring All to Front', action: () => { windows.forEach(w => { if (w.isOpen) openWindow(w.id); }) } },
      ],
    },
    {
      label: 'Help',
      items: [
        { label: 'Portfolio Help', action: () => window.open('https://ryuklabs.space', '_blank') },
      ],
    },
  ];

  const handleMenuClick = useCallback((label: string) => {
    setOpenMenu(prev => (prev === label ? null : label));
  }, []);

  const handleMenuHover = useCallback((label: string) => {
    if (openMenu !== null) {
      setOpenMenu(label);
    }
  }, [openMenu]);

  // Format battery text
  const batteryPct = Math.round(battery.level * 100);

  // Dynamic Island responsive sizing
  const [activeDiTab, setActiveDiTab] = useState<'calendar' | 'music' | 'system'>('calendar');
  const diCompactWidth = isMobile ? Math.min(120, viewportWidth * 0.32) : 156;
  const diExpandedWidth = isMobile ? Math.min(340, viewportWidth - 24) : 400;
  const diCompactHeight = isMobile ? 26 : 32;
  const isSpotifyOpen = windows.some(w => w.id === 'spotify' && w.isOpen);
  const showMusicDi = isPlaying || isSpotifyOpen;
  const diExpandedHeight = isMobile ? 220 : 205;

  // Get the SVG app icon for the Dynamic Island
  const ActiveAppIcon = activeWindowId ? APP_ICON_MAP[activeWindowId] : null;

  return (
    <>
      <div className="menubar" ref={menuBarRef}>
        {/* Left Side — Apple + Menus */}
        <div className="menubar-left">
          {/* Apple logo */}
          <div className="menubar-menu-wrapper">
            <button
              className={`menubar-item menubar-apple ${openMenu === 'apple' ? 'active' : ''}`}
              onClick={() => handleMenuClick('apple')}
              onMouseEnter={() => handleMenuHover('apple')}
            >
              <AppleLogo />
            </button>
            <AnimatePresence>
              {openMenu === 'apple' && (
                <motion.div
                  className="menubar-dropdown"
                  style={{ left: 0 }}
                  initial={{ opacity: 0, y: -4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.97 }}
                  transition={{ duration: 0.15, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                  <button
                    className="menubar-dropdown-item"
                    onClick={() => {
                      openWindow('settings');
                      setOpenMenu(null);
                    }}
                  >
                    About Ryuk OS
                  </button>
                  <button
                    className="menubar-dropdown-item"
                    onClick={() => {
                      openWindow('settings');
                      setOpenMenu(null);
                    }}
                  >
                    System Settings...
                  </button>
                  <div className="menubar-divider" />
                  <button
                    className="menubar-dropdown-item"
                    onClick={() => {
                      window.dispatchEvent(new Event('system-restart'));
                      setOpenMenu(null);
                    }}
                  >
                    Restart...
                  </button>
                  <button
                    className="menubar-dropdown-item"
                    onClick={() => {
                      window.dispatchEvent(new Event('system-shutdown'));
                      setOpenMenu(null);
                    }}
                  >
                    Shut Down...
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* App menus — hidden on mobile */}
          {!isMobile && (activeWindowId ? menus : menus.slice(0, 1)).map((menu, idx) => (
            <div key={menu.label} className="menubar-menu-wrapper">
              <button
                className={`menubar-item ${idx === 0 ? 'menubar-app-name' : ''} ${openMenu === menu.label ? 'active' : ''}`}
                onClick={() => handleMenuClick(menu.label)}
                onMouseEnter={() => handleMenuHover(menu.label)}
              >
                {menu.label}
              </button>
              <AnimatePresence>
                {openMenu === menu.label && menu.items && (
                  <motion.div
                    className="menubar-dropdown"
                    initial={{ opacity: 0, y: -4, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.97 }}
                    transition={{ duration: 0.15, ease: [0.25, 0.46, 0.45, 0.94] }}
                  >
                    {menu.items.map((item, i) =>
                      item.divider ? (
                        <div key={i} className="menubar-divider" />
                      ) : (
                        <button
                          key={i}
                          className={`menubar-dropdown-item ${item.disabled ? 'disabled' : ''}`}
                          onClick={() => {
                            item.action?.();
                            setOpenMenu(null);
                          }}
                          disabled={item.disabled}
                        >
                          <span>{item.label}</span>
                          {item.shortcut && <span className="shortcut">{item.shortcut}</span>}
                        </button>
                      )
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}

          {/* Mobile: show app name only */}
          {isMobile && (
            <span className="menubar-item menubar-app-name">{appName}</span>
          )}
        </div>

        {/* Right Side — System Tray */}
        <div className="menubar-right">
          {!isMobile && (
            <button className="menubar-tray-icon" title={`Battery: ${batteryPct}%`} style={{ width: 'auto', padding: '0 6px', gap: '4px' }}>
              <span style={{ fontSize: 11, fontWeight: 600 }}>{batteryPct}%</span>
              <BatteryIcon level={battery.level} charging={battery.charging} />
            </button>
          )}
          {!isMobile && (
            <button 
              className="menubar-tray-icon" 
              title="Wi-Fi"
              onClick={() => {
                play('click');
                window.dispatchEvent(new CustomEvent('flash-dynamic-island', { detail: 'Wi-Fi: Connected to Ryuk_5G 🌐' }));
                setShowControlCenter(!showControlCenter);
                window.dispatchEvent(new CustomEvent('toggle-control-center'));
              }}
            >
              <WifiIcon />
            </button>
          )}
          {!isMobile && (
            <button 
              className="menubar-tray-icon" 
              title="Search"
              onClick={() => {
                play('click');
                window.dispatchEvent(new Event('toggle-spotlight'));
              }}
            >
              <SearchIcon />
            </button>
          )}
          {!isMobile && (
            <button 
              className="menubar-tray-icon" 
              title={isMuted ? "Unmute Sound" : "Mute Sound"}
              onClick={() => {
                toggleMute();
                window.dispatchEvent(new CustomEvent('flash-dynamic-island', { 
                  detail: isMuted ? 'Volume: 100% 🔊' : 'Volume: Muted 🔇' 
                }));
                if (isMuted) {
                  setTimeout(() => play('click'), 50);
                }
              }}
            >
              {isMuted ? <VolumeX size={15} strokeWidth={2} /> : <Volume2 size={15} strokeWidth={2} />}
            </button>
          )}
          {!isMobile && <WeatherWidget />}
          <button
            className={`menubar-tray-icon cc-toggle ${showControlCenter ? 'active' : ''}`}
            title="Control Center"
            onClick={() => {
              setShowControlCenter(!showControlCenter);
              window.dispatchEvent(new CustomEvent('toggle-control-center'));
            }}
          >
            <ControlCenterIcon />
          </button>
          <span 
            className="menubar-clock"
            onClick={() => {
              window.dispatchEvent(new Event('toggle-notification-center'));
            }}
            style={{ cursor: 'pointer' }}
          >
            {!isMobile && <span className="menubar-date">{dateStr}</span>}
            <span>{clock}</span>
          </span>
        </div>
      </div>

      {/* Dynamic Island */}
      <div className="dynamic-island-wrapper">
        <motion.div 
          className={`dynamic-island ${diExpanded ? 'expanded' : ''}`}
          onMouseEnter={() => !isMobile && setDiExpanded(true)}
          onMouseLeave={() => !isMobile && setDiExpanded(false)}
          onClick={() => isMobile && setDiExpanded(prev => !prev)}
          initial={false}
          animate={{
            width: diExpanded ? diExpandedWidth : diCompactWidth,
            height: diExpanded ? diExpandedHeight : diCompactHeight,
            borderRadius: diExpanded ? '0px 0px 22px 22px' : '0px 0px 18px 18px',
          }}
          transition={{ 
            type: 'spring', 
            stiffness: 350, 
            damping: 30, 
            mass: 0.8,
          }}
        >
          <motion.div className="dynamic-island-content">
            <AnimatePresence mode="popLayout" initial={false}>
              {!diExpanded ? (
                <motion.div 
                  key="sensor-compact"
                  className="di-sensor-cluster"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2, ease: 'easeInOut' }}
                >
                  <div className="di-faceid" />
                  <div className="di-camera" />
                  {activeWindowId && <div className="di-privacy-dot" />}
                  {isPlaying && (
                    <div className="di-wave-compact">
                      <div className="di-wave-bar" />
                      <div className="di-wave-bar" />
                      <div className="di-wave-bar" />
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div 
                  key="info-expanded"
                  className="di-info-expanded"
                  initial={{ opacity: 0, y: 6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.95 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                >
                  {/* Top NotchNook Tab Switcher Bar */}
                  <div className="di-pro-navbar">
                    <button 
                      className={`di-pro-tab ${activeDiTab === 'calendar' ? 'active' : ''}`}
                      onClick={(e) => { e.stopPropagation(); setActiveDiTab('calendar'); playSystemSound('click'); }}
                    >
                      📅 Calendar
                    </button>
                    <button 
                      className={`di-pro-tab ${activeDiTab === 'music' ? 'active' : ''}`}
                      onClick={(e) => { e.stopPropagation(); setActiveDiTab('music'); playSystemSound('click'); }}
                    >
                      🎵 Music {isPlaying && <span className="di-pulse-dot" />}
                    </button>
                    <button 
                      className={`di-pro-tab ${activeDiTab === 'system' ? 'active' : ''}`}
                      onClick={(e) => { e.stopPropagation(); setActiveDiTab('system'); playSystemSound('click'); }}
                    >
                      ⚡ System
                    </button>
                  </div>

                  {/* Tab Contents */}
                  {activeDiTab === 'calendar' && (
                    <div className="di-calendar-pro-view">
                      {/* Left: Large Date & Event Status */}
                      <div className="di-cal-left">
                        <div className="di-cal-day-name">
                          {new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase()}
                        </div>
                        <div className="di-cal-big-num">
                          {new Date().getDate()}
                        </div>
                        <div className="di-cal-events-text">
                          No events
                        </div>
                        <div className="di-cal-events-sub">
                          This day is clear
                        </div>
                      </div>

                      {/* Right: Full Monthly Grid */}
                      <div className="di-cal-right">
                        <div className="di-cal-month-header">
                          {new Date().toLocaleDateString('en-US', { month: 'long' }).toUpperCase()}
                        </div>
                        <div className="di-cal-week-labels">
                          <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
                        </div>
                        <div className="di-cal-grid">
                          {(() => {
                            const now = new Date();
                            const year = now.getFullYear();
                            const month = now.getMonth();
                            const today = now.getDate();
                            const firstDay = new Date(year, month, 1).getDay();
                            const startingCol = firstDay === 0 ? 6 : firstDay - 1;
                            const totalDays = new Date(year, month + 1, 0).getDate();
                            
                            const cells = [];
                            for (let i = 0; i < startingCol; i++) {
                              cells.push(<span key={`empty-${i}`} className="di-cal-cell empty" />);
                            }
                            for (let d = 1; d <= totalDays; d++) {
                              const isToday = d === today;
                              cells.push(
                                <span key={`day-${d}`} className={`di-cal-cell ${isToday ? 'is-today' : ''}`}>
                                  {d}
                                </span>
                              );
                            }
                            return cells;
                          })()}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeDiTab === 'music' && (
                    <div className="di-music-expanded">
                      <div className="di-music-top">
                        <img src={currentTrack.coverUrl} className="di-music-cover" alt="" />
                        <div className="di-music-info">
                          <span className="di-music-title">{currentTrack.title}</span>
                          <span className="di-music-artist">{currentTrack.artist}</span>
                        </div>
                        {isPlaying && (
                          <div className="di-wave">
                            <div className="di-wave-bar" />
                            <div className="di-wave-bar" />
                            <div className="di-wave-bar" />
                            <div className="di-wave-bar" />
                            <div className="di-wave-bar" />
                          </div>
                        )}
                      </div>
                      
                      <div className="di-music-controls">
                        <span className="di-time-small">{formatMinSec(currentTime)}</span>
                        <div className="di-progress-container">
                          <input 
                            type="range"
                            className="di-progress-slider"
                            min="0"
                            max="1"
                            step="0.001"
                            value={isNaN(currentTime / duration) ? 0 : currentTime / duration}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value);
                              seek(val);
                            }}
                            style={{ '--p': `${(isNaN(currentTime / duration) ? 0 : currentTime / duration) * 100}%` } as React.CSSProperties}
                          />
                        </div>
                        <span className="di-time-small">-{formatMinSec(duration - currentTime)}</span>
                        <div className="di-ctrl-btns">
                          <button className="di-ctrl-btn" onClick={(e) => { e.stopPropagation(); prevTrack(); }}>
                            <SkipBack size={18} fill="white" />
                          </button>
                          <button className="di-ctrl-btn" onClick={(e) => { e.stopPropagation(); togglePlay(); }}>
                            {isPlaying ? <Pause size={18} fill="white" /> : <Play size={18} fill="white" />}
                          </button>
                          <button className="di-ctrl-btn" onClick={(e) => { e.stopPropagation(); nextTrack(); }}>
                            <SkipForward size={18} fill="white" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeDiTab === 'system' && (
                    <div className="di-system-pro-view">
                      <div className="di-system-row">
                        <div className="di-app-icon">
                          {ActiveAppIcon ? <ActiveAppIcon /> : (
                            <svg viewBox="0 0 120 120" width="24" height="24">
                              <rect width="120" height="120" rx="27" fill="rgba(255,255,255,0.15)" />
                            </svg>
                          )}
                        </div>
                        <div className="di-app-info">
                          <span className="di-sys-title">
                            {activeWindowId ? windows.find(w => w.id === activeWindowId)?.title : 'Ryuk OS'}
                          </span>
                          <span className="di-sys-sub">
                            {battery.charging ? `Charging • ${batteryPct}%` : `Battery • ${batteryPct}%`}
                          </span>
                        </div>
                      </div>

                      <div className="di-system-stats-grid">
                        <div className="di-stat-box">
                          <span className="di-stat-label">CPU</span>
                          <span className="di-stat-val">Apple M3 Max</span>
                        </div>
                        <div className="di-stat-box">
                          <span className="di-stat-label">RAM</span>
                          <span className="di-stat-val">36 GB Unified</span>
                        </div>
                        <div className="di-stat-box">
                          <span className="di-stat-label">Status</span>
                          <span className="di-stat-val green">Optimal ⚡</span>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </div>
    </>
  );
}

/* ----- SVG Icons ----- */
function AppleLogo() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/icons/ryuk-apple.png" alt="Apple" width={16} height={16} style={{ display: 'block', objectFit: 'contain' }} draggable={false} />
  );
}

function WifiIcon() {
  return <Wifi size={16} strokeWidth={2} />;
}

function BatteryIcon({ level, charging }: { level: number; charging: boolean }) {
  if (charging) return <BatteryCharging size={20} strokeWidth={1.5} color="#34C759" />;
  return <Battery size={20} strokeWidth={1.5} />;
}

function SearchIcon() {
  return <Search size={15} strokeWidth={2} />;
}

function ControlCenterIcon() {
  return <SlidersHorizontal size={15} strokeWidth={2} />;
}
