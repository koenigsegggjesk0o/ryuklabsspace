'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import './SafariApp.css';

interface Bookmark {
  title: string;
  url: string;
  icon: React.ReactNode;
  color: string;
  description: string;
}

const bookmarks: Bookmark[] = [
  { title: 'GitHub', url: 'https://github.com/koenigsegggjesk0o', color: '#24292e', icon: <GithubSVG />, description: 'Open source projects' },
  { title: 'LinkedIn', url: 'https://www.linkedin.com/in/aulia-malik-503b22392', color: '#0077B5', icon: <LinkedinSVG />, description: 'Professional profile' },
  { title: 'Instagram', url: 'https://www.instagram.com/koenigseggjesk0o/', color: '#E4405F', icon: <InstagramSVG />, description: 'Personal updates' },
  { title: 'Twitter / X', url: 'https://twitter.com', color: '#1DA1F2', icon: <TwitterSVG />, description: 'Thoughts & updates' },
  { title: 'Portfolio', url: 'https://ryuklabs.space', color: '#007AFF', icon: <GlobeSVG />, description: 'Full portfolio site' },
];

export default function SafariApp() {
  const [inputUrl, setInputUrl] = useState('portfolio://links');
  const [currentUrl, setCurrentUrl] = useState('portfolio://links');
  const [isFocused, setIsFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault();
    let finalUrl = inputUrl.trim();
    if (!finalUrl.startsWith('http') && !finalUrl.startsWith('portfolio://')) {
      finalUrl = `https://${finalUrl}`;
      setInputUrl(finalUrl);
    }
    setCurrentUrl(finalUrl);
    if (finalUrl.startsWith('http')) {
      setIsLoading(true);
    }
  };

  const isStartPage = currentUrl === 'portfolio://links';

  return (
    <div className="safari">
      {/* URL Bar */}
      <div className="safari-toolbar">
        <div className="safari-nav-buttons">
          <button 
            className="safari-nav-btn" 
            onClick={() => {
              setInputUrl('portfolio://links');
              setCurrentUrl('portfolio://links');
            }}
            disabled={isStartPage}
          >
            <svg width="8" height="12" viewBox="0 0 8 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7 1L2 6l5 5"/></svg>
          </button>
          <button className="safari-nav-btn" disabled>
            <svg width="8" height="12" viewBox="0 0 8 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 1l5 5-5 5"/></svg>
          </button>
        </div>

        <form onSubmit={handleNavigate} className={`safari-url-bar ${isFocused ? 'focused' : ''}`}>
          <span className="safari-url-lock">
            {isStartPage ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" opacity="0.6"><path d="M12 2L2 22h20L12 2zm0 3l7.5 15h-15L12 5z"/></svg> // portfolio icon
            ) : (
              <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor" opacity="0.4"><path d="M2 5V3a3 3 0 1 1 6 0v2h1a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h1zm1 0h4V3a2 2 0 1 0-4 0v2z"/></svg>
            )}
          </span>
          <input
            type="text"
            className="safari-url-input"
            value={inputUrl}
            onChange={e => setInputUrl(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Search or enter website name"
          />
        </form>

        <div className="safari-actions">
          <button className="safari-action-btn">
            <ShareIcon />
          </button>
          <button className="safari-action-btn" onClick={() => setCurrentUrl(currentUrl)} title="Reload">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M12 4c-1-2-3-3-5-3-4 0-7 3-7 7s3 7 7 7a7 7 0 006-4"/><path d="M13 1v4H9"/></svg>
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="safari-content">
        {isLoading && !isStartPage && (
          <div className="safari-loading-bar">
            <motion.div 
              className="safari-progress"
              initial={{ width: '0%' }}
              animate={{ width: ['20%', '80%', '100%'] }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              onAnimationComplete={() => setTimeout(() => setIsLoading(false), 200)}
            />
          </div>
        )}

        {isStartPage ? (
          <div className="safari-start-page">
            <h2 className="safari-greeting">Links & Socials</h2>
            <p className="safari-subtext">Find me around the internet</p>

            <div className="safari-bookmarks-grid">
              {bookmarks.map((bm, i) => (
                <motion.a
                  key={bm.title}
                  href={bm.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="safari-bookmark"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.04, duration: 0.25, ease: [0.25,0.46,0.45,0.94] }}
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <div className="safari-bookmark-icon-svg" style={{ background: bm.color }}>
                    {bm.icon}
                  </div>
                  <span className="safari-bookmark-title">{bm.title}</span>
                  <span className="safari-bookmark-desc">{bm.description}</span>
                </motion.a>
              ))}
            </div>

            {/* Favorites Bar */}
            <div className="safari-favorites">
              <h3 className="safari-favorites-title">Frequently Visited</h3>
              <div className="safari-favorites-row">
                {bookmarks.slice(0, 4).map(bm => (
                  <a
                    key={bm.title}
                    href={bm.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="safari-favorite-item"
                  >
                    <span className="safari-favorite-icon-svg" style={{ background: bm.color }}>
                      {bm.icon}
                    </span>
                    <span className="safari-favorite-label">{bm.title}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        ) : currentUrl.match(/google\.com|github\.com|x\.com|twitter\.com|linkedin\.com|facebook\.com/i) ? (
          <div className="safari-blocked-page" style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',height:'100%',color:'var(--text-secondary)',textAlign:'center',padding:40}}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" style={{marginBottom:16, opacity: 0.5}}>
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <line x1="9" y1="9" x2="15" y2="15"/>
              <line x1="15" y1="9" x2="9" y2="15"/>
            </svg>
            <h2 style={{color:'var(--text-primary)',fontSize:20,fontWeight:600,marginBottom:8}}>Connection Protected</h2>
            <p style={{fontSize:14,maxWidth:400,lineHeight:1.6}}>
              The website you are trying to visit ({currentUrl.replace('https://', '').split('/')[0]}) uses security policies that prevent it from being loaded inside an external iframe.
            </p>
            <button onClick={() => window.open(currentUrl, '_blank')} style={{marginTop:24,padding:'8px 16px',background:'var(--accent)',color:'white',border:'none',borderRadius:8,fontSize:13,fontWeight:500,cursor:'pointer'}}>
              Open in a New Tab
            </button>
          </div>
        ) : (
          <iframe 
            className="safari-iframe"
            src={currentUrl} 
            title="Safari Browser Frame"
            onLoad={() => setIsLoading(false)}
            sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
          />
        )}
      </div>
    </div>
  );
}

function ShareIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity="0.6">
      <path d="M7 9V1"/>
      <path d="M4 4l3-3 3 3"/>
      <path d="M2 8v4a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V8"/>
    </svg>
  );
}

/* ===== Premium SVG Social Icons ===== */
function GithubSVG() {
  return (<svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.85 1.24 1.85 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.3-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.82.58A12 12 0 0 0 24 12C24 5.37 18.63 0 12 0z"/></svg>);
}
function LinkedinSVG() {
  return (<svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.95v5.66H9.37V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z"/></svg>);
}
function InstagramSVG() {
  return (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>);
}
function TwitterSVG() {
  return (<svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>);
}
function GlobeSVG() {
  return (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>);
}
