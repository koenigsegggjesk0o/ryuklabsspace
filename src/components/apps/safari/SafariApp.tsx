'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './SafariApp.css';

const favorites = [
  { title: 'GitHub', url: 'https://github.com/koenigsegggjesk0o', color: '#24292e', letter: 'G', icon: <GithubSVG /> },
  { title: 'LinkedIn', url: 'https://www.linkedin.com/in/aulia-malik-503b22392', color: '#0077B5', letter: 'in', icon: <LinkedinSVG /> },
  { title: 'Instagram', url: 'https://www.instagram.com/koenigseggjesk0o/', color: 'linear-gradient(135deg,#f9ce34,#ee2a7b,#6228d7)', letter: 'IG', icon: <InstagramSVG /> },
  { title: 'Twitter / X', url: 'https://twitter.com', color: '#000000', letter: 'X', icon: <TwitterSVG /> },
  { title: 'Portfolio', url: 'https://ryuklabs.space', color: '#007AFF', letter: '🌐', icon: <GlobeSVG /> },
  { title: 'YouTube', url: 'https://youtube.com', color: '#FF0000', letter: '▶', icon: <YoutubeSVG /> },
];

const frequentlyVisited = [
  { title: 'GitHub', url: 'https://github.com/koenigsegggjesk0o', color: '#24292e', icon: <GithubSVG /> },
  { title: 'LinkedIn', url: 'https://www.linkedin.com/in/aulia-malik-503b22392', color: '#0077B5', icon: <LinkedinSVG /> },
  { title: 'Instagram', url: 'https://www.instagram.com/koenigseggjesk0o/', color: 'linear-gradient(135deg,#f9ce34,#ee2a7b,#6228d7)', icon: <InstagramSVG /> },
  { title: 'Twitter / X', url: 'https://twitter.com', color: '#000', icon: <TwitterSVG /> },
];

export default function SafariApp() {
  const [inputUrl, setInputUrl] = useState('');
  const [currentUrl, setCurrentUrl] = useState('start');
  const [isFocused, setIsFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showUrlText, setShowUrlText] = useState('');

  const isStartPage = currentUrl === 'start';

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault();
    let url = inputUrl.trim();
    if (!url) return;
    if (!url.startsWith('http')) url = `https://${url}`;
    setCurrentUrl(url);
    setShowUrlText(url);
    setIsLoading(true);
    setIsFocused(false);
  };

  const goHome = () => {
    setCurrentUrl('start');
    setInputUrl('');
    setShowUrlText('');
    setIsLoading(false);
  };

  const displayUrl = isFocused ? inputUrl : (isStartPage ? '' : showUrlText);

  return (
    <div className="sf-root">
      {/* ── Toolbar ── */}
      <div className="sf-toolbar">
        {/* Nav buttons */}
        <div className="sf-nav-group">
          <button className="sf-nav-btn" onClick={goHome} title="Back">
            <svg width="9" height="15" viewBox="0 0 9 15" fill="none">
              <path d="M8 1L2 7.5 8 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <button className="sf-nav-btn sf-nav-btn--disabled" disabled title="Forward">
            <svg width="9" height="15" viewBox="0 0 9 15" fill="none">
              <path d="M1 1l6 6.5L1 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>

        {/* URL Bar — center */}
        <form onSubmit={handleNavigate} className={`sf-urlbar ${isFocused ? 'sf-urlbar--focused' : ''}`}>
          {!isFocused && !isStartPage && (
            <span className="sf-lock-icon">
              <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor">
                <path d="M2 5V3.5a3 3 0 1 1 6 0V5h.5A1.5 1.5 0 0 1 10 6.5v4A1.5 1.5 0 0 1 8.5 12h-7A1.5 1.5 0 0 1 0 10.5v-4A1.5 1.5 0 0 1 1.5 5H2zm1 0h4V3.5a2 2 0 1 0-4 0V5z"/>
              </svg>
            </span>
          )}
          <input
            className="sf-url-input"
            type="text"
            value={displayUrl}
            onChange={e => setInputUrl(e.target.value)}
            onFocus={() => { setIsFocused(true); setInputUrl(isStartPage ? '' : showUrlText); }}
            onBlur={() => setIsFocused(false)}
            placeholder={isFocused ? 'Search or enter website name' : 'Search or enter website name'}
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
          />
          {isFocused && inputUrl && (
            <button type="button" className="sf-url-clear" onMouseDown={e => { e.preventDefault(); setInputUrl(''); }}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                <path d="M6 0a6 6 0 1 0 0 12A6 6 0 0 0 6 0zm2.83 8.12L8.12 8.83 6 6.71 3.88 8.83l-.71-.71L5.29 6 3.17 3.88l.71-.71L6 5.29l2.12-2.12.71.71L6.71 6l2.12 2.12z"/>
              </svg>
            </button>
          )}
        </form>

        {/* Right actions */}
        <div className="sf-actions">
          <button className="sf-action-btn" onClick={() => { setCurrentUrl('start'); setInputUrl(''); setShowUrlText(''); }} title="Reload / Stop">
            {isLoading ? (
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                <line x1="6.5" y1="0.5" x2="6.5" y2="3.5"/><line x1="10.5" y1="2" x2="8.5" y2="4"/><line x1="12" y1="6.5" x2="9" y2="6.5"/><line x1="10.5" y1="11" x2="8.5" y2="9"/><line x1="6.5" y1="12.5" x2="6.5" y2="9.5"/><line x1="2.5" y1="11" x2="4.5" y2="9"/><line x1="1" y1="6.5" x2="4" y2="6.5"/><line x1="2.5" y1="2" x2="4.5" y2="4"/>
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M12.5 5C11.5 2.5 9 1 7 1 4 1 1.5 3.5 1.5 7s2.5 6 5.5 6a6 6 0 0 0 5.5-4"/>
                <polyline points="10,2 13,5 10,8"/>
              </svg>
            )}
          </button>
          <button className="sf-action-btn" title="Share">
            <svg width="13" height="14" viewBox="0 0 13 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6.5 9V1.5"/><path d="M3.5 4.5L6.5 1.5l3 3"/>
              <path d="M2 8v4a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V8"/>
            </svg>
          </button>
          <button className="sf-action-btn sf-tabs-btn" title="New Tab">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <rect x="1" y="1" width="12" height="12" rx="2.5"/>
              <path d="M7 4.5v5M4.5 7h5"/>
            </svg>
          </button>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="sf-content">
        <AnimatePresence mode="wait">
          {isStartPage ? (
            <motion.div
              key="start"
              className="sf-startpage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Background gradient blobs */}
              <div className="sf-bg-blob sf-bg-blob--1" />
              <div className="sf-bg-blob sf-bg-blob--2" />
              <div className="sf-bg-blob sf-bg-blob--3" />

              <div className="sf-startpage-inner">
                {/* Favorites */}
                <section className="sf-section">
                  <h2 className="sf-section-title">Favorites</h2>
                  <div className="sf-favorites-grid">
                    {favorites.map((fav, i) => (
                      <motion.a
                        key={fav.title}
                        href={fav.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sf-fav-card"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05, duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                        whileHover={{ y: -3, scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                      >
                        <div className="sf-fav-icon" style={{ background: fav.color }}>
                          {fav.icon}
                        </div>
                        <span className="sf-fav-title">{fav.title}</span>
                      </motion.a>
                    ))}
                  </div>
                </section>

                {/* Frequently Visited */}
                <section className="sf-section">
                  <h2 className="sf-section-title">Frequently Visited</h2>
                  <div className="sf-freq-row">
                    {frequentlyVisited.map((fv, i) => (
                      <motion.a
                        key={fv.title}
                        href={fv.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sf-freq-card"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.04 + 0.2, duration: 0.25 }}
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                      >
                        <div className="sf-freq-thumb" style={{ background: fv.color }}>
                          <div className="sf-freq-icon">{fv.icon}</div>
                        </div>
                        <span className="sf-freq-label">{fv.title}</span>
                      </motion.a>
                    ))}
                  </div>
                </section>

                {/* Privacy Report */}
                <section className="sf-section">
                  <div className="sf-privacy-card">
                    <div className="sf-privacy-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path d="M12 2L4 6v6c0 5.5 3.8 10.7 8 12 4.2-1.3 8-6.5 8-12V6l-8-4z" fill="rgba(0,122,255,0.15)" stroke="#007AFF" strokeWidth="1.5" strokeLinejoin="round"/>
                        <path d="M9 12l2 2 4-4" stroke="#007AFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <div className="sf-privacy-text">
                      <p className="sf-privacy-title">Privacy Report</p>
                      <p className="sf-privacy-desc">Safari blocked <strong>14 trackers</strong> from profiling you in the last 7 days.</p>
                    </div>
                    <svg className="sf-privacy-chevron" width="7" height="12" viewBox="0 0 7 12" fill="none">
                      <path d="M1 1l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </section>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="browser"
              className="sf-browser-frame"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {isLoading && (
                <div className="sf-progress-bar">
                  <motion.div
                    className="sf-progress-fill"
                    initial={{ width: '0%' }}
                    animate={{ width: ['15%', '70%', '100%'] }}
                    transition={{ duration: 1.6, ease: 'easeInOut' }}
                    onAnimationComplete={() => setTimeout(() => setIsLoading(false), 150)}
                  />
                </div>
              )}
              <div className="sf-blocked-page">
                <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
                  <circle cx="26" cy="26" r="24" fill="rgba(0,122,255,0.08)" stroke="#007AFF" strokeWidth="1.5"/>
                  <path d="M26 16v10l6 4" stroke="#007AFF" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M16 36l20-20M36 36L16 16" stroke="rgba(0,0,0,0.08)" strokeWidth="1"/>
                </svg>
                <h2 className="sf-blocked-title">Safari Can't Open This Page</h2>
                <p className="sf-blocked-body">
                  Most websites block external embedding for security reasons.<br />
                  You can open it directly in your browser instead.
                </p>
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sf-blocked-cta"
                >
                  Open in New Tab
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ── SVG Icons ── */
function GithubSVG() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.85 1.24 1.85 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.3-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.82.58A12 12 0 0 0 24 12C24 5.37 18.63 0 12 0z"/></svg>;
}
function LinkedinSVG() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.95v5.66H9.37V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z"/></svg>;
}
function InstagramSVG() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>;
}
function TwitterSVG() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>;
}
function GlobeSVG() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>;
}
function YoutubeSVG() {
  return <svg width="22" height="16" viewBox="0 0 24 17" fill="white"><path d="M23.5 2.5A3 3 0 0 0 21.4.4C19.5 0 12 0 12 0S4.5 0 2.6.4A3 3 0 0 0 .5 2.5 31 31 0 0 0 0 8.5a31 31 0 0 0 .5 6A3 3 0 0 0 2.6 16.6C4.5 17 12 17 12 17s7.5 0 9.4-.4a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-6 31 31 0 0 0-.5-6zM9.75 12V5l6.5 3.5L9.75 12z"/></svg>;
}
