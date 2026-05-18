'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWindowManager } from '@/contexts/WindowManager';
import { 
  Users, CreditCard, Clock, Wifi, Settings, Globe, Bluetooth, Eye, HardDrive, Shield, 
  ShieldCheck, Key, Bell, Volume2, Sparkles, Moon, Mic, Monitor, Compass, Image, Zap, 
  Battery, Lock, Fingerprint, ShoppingCart, UserPlus 
} from 'lucide-react';
import { MacIcons } from './MacIcons';
import './SettingsApp.css';

export default function SettingsApp() {
  const { theme, setTheme } = useWindowManager();
  const [activeSection, setActiveSection] = useState(() => {
    try {
      const saved = typeof window !== 'undefined' ? localStorage.getItem('ryuk-settings-target-section') : null;
      if (saved) {
        return saved;
      }
    } catch {}
    return 'general';
  });
  const [accentColor, setAccentColor] = useState('#007aff');
  const [toggles, setToggles] = useState<Record<string, boolean>>({
    'Screen Sharing': true,
    'Content Caching': true,
    'Wi-Fi': true,
    'Bluetooth': true,
    'Show Accessibility status in menu bar': false,
    'Reduce motion': false,
    'Increase contrast': false,
    'Show Control Center in menu bar': true,
    'Show Bluetooth in menu bar': false,
  });

  const handleToggle = (label: string) => {
    setToggles(prev => ({ ...prev, [label]: !prev[label] }));
  };

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', accentColor);
    document.documentElement.style.setProperty('--accent-color', accentColor);
    // Derive hover (slightly darker) and light variants
    document.documentElement.style.setProperty('--accent-hover', accentColor);
    document.documentElement.style.setProperty('--accent-light', accentColor + '25');
    try { localStorage.setItem('ryuk-accent', accentColor); } catch {}
  }, [accentColor]);

  // Load saved accent and clear target settings section on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('ryuk-accent');
      if (saved) setAccentColor(saved);
      
      // Clear target section after read to prevent sticky redirects on next manual opens
      localStorage.removeItem('ryuk-settings-target-section');
    } catch {}
  }, []);

  // Listen to external triggers to switch settings panel (e.g. context menu change wallpaper)
  useEffect(() => {
    const handleOpenSection = (e: Event) => {
      const section = (e as CustomEvent).detail?.section;
      if (section) setActiveSection(section);
    };
    window.addEventListener('open-settings-section', handleOpenSection);
    return () => window.removeEventListener('open-settings-section', handleOpenSection);
  }, []);

  return (
    <div className="settings">
      <div className="settings-sidebar">
        <div className="window-drag-area" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 28 }} />
        <div className="settings-search-bar" style={{ marginTop: 24, marginBottom: 8 }}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="7" cy="7" r="5"/><path d="M14 14l-3.5-3.5"/>
          </svg>
          <input type="text" placeholder="Search" />
        </div>

        <div className="settings-sidebar-scroll">
          {/* Profile Group */}
          <div className="settings-sidebar-group">
            <button className="settings-sidebar-profile" onClick={() => setActiveSection('profile')}>
              <div className="settings-profile-avatar" style={{ overflow: 'hidden', background: 'linear-gradient(135deg, #a855f7, #ec4899)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700 }}>
                R
              </div>
              <div className="settings-profile-info">
                <span className="settings-profile-name">Anonymous</span>
                <span className="settings-profile-subtitle">Ryuk ID</span>
              </div>
            </button>
            <button className={`settings-sidebar-item ${activeSection === 'family' ? 'active' : ''}`} onClick={() => setActiveSection('family')}>
              <span className="settings-sidebar-icon" style={{background: '#f2f2f7', color: '#1c1c1e', border: '1px solid #d1d1d6'}}><MacIcons.Family /></span>
              <span>Family</span>
            </button>
          </div>

          <div className="settings-sidebar-divider" />

          {/* Network Group */}
          <div className="settings-sidebar-group">
            <button className={`settings-sidebar-item ${activeSection === 'wifi' ? 'active' : ''}`} onClick={() => setActiveSection('wifi')}><span className="settings-sidebar-icon" style={{background: '#0a84ff'}}><MacIcons.Wifi /></span><span>Wi-Fi</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'bluetooth' ? 'active' : ''}`} onClick={() => setActiveSection('bluetooth')}><span className="settings-sidebar-icon" style={{background: '#0a84ff'}}><MacIcons.Bluetooth /></span><span>Bluetooth</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'network' ? 'active' : ''}`} onClick={() => setActiveSection('network')}><span className="settings-sidebar-icon" style={{background: '#0a84ff'}}><MacIcons.Network /></span><span>Network</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'vpn' ? 'active' : ''}`} onClick={() => setActiveSection('vpn')}><span className="settings-sidebar-icon" style={{background: '#0a84ff'}}><MacIcons.VPN /></span><span>VPN</span></button>
          </div>

          <div className="settings-sidebar-divider" />

          {/* Notifications Group */}
          <div className="settings-sidebar-group">
            <button className={`settings-sidebar-item ${activeSection === 'notifications' ? 'active' : ''}`} onClick={() => setActiveSection('notifications')}><span className="settings-sidebar-icon" style={{background: '#ff375f'}}><MacIcons.Notifications /></span><span>Notifications</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'sound' ? 'active' : ''}`} onClick={() => setActiveSection('sound')}><span className="settings-sidebar-icon" style={{background: '#ff375f'}}><MacIcons.Sound /></span><span>Sound</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'focus' ? 'active' : ''}`} onClick={() => setActiveSection('focus')}><span className="settings-sidebar-icon" style={{background: '#5e5ce6'}}><MacIcons.Focus /></span><span>Focus</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'screentime' ? 'active' : ''}`} onClick={() => setActiveSection('screentime')}><span className="settings-sidebar-icon" style={{background: '#5e5ce6'}}><MacIcons.ScreenTime /></span><span>Screen Time</span></button>
          </div>

          <div className="settings-sidebar-divider" />

          {/* General Group */}
          <div className="settings-sidebar-group">
            <button className={`settings-sidebar-item ${activeSection === 'general' ? 'active' : ''}`} onClick={() => setActiveSection('general')}><span className="settings-sidebar-icon" style={{background: '#8e8e93'}}><MacIcons.General /></span><span>General</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'appearance' ? 'active' : ''}`} onClick={() => setActiveSection('appearance')}><span className="settings-sidebar-icon" style={{background: '#1c1c1e'}}><MacIcons.Appearance /></span><span>Appearance</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'accessibility' ? 'active' : ''}`} onClick={() => setActiveSection('accessibility')}><span className="settings-sidebar-icon" style={{background: '#0a84ff'}}><MacIcons.Accessibility /></span><span>Accessibility</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'controlcenter' ? 'active' : ''}`} onClick={() => setActiveSection('controlcenter')}><span className="settings-sidebar-icon" style={{background: '#8e8e93'}}><MacIcons.ControlCenter /></span><span>Control Center</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'siri' ? 'active' : ''}`} onClick={() => setActiveSection('siri')}><span className="settings-sidebar-icon" style={{background: 'linear-gradient(135deg, #ff2a6d, #05d5ff, #55ff46)'}}><MacIcons.Siri /></span><span>Ryuk AI & Spotlight</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'privacy' ? 'active' : ''}`} onClick={() => setActiveSection('privacy')}><span className="settings-sidebar-icon" style={{background: '#0a84ff'}}><MacIcons.Privacy /></span><span>Privacy & Security</span></button>
          </div>

          <div className="settings-sidebar-divider" />

          {/* Desktop Group */}
          <div className="settings-sidebar-group">
            <button className={`settings-sidebar-item ${activeSection === 'desktop' ? 'active' : ''}`} onClick={() => setActiveSection('desktop')}><span className="settings-sidebar-icon" style={{background: '#1c1c1e'}}><MacIcons.Desktop /></span><span>Desktop & Dock</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'displays' ? 'active' : ''}`} onClick={() => setActiveSection('displays')}><span className="settings-sidebar-icon" style={{background: '#0a84ff'}}><MacIcons.Displays /></span><span>Displays</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'wallpaper' ? 'active' : ''}`} onClick={() => setActiveSection('wallpaper')}><span className="settings-sidebar-icon" style={{background: '#34c759'}}><MacIcons.Wallpaper /></span><span>Wallpaper</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'screensaver' ? 'active' : ''}`} onClick={() => setActiveSection('screensaver')}><span className="settings-sidebar-icon" style={{background: '#34c759'}}><MacIcons.ScreenSaver /></span><span>Screen Saver</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'battery' ? 'active' : ''}`} onClick={() => setActiveSection('battery')}><span className="settings-sidebar-icon" style={{background: '#34c759'}}><MacIcons.Battery /></span><span>Battery</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'lockscreen' ? 'active' : ''}`} onClick={() => setActiveSection('lockscreen')}><span className="settings-sidebar-icon" style={{background: '#1c1c1e'}}><MacIcons.LockScreen /></span><span>Lock Screen</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'touchid' ? 'active' : ''}`} onClick={() => setActiveSection('touchid')}><span className="settings-sidebar-icon" style={{background: '#ff2d55'}}><MacIcons.TouchID /></span><span>Touch ID & Password</span></button>
            <button className={`settings-sidebar-item ${activeSection === 'users' ? 'active' : ''}`} onClick={() => setActiveSection('users')}><span className="settings-sidebar-icon" style={{background: '#0a84ff'}}><MacIcons.Users /></span><span>Users & Groups</span></button>
          </div>
        </div>
      </div>

      <div className="settings-content">
        <AnimatePresence mode="wait">
          {activeSection === 'general' ? (
            <motion.div
              key="general"
              className="settings-section"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <div className="settings-header-top">
                
                <h1 className="settings-header-title">Sharing</h1>
              </div>

              <div className="settings-sharing-body">
                <div className="settings-form-group">
                  <div className="settings-form-label">Content & Media</div>
                  <div className="settings-inset-box">
                    <SettingRow icon={<MacIcons.General />} iconBg="#34c759" label="File Sharing" isToggled={toggles['File Sharing'] || false} onClick={() => handleToggle('File Sharing')} />
                    <SettingRow icon={<MacIcons.Sound />} iconBg="#ff9f0a" label="Media Sharing" isToggled={toggles['Media Sharing'] || false} onClick={() => handleToggle('Media Sharing')} />
                    <SettingRow icon={<MacIcons.Displays />} iconBg="#5e5ce6" label="Screen Sharing" isToggled={toggles['Screen Sharing'] || false} onClick={() => handleToggle('Screen Sharing')} />
                    <SettingRow icon={<MacIcons.Network />} iconBg="#8e8e93" label="Content Caching" isToggled={toggles['Content Caching'] || false} onClick={() => handleToggle('Content Caching')} noBorder />
                  </div>
                </div>

                <div className="settings-form-group">
                  <div className="settings-form-label">Accessories & Internet</div>
                  <div className="settings-inset-box">
                    <SettingRow icon={<MacIcons.Bluetooth />} iconBg="#0a84ff" label="Bluetooth Sharing" isToggled={toggles['Bluetooth Sharing'] || false} onClick={() => handleToggle('Bluetooth Sharing')} />
                    <SettingRow icon={<MacIcons.Printer />} iconBg="#8e8e93" label="Printer Sharing" isToggled={toggles['Printer Sharing'] || false} onClick={() => handleToggle('Printer Sharing')} />
                    <SettingRow icon={<MacIcons.Globe />} iconBg="#0a84ff" label="Internet Sharing" isToggled={toggles['Internet Sharing'] || false} onClick={() => handleToggle('Internet Sharing')} noBorder />
                  </div>
                </div>

                <div className="settings-form-group">
                  <div className="settings-form-label">Advanced</div>
                  <div className="settings-inset-box">
                    <SettingRow icon={<MacIcons.RemoteApp />} iconBg="#8e8e93" label="Remote Management" isToggled={toggles['Remote Management'] || false} onClick={() => handleToggle('Remote Management')} />
                    <SettingRow icon={<MacIcons.RemoteApp />} iconBg="#8e8e93" label="Remote Login" isToggled={toggles['Remote Login'] || false} onClick={() => handleToggle('Remote Login')} />
                    <SettingRow icon={<MacIcons.RemoteApp />} iconBg="#8e8e93" label="Remote Application Scripting" isToggled={toggles['Remote Application Scripting'] || false} onClick={() => handleToggle('Remote Application Scripting')} noBorder />
                  </div>
                </div>

                <div className="settings-footer-info">
                  <div className="settings-hostname-row">
                    <span>Local hostname</span>
                    <span className="settings-hostname-val">M2-MBA-15.local</span>
                  </div>
                  <div className="settings-hostname-desc-row">
                    <p>Computers on your local network can access your computer at this address.</p>
                    <button className="settings-edit-btn">Edit...</button>
                  </div>
                </div>

                <button className="settings-help-btn">?</button>
              </div>
            </motion.div>
          ) : activeSection === 'appearance' ? (
            <motion.div key="appearance" className="settings-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <div className="settings-header-top">
                
                <h1 className="settings-header-title">Appearance</h1>
              </div>
              <div className="settings-sharing-body">
                <div className="settings-form-group">
                  <div className="settings-form-label">Appearance</div>
                  <div className="settings-inset-box" style={{ padding: 20, display: 'flex', gap: 20, justifyContent: 'center' }}>
                    {([['light','Light'],['dark','Dark'],['auto','Auto']] as const).map(([mode, label]) => (
                      <div key={mode} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, cursor: 'pointer' }} onClick={() => {
                        if (mode === 'auto') {
                          const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                          setTheme(prefersDark ? 'dark' : 'light');
                        } else {
                          setTheme(mode);
                        }
                      }}>
                        <div style={{
                          width: 80, height: 50,
                          background: mode === 'auto' ? 'linear-gradient(to right, #fff 50%, #1c1c1e 50%)' : mode === 'light' ? '#fff' : '#1c1c1e',
                          borderRadius: 6,
                          border: theme === mode || (mode === 'light' && theme === 'light') || (mode === 'dark' && theme === 'dark') ? `2px solid ${accentColor}` : '1px solid var(--border-color)',
                          position: 'relative', overflow: 'hidden',
                          transition: 'border-color 0.2s ease'
                        }}>
                          {mode !== 'auto' && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 12, background: mode === 'light' ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)', borderBottom: '1px solid ' + (mode === 'light' ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)') }} />}
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-primary)' }}>{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="settings-form-group">
                  <div className="settings-form-label">Accent Color</div>
                  <div className="settings-inset-box" style={{ padding: 16, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                    {[
                      { name: 'Blue', hex: '#0A84FF' },
                      { name: 'Purple', hex: '#BF5AF2' },
                      { name: 'Pink', hex: '#FF375F' },
                      { name: 'Red', hex: '#FF3B30' },
                      { name: 'Orange', hex: '#FF9F0A' },
                      { name: 'Yellow', hex: '#FFD60A' },
                      { name: 'Green', hex: '#30D158' },
                      { name: 'Graphite', hex: '#8E8E93' },
                    ].map((color) => (
                      <div key={color.hex} onClick={() => setAccentColor(color.hex)} title={color.name}
                        style={{
                          width: 28, height: 28, borderRadius: '50%', background: color.hex, cursor: 'pointer',
                          border: accentColor === color.hex ? '3px solid var(--text-primary)' : '2px solid transparent',
                          boxShadow: accentColor === color.hex ? `0 0 0 2px ${color.hex}40` : 'none',
                          transition: 'all 0.2s ease'
                        }} />
                    ))}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)', paddingLeft: 12, marginTop: 4 }}>
                    Changes apply to buttons, toggles, and active sidebar items across the OS.
                  </div>
                </div>
              </div>
            </motion.div>
          ) : activeSection === 'wifi' ? (
            <motion.div key="wifi" className="settings-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <div className="settings-header-top">
                
                <h1 className="settings-header-title">Wi-Fi</h1>
              </div>
              <div className="settings-sharing-body">
                <div className="settings-form-group">
                  <div className="settings-inset-box">
                    <SettingRow icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/></svg>} iconBg="#0a84ff" label="Wi-Fi" isToggled={toggles['Wi-Fi']} onClick={() => handleToggle('Wi-Fi')} noBorder />
                  </div>
                </div>
                {toggles['Wi-Fi'] && (
                  <div className="settings-form-group">
                    <div className="settings-form-label">Known Networks</div>
                    <div className="settings-inset-box">
                      <div className="settings-row">
                        <div className="settings-row-left"><span className="settings-row-label">RyukOS_5G</span></div>
                        <div className="settings-row-right"><span style={{ color: 'var(--text-tertiary)' }}>Connected</span> <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="2"><path d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/></svg></div>
                      </div>
                      <div className="settings-row no-border">
                        <div className="settings-row-left"><span className="settings-row-label">Starbucks WiFi</span></div>
                        <div className="settings-row-right"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ) : activeSection === 'bluetooth' ? (
            <motion.div key="bluetooth" className="settings-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <div className="settings-header-top">
                
                <h1 className="settings-header-title">Bluetooth</h1>
              </div>
              <div className="settings-sharing-body">
                <div className="settings-form-group">
                  <div className="settings-inset-box">
                    <SettingRow icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6.5 6.5 11 11L12 23V1l5.5 5.5-11 11"/></svg>} iconBg="#0a84ff" label="Bluetooth" isToggled={toggles['Bluetooth']} onClick={() => handleToggle('Bluetooth')} noBorder />
                  </div>
                </div>
                {toggles['Bluetooth'] && (
                  <div className="settings-form-group">
                    <div className="settings-form-label">My Devices</div>
                    <div className="settings-inset-box">
                      <div className="settings-row">
                        <div className="settings-row-left"><span className="settings-row-label">AirPods Pro</span></div>
                        <div className="settings-row-right"><span style={{ color: 'var(--text-tertiary)' }}>Connected</span> <button className="settings-info-btn">i</button></div>
                      </div>
                      <div className="settings-row no-border">
                        <div className="settings-row-left"><span className="settings-row-label">Magic Mouse</span></div>
                        <div className="settings-row-right"><span style={{ color: 'var(--text-tertiary)' }}>Not Connected</span> <button className="settings-info-btn">i</button></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ) : activeSection === 'battery' ? (
            <motion.div key="battery" className="settings-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <div className="settings-header-top">
                
                <h1 className="settings-header-title">Battery</h1>
              </div>
              <div className="settings-sharing-body">
                <div className="settings-form-group">
                  <div className="settings-inset-box" style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 20 }}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#34c759" strokeWidth="1.5" strokeLinecap="round"><rect x="2" y="7" width="16" height="10" rx="2" ry="2"/><line x1="22" y1="11" x2="22" y2="13"/><rect x="4" y="9" width="12" height="6" fill="#34c759" rx="1" /></svg>
                    <div>
                      <div style={{ fontSize: 24, fontWeight: 600 }}>100%</div>
                      <div style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>Power Source: Power Adapter</div>
                    </div>
                  </div>
                </div>
                <div className="settings-form-group">
                  <div className="settings-inset-box">
                    <SettingRow icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>} iconBg="#ffcc00" label="Low Power Mode" isToggled={false} onClick={() => {}} noBorder />
                  </div>
                  <div className="settings-footer-info">Reduces energy usage to increase battery life.</div>
                </div>
              </div>
            </motion.div>
          ) : activeSection === 'sound' ? (
            <motion.div key="sound" className="settings-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <div className="settings-header-top">
                
                <h1 className="settings-header-title">Sound</h1>
              </div>
              <div className="settings-sharing-body">
                <div className="settings-form-group">
                  <div className="settings-form-label">Alert Sound</div>
                  <div className="settings-inset-box">
                    <div className="settings-row no-border">
                      <div className="settings-row-left"><span className="settings-row-label">Play sound on startup</span></div>
                      <div className="settings-row-right"><div className="settings-toggle on"><div className="settings-toggle-knob" /></div></div>
                    </div>
                  </div>
                </div>
                <div className="settings-form-group">
                  <div className="settings-form-label">Output Volume</div>
                  <div className="settings-inset-box" style={{ padding: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/></svg>
                      <div style={{ flex: 1, height: 4, background: 'var(--border-color)', borderRadius: 2, position: 'relative' }}>
                        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '70%', background: 'var(--accent)', borderRadius: 2 }}></div>
                        <div style={{ position: 'absolute', left: '70%', top: '50%', transform: 'translate(-50%, -50%)', width: 16, height: 16, background: '#fff', borderRadius: '50%', border: '0.5px solid rgba(0,0,0,0.1)', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }}></div>
                      </div>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : activeSection === 'notifications' ? (
            <motion.div key="notifications" className="settings-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <div className="settings-header-top">
                
                <h1 className="settings-header-title">Notifications</h1>
              </div>
              <div className="settings-sharing-body">
                <div className="settings-form-group">
                  <div className="settings-inset-box">
                    <SettingRow icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>} iconBg="#ff375f" label="Show previews" isToggled={true} onClick={() => {}} />
                    <SettingRow icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/></svg>} iconBg="#8e8e93" label="Allow notifications when screen is locked" isToggled={true} onClick={() => {}} noBorder />
                  </div>
                </div>
                <div className="settings-form-group">
                  <div className="settings-form-label">Application Notifications</div>
                  <div className="settings-inset-box">
                    <div className="settings-row">
                      <div className="settings-row-left"><span className="settings-row-label">Messages</span></div>
                      <div className="settings-row-right"><span style={{ color: 'var(--text-tertiary)' }}>Banners, Sounds, Badges</span> <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg></div>
                    </div>
                    <div className="settings-row no-border">
                      <div className="settings-row-left"><span className="settings-row-label">Calendar</span></div>
                      <div className="settings-row-right"><span style={{ color: 'var(--text-tertiary)' }}>Alerts</span> <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg></div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : activeSection === 'screentime' ? (
            <motion.div key="screentime" className="settings-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <div className="settings-header-top">
                
                <h1 className="settings-header-title">Screen Time</h1>
              </div>
              <div className="settings-sharing-body">
                <div className="settings-form-group">
                  <div className="settings-inset-box" style={{ padding: 24, textAlign: 'center' }}>
                    <div style={{ fontSize: 36, fontWeight: 700, color: 'var(--text-primary)' }}>4h 20m</div>
                    <div style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>Daily Average</div>
                    <div style={{ marginTop: 20, height: 120, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 12 }}>
                      {[40, 60, 30, 80, 50, 90, 70].map((h, i) => (
                        <div key={i} style={{ width: 16, height: `${h}%`, background: 'var(--accent)', borderRadius: 4 }}></div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 8, fontSize: 11, color: 'var(--text-tertiary)' }}>
                      <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : activeSection === 'accessibility' ? (
            <motion.div key="accessibility" className="settings-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <div className="settings-header-top">
                
                <h1 className="settings-header-title">Accessibility</h1>
              </div>
              <div className="settings-sharing-body">
                <div className="settings-form-group">
                  <div className="settings-inset-box">
                    <SettingRow icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>} iconBg="#0a84ff" label="Show Accessibility status in menu bar" isToggled={toggles['Show Accessibility status in menu bar']} onClick={() => handleToggle('Show Accessibility status in menu bar')} noBorder />
                  </div>
                </div>
                <div className="settings-form-group">
                  <div className="settings-form-label">Display</div>
                  <div className="settings-inset-box">
                    <SettingRow icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>} iconBg="#5856d6" label="Reduce motion" isToggled={toggles['Reduce motion']} onClick={() => handleToggle('Reduce motion')} />
                    <SettingRow icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 0 0 20"/></svg>} iconBg="#5856d6" label="Increase contrast" isToggled={toggles['Increase contrast']} onClick={() => handleToggle('Increase contrast')} noBorder />
                  </div>
                </div>
              </div>
            </motion.div>
          ) : activeSection === 'controlcenter' ? (
            <motion.div key="controlcenter" className="settings-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <div className="settings-header-top">
                
                <h1 className="settings-header-title">Control Center</h1>
              </div>
              <div className="settings-sharing-body">
                <div className="settings-form-group">
                  <div className="settings-inset-box">
                    <SettingRow icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"/><rect x="9" y="9" width="6" height="6"/></svg>} iconBg="#8e8e93" label="Show Control Center in menu bar" isToggled={toggles['Show Control Center in menu bar']} onClick={() => handleToggle('Show Control Center in menu bar')} noBorder />
                  </div>
                </div>
                <div className="settings-form-group">
                  <div className="settings-form-label">Control Center Modules</div>
                  <div className="settings-inset-box">
                    <SettingRow icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6.5 6.5 11 11L12 23V1l5.5 5.5-11 11"/></svg>} iconBg="#0a84ff" label="Bluetooth" isToggled={toggles['Show Bluetooth in menu bar']} onClick={() => handleToggle('Show Bluetooth in menu bar')} noBorder />
                  </div>
                </div>
              </div>
            </motion.div>
          ) : activeSection === 'profile' ? (
            <motion.div key="profile" className="settings-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <div className="settings-header-top">
                
                <h1 className="settings-header-title">Ryuk ID</h1>
              </div>
              <div className="settings-sharing-body">
                <div className="settings-form-group">
                  <div className="settings-inset-box" style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 20 }}>
                    <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, #a855f7, #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 36, fontWeight: 700, flexShrink: 0 }}>R</div>
                    <div>
                      <div style={{ fontSize: 22, fontWeight: 600, color: 'var(--text-primary)' }}>Anonymous</div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>anonymous@ryuklabs.space</div>
                    </div>
                  </div>
                </div>
                <div className="settings-form-group">
                  <div className="settings-form-label">Account Services</div>
                  <div className="settings-inset-box">
                    <div className="settings-row"><div className="settings-row-left"><span className="settings-row-icon" style={{background:'#0a84ff'}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg></span><span className="settings-row-label">Ryuk Cloud Storage</span></div><div className="settings-row-right"><span style={{color:'var(--text-tertiary)',fontSize:12}}>4.2 GB of 5 GB used</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg></div></div>
                    <div className="settings-row"><div className="settings-row-left"><span className="settings-row-icon" style={{background:'#ff375f'}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></span><span className="settings-row-label">Media & Purchases</span></div><div className="settings-row-right"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg></div></div>
                    <div className="settings-row no-border"><div className="settings-row-left"><span className="settings-row-icon" style={{background:'#8e8e93'}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span><span className="settings-row-label">Password & Security</span></div><div className="settings-row-right"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg></div></div>
                  </div>
                </div>
                <div className="settings-form-group">
                  <div className="settings-form-label">Sign In & Security</div>
                  <div className="settings-inset-box">
                    <div className="settings-row"><div className="settings-row-left"><span className="settings-row-label">Two-Factor Authentication</span></div><div className="settings-row-right"><span style={{color:'#34c759',fontSize:12,fontWeight:600}}>ON</span></div></div>
                    <div className="settings-row no-border"><div className="settings-row-left"><span className="settings-row-label">Recovery Key</span></div><div className="settings-row-right"><span style={{color:'var(--text-tertiary)',fontSize:12}}>Set</span></div></div>
                  </div>
                </div>
                <div className="settings-form-group" style={{marginTop:8}}>
                  <button style={{width:'100%',padding:'10px 16px',background:'transparent',border:'1px solid rgba(255,59,48,0.3)',borderRadius:10,color:'#ff3b30',fontSize:13,fontWeight:500,cursor:'pointer',textAlign:'center'}}>Sign Out</button>
                </div>
              </div>
            </motion.div>
          ) : activeSection === 'wallpaper' ? (
            <motion.div key="wallpaper" className="settings-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <div className="settings-header-top">
                
                <h1 className="settings-header-title">Wallpaper</h1>
              </div>
              <div className="settings-sharing-body">
                <WallpaperGallery />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={activeSection}
              className="settings-section"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <div className="settings-header-top">
                
                <h1 className="settings-header-title">{SECTION_TITLES[activeSection] || activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}</h1>
              </div>
              <div className="settings-sharing-body">
                <SectionContent section={activeSection} toggles={toggles} onToggle={handleToggle} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function SettingRow({ icon, iconBg, label, isToggled, onClick, noBorder }: { icon: React.ReactNode, iconBg: string, label: string, isToggled: boolean, onClick: () => void, noBorder?: boolean }) {
  return (
    <div className={`settings-row ${noBorder ? 'no-border' : ''}`}>
      <div className="settings-row-left">
        <span className="settings-row-icon" style={{ background: iconBg }}>{icon}</span>
        <span className="settings-row-label">{label}</span>
      </div>
      <div className="settings-row-right">
        <div className={`settings-toggle ${isToggled ? 'on' : ''}`} onClick={onClick}>
          <div className="settings-toggle-knob" />
        </div>
        <button className="settings-info-btn">i</button>
      </div>
    </div>
  );
}

const WALLPAPERS = [
  { id: 1, name: 'Sonoma', gradient: 'radial-gradient(at 80% 0%, hsla(28,100%,74%,1) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(333,100%,76%,1) 0px, transparent 50%), radial-gradient(at 80% 100%, hsla(22,100%,77%,1) 0px, transparent 50%), radial-gradient(at 0% 0%, hsla(217,100%,78%,1) 0px, transparent 50%), radial-gradient(at 40% 50%, hsla(209,100%,81%,1) 0px, transparent 50%), radial-gradient(at 100% 50%, hsla(339,100%,76%,1) 0px, transparent 50%)', base: '#dfecf6' },
  { id: 2, name: 'Sequoia Dark', gradient: 'radial-gradient(at 80% 0%, hsla(268,100%,30%,1) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(213,100%,38%,1) 0px, transparent 50%), radial-gradient(at 80% 100%, hsla(320,100%,28%,1) 0px, transparent 50%), radial-gradient(at 0% 0%, hsla(188,100%,28%,1) 0px, transparent 50%), radial-gradient(at 40% 50%, hsla(249,100%,31%,1) 0px, transparent 50%), radial-gradient(at 100% 50%, hsla(297,100%,36%,1) 0px, transparent 50%)', base: '#0b1120' },
  { id: 3, name: 'Ocean', gradient: 'radial-gradient(at 20% 30%, hsla(200,100%,60%,1) 0px, transparent 50%), radial-gradient(at 80% 70%, hsla(220,100%,40%,1) 0px, transparent 50%), radial-gradient(at 50% 50%, hsla(190,80%,50%,1) 0px, transparent 50%)', base: '#0a1628' },
  { id: 4, name: 'Sunset', gradient: 'radial-gradient(at 80% 20%, hsla(35,100%,65%,1) 0px, transparent 50%), radial-gradient(at 20% 80%, hsla(350,100%,55%,1) 0px, transparent 50%), radial-gradient(at 50% 50%, hsla(15,100%,60%,1) 0px, transparent 50%)', base: '#2a1020' },
  { id: 5, name: 'Aurora', gradient: 'radial-gradient(at 30% 20%, hsla(160,100%,50%,1) 0px, transparent 50%), radial-gradient(at 70% 80%, hsla(280,100%,50%,1) 0px, transparent 50%), radial-gradient(at 50% 50%, hsla(200,80%,40%,1) 0px, transparent 50%)', base: '#0a0a20' },
  { id: 6, name: 'Rose', gradient: 'radial-gradient(at 30% 30%, hsla(340,100%,75%,1) 0px, transparent 50%), radial-gradient(at 70% 70%, hsla(320,100%,65%,1) 0px, transparent 50%), radial-gradient(at 50% 50%, hsla(350,80%,70%,1) 0px, transparent 50%)', base: '#f5e6f0' },
  { id: 7, name: 'Midnight', gradient: 'radial-gradient(at 20% 80%, hsla(240,100%,25%,1) 0px, transparent 50%), radial-gradient(at 80% 20%, hsla(260,100%,20%,1) 0px, transparent 50%), radial-gradient(at 50% 50%, hsla(250,60%,15%,1) 0px, transparent 50%)', base: '#050510' },
  { id: 8, name: 'Spring', gradient: 'radial-gradient(at 30% 30%, hsla(120,80%,60%,1) 0px, transparent 50%), radial-gradient(at 70% 70%, hsla(80,100%,70%,1) 0px, transparent 50%), radial-gradient(at 50% 50%, hsla(140,60%,50%,1) 0px, transparent 50%)', base: '#e8f5e0' },
  { id: 9, name: 'Nebula', gradient: 'radial-gradient(at 20% 20%, hsla(280,100%,50%,1) 0px, transparent 50%), radial-gradient(at 80% 80%, hsla(200,100%,40%,1) 0px, transparent 50%), radial-gradient(at 50% 30%, hsla(320,80%,45%,1) 0px, transparent 50%)', base: '#100820' },
  { id: 10, name: 'Desert', gradient: 'radial-gradient(at 30% 80%, hsla(30,80%,65%,1) 0px, transparent 50%), radial-gradient(at 70% 20%, hsla(40,100%,75%,1) 0px, transparent 50%), radial-gradient(at 50% 50%, hsla(25,60%,55%,1) 0px, transparent 50%)', base: '#f5e8d0' },
  { id: 11, name: 'Arctic', gradient: 'radial-gradient(at 30% 30%, hsla(200,60%,85%,1) 0px, transparent 50%), radial-gradient(at 70% 70%, hsla(210,40%,90%,1) 0px, transparent 50%), radial-gradient(at 50% 50%, hsla(195,50%,80%,1) 0px, transparent 50%)', base: '#e8f0f8' },
  { id: 12, name: 'Lava', gradient: 'radial-gradient(at 30% 80%, hsla(0,100%,45%,1) 0px, transparent 50%), radial-gradient(at 70% 20%, hsla(30,100%,55%,1) 0px, transparent 50%), radial-gradient(at 50% 50%, hsla(15,90%,40%,1) 0px, transparent 50%)', base: '#1a0505' },
];

function WallpaperGallery() {
  const [previewId, setPreviewId] = useState(11);
  const [appliedId, setAppliedId] = useState(11);

  const handleSelect = (wp: typeof WALLPAPERS[0]) => {
    setPreviewId(wp.id);
  };

  const handleApply = () => {
    const wp = WALLPAPERS.find(w => w.id === previewId);
    if (!wp) return;
    
    setAppliedId(wp.id);
    // Dispatch custom event for Desktop to pick up
    window.dispatchEvent(new CustomEvent('ryuk-wallpaper-change', {
      detail: { gradient: wp.gradient, base: wp.base }
    }));
    try { localStorage.setItem('ryuk-wallpaper-v2', JSON.stringify({ id: wp.id, gradient: wp.gradient, base: wp.base })); } catch {}
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem('ryuk-wallpaper-v2');
      if (saved) {
        const data = JSON.parse(saved);
        setPreviewId(data.id);
        setAppliedId(data.id);
      }
    } catch {}
  }, []);

  const currentPreview = WALLPAPERS.find(w => w.id === previewId) || WALLPAPERS[0];
  const hasChanges = previewId !== appliedId;

  return (
    <>
      <div className="settings-form-group">
        <div className="settings-form-label">Preview</div>
        <div className="settings-inset-box" style={{ padding: 16 }}>
          <div style={{
            width: '100%', height: 120, borderRadius: 8, overflow: 'hidden', position: 'relative',
            backgroundColor: currentPreview.base, transition: 'background-color 0.3s ease'
          }}>
            <div style={{
              position: 'absolute', inset: '-50%', backgroundImage: currentPreview.gradient,
              filter: 'blur(40px) saturate(150%)', transition: 'background-image 0.5s ease'
            }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>{currentPreview.name}</span>
            <button 
              onClick={handleApply}
              disabled={!hasChanges}
              className="settings-apply-btn"
              style={{
                padding: '6px 16px',
                borderRadius: 6,
                background: hasChanges ? 'var(--accent)' : 'var(--bg-secondary)',
                color: hasChanges ? 'white' : 'var(--text-tertiary)',
                fontSize: 12,
                fontWeight: 600,
                border: 'none',
                cursor: hasChanges ? 'pointer' : 'default',
                transition: 'all 0.2s ease'
              }}
            >
              Apply Wallpaper
            </button>
          </div>
        </div>
      </div>
      <div className="settings-form-group">
        <div className="settings-form-label">Gallery</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {WALLPAPERS.map(wp => (
            <div
              key={wp.id}
              onClick={() => handleSelect(wp)}
              style={{
                borderRadius: 8, overflow: 'hidden', cursor: 'pointer', position: 'relative',
                border: previewId === wp.id ? `2px solid var(--accent)` : '2px solid transparent',
                transition: 'border-color 0.2s ease, transform 0.15s ease',
              }}
            >
              <div style={{
                width: '100%', height: 60, position: 'relative', backgroundColor: wp.base, overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute', inset: '-100%', backgroundImage: wp.gradient,
                  filter: 'blur(20px) saturate(130%)'
                }} />
              </div>
              <div style={{
                textAlign: 'center', padding: '4px 0', fontSize: 10, fontWeight: 500,
                color: 'var(--text-secondary)', background: 'var(--bg-primary)'
              }}>{wp.name}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

const SECTION_TITLES: Record<string, string> = {
  general: 'General',
  appearance: 'Appearance',
  profile: 'Ryuk ID',
  family: 'Family',
  wifi: 'Wi-Fi',
  bluetooth: 'Bluetooth',
  network: 'Network',
  vpn: 'VPN',
  notifications: 'Notifications',
  sound: 'Sound',
  focus: 'Focus',
  screentime: 'Screen Time',
  accessibility: 'Accessibility',
  controlcenter: 'Control Center',
  siri: 'Ryuk AI & Spotlight',
  privacy: 'Privacy & Security',
  desktop: 'Desktop & Dock',
  displays: 'Displays',
  wallpaper: 'Wallpaper',
  screensaver: 'Screen Saver',
  battery: 'Battery',
  lockscreen: 'Lock Screen',
  touchid: 'Touch ID & Password',
  users: 'Users & Groups',
};

function SectionContent({ section, toggles, onToggle }: { section: string, toggles: Record<string, boolean>, onToggle: (k: string) => void }) {
  const renderGeneric = (items: {label: string, iconBg: string, icon: React.ReactNode}[]) => (
    <div className="settings-form-group">
      <div className="settings-inset-box">
        {items.map((item, idx) => (
          <SettingRow
            key={idx}
            icon={item.icon}
            iconBg={item.iconBg}
            label={item.label}
            isToggled={toggles[`${section}-${idx}`] || false}
            onClick={() => onToggle(`${section}-${idx}`)}
            noBorder={idx === items.length - 1}
          />
        ))}
      </div>
    </div>
  );

  const icSize = 12;
  const strokeW = 2.5;
  const icCol = "white";

  switch (section) {
    case 'family': 
      return renderGeneric([
        { label: 'Family Sharing', iconBg: '#0a84ff', icon: <Users size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Ask to Buy', iconBg: '#34c759', icon: <CreditCard size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Screen Time', iconBg: '#5e5ce6', icon: <Clock size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'wifi': 
      return renderGeneric([
        { label: 'Wi-Fi', iconBg: '#0a84ff', icon: <Wifi size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Ask to Join Networks', iconBg: '#8e8e93', icon: <Settings size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Auto-Join Hotspot', iconBg: '#8e8e93', icon: <Globe size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'bluetooth': 
      return renderGeneric([
        { label: 'Bluetooth', iconBg: '#0a84ff', icon: <Bluetooth size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Discoverable', iconBg: '#8e8e93', icon: <Eye size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'network': 
      return renderGeneric([
        { label: 'Wi-Fi', iconBg: '#0a84ff', icon: <Wifi size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Ethernet', iconBg: '#8e8e93', icon: <HardDrive size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Firewall', iconBg: '#5e5ce6', icon: <Shield size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'vpn': 
      return renderGeneric([
        { label: 'VPN', iconBg: '#0a84ff', icon: <ShieldCheck size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Add VPN Configuration...', iconBg: '#8e8e93', icon: <Key size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'notifications': 
      return renderGeneric([
        { label: 'Allow Notifications', iconBg: '#ff375f', icon: <Bell size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Show Previews', iconBg: '#8e8e93', icon: <Eye size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Notification Grouping', iconBg: '#8e8e93', icon: <Settings size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'sound': 
      return renderGeneric([
        { label: 'Play sound on startup', iconBg: '#ff375f', icon: <Volume2 size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Play user interface sound effects', iconBg: '#8e8e93', icon: <Sparkles size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Play feedback when volume is changed', iconBg: '#8e8e93', icon: <Volume2 size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'focus': 
      return renderGeneric([
        { label: 'Do Not Disturb', iconBg: '#5e5ce6', icon: <Moon size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Sleep', iconBg: '#34c759', icon: <Clock size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Share Across Devices', iconBg: '#8e8e93', icon: <Globe size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'screentime': 
      return renderGeneric([
        { label: 'Screen Time', iconBg: '#5e5ce6', icon: <Clock size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Share Across Devices', iconBg: '#8e8e93', icon: <Globe size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Use Screen Time Passcode', iconBg: '#ff375f', icon: <Key size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'accessibility': 
      return renderGeneric([
        { label: 'VoiceOver', iconBg: '#0a84ff', icon: <Mic size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Zoom', iconBg: '#0a84ff', icon: <Eye size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Display', iconBg: '#0a84ff', icon: <Monitor size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Spoken Content', iconBg: '#0a84ff', icon: <Volume2 size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'controlcenter': 
      return renderGeneric([
        { label: 'Wi-Fi', iconBg: '#8e8e93', icon: <Wifi size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Bluetooth', iconBg: '#8e8e93', icon: <Bluetooth size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'AirDrop', iconBg: '#8e8e93', icon: <Globe size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Focus', iconBg: '#8e8e93', icon: <Moon size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'siri': 
      return renderGeneric([
        { label: 'Ask Ryuk AI', iconBg: '#32d74b', icon: <Sparkles size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Listen for "Hey Ryuk"', iconBg: '#8e8e93', icon: <Mic size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Allow Ryuk AI when locked', iconBg: '#8e8e93', icon: <Lock size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'privacy': 
      return renderGeneric([
        { label: 'Location Services', iconBg: '#0a84ff', icon: <Compass size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Contacts', iconBg: '#8e8e93', icon: <Users size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Calendars', iconBg: '#8e8e93', icon: <Clock size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Microphone', iconBg: '#ff9f0a', icon: <Mic size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'desktop': 
      return renderGeneric([
        { label: 'Size', iconBg: '#8e8e93', icon: <Monitor size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Magnification', iconBg: '#8e8e93', icon: <Eye size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Position on screen', iconBg: '#8e8e93', icon: <Settings size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Minimize windows into application icon', iconBg: '#8e8e93', icon: <Lock size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'displays': 
      return renderGeneric([
        { label: 'Automatically adjust brightness', iconBg: '#0a84ff', icon: <Monitor size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'True Tone', iconBg: '#0a84ff', icon: <Sparkles size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Night Shift', iconBg: '#ff9f0a', icon: <Moon size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'screensaver': 
      return renderGeneric([
        { label: 'Show Screen Saver', iconBg: '#32d74b', icon: <Image size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Show with clock', iconBg: '#8e8e93', icon: <Clock size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'battery': 
      return renderGeneric([
        { label: 'Low Power Mode', iconBg: '#ff9f0a', icon: <Zap size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Optimized Battery Charging', iconBg: '#32d74b', icon: <Battery size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Show battery status in menu bar', iconBg: '#8e8e93', icon: <Settings size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'lockscreen': 
      return renderGeneric([
        { label: 'Start Screen Saver when inactive', iconBg: '#8e8e93', icon: <Lock size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Turn display off on battery when inactive', iconBg: '#8e8e93', icon: <Battery size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Require password after screen saver begins', iconBg: '#8e8e93', icon: <Key size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'touchid': 
      return renderGeneric([
        { label: 'Use Touch ID to unlock your Mac', iconBg: '#ff2d55', icon: <Fingerprint size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Use Touch ID for Apple Pay', iconBg: '#ff2d55', icon: <CreditCard size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Use Touch ID for iTunes Store', iconBg: '#ff2d55', icon: <ShoppingCart size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    case 'users': 
      return renderGeneric([
        { label: 'Guest User', iconBg: '#8e8e93', icon: <UserPlus size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: 'Allow guests to log in to this computer', iconBg: '#8e8e93', icon: <Lock size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
    default: 
      return renderGeneric([
        { label: `${SECTION_TITLES[section] || section} Option 1`, iconBg: '#0a84ff', icon: <Settings size={icSize} strokeWidth={strokeW} color={icCol} /> },
        { label: `${SECTION_TITLES[section] || section} Option 2`, iconBg: '#8e8e93', icon: <Settings size={icSize} strokeWidth={strokeW} color={icCol} /> }
      ]);
  }
}
