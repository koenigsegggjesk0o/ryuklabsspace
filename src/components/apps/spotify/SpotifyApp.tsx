'use client';

import React from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Home, Search, Library, Heart } from 'lucide-react';
import { useSpotify, NCS_PLAYLIST, Track } from '@/contexts/SpotifyContext';
import './SpotifyApp.css';

export default function SpotifyApp() {
  const {
    currentTrack,
    isPlaying,
    progress,
    currentTime,
    duration,
    volume,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolumeLevel,
    playTrack,
  } = useSpotify();

  // Format time in seconds to mm:ss
  const formatTime = (secs: number) => {
    if (isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="spotify-app">
      {/* Sidebar */}
      <div className="sp-sidebar">
        <div className="sp-nav">
          <button className="sp-nav-item active"><Home size={20} /><span>Home</span></button>
          <button className="sp-nav-item"><Search size={20} /><span>Search</span></button>
          <button className="sp-nav-item"><Library size={20} /><span>Your Library</span></button>
        </div>
        
        <div className="sp-nav sp-playlists">
          <button className="sp-nav-item"><div className="sp-icon-box liked"><Heart size={12} fill="white" /></div><span>Liked Songs</span></button>
          <hr className="sp-divider" />
          <div className="sp-playlist-list">
            <span className="sp-pl-item">Chill Vibes</span>
            <span className="sp-pl-item">MacBook Coding</span>
            <span className="sp-pl-item">Synthwave 2026</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="sp-main">
        <div className="sp-header">
          <div className="sp-header-bg" style={{ backgroundImage: `url(${currentTrack.coverUrl})` }} />
          <div className="sp-header-overlay" />
          <div className="sp-header-content">
            <img src={currentTrack.coverUrl} className="sp-hero-image" alt="Cover" />
            <div className="sp-hero-info">
              <span className="sp-hero-type">Playlist</span>
              <h1 className="sp-hero-title">Coding Focus</h1>
              <p className="sp-hero-desc">The ultimate deep focus mix. 100% true glassmorphism with NCS tracks.</p>
              <div className="sp-hero-stats">Spotify • {NCS_PLAYLIST.length} songs</div>
            </div>
          </div>
        </div>

        <div className="sp-content">
          <div className="sp-action-row">
            <button className="sp-play-big" onClick={togglePlay}>
              {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" style={{ marginLeft: 2 }} />}
            </button>
            <button className="sp-heart-big"><Heart size={28} /></button>
          </div>

          <div className="sp-tracklist">
            <div className="sp-tl-header">
              <span>#</span>
              <span>Title</span>
              <span>Album</span>
              <span><span style={{ fontSize: 13 }}>⏱</span></span>
            </div>
            {NCS_PLAYLIST.map((track, i) => {
              const isCurrent = currentTrack.id === track.id;
              return (
                <div 
                  key={track.id} 
                  className={`sp-tl-row ${isCurrent ? 'active' : ''}`}
                  onClick={() => playTrack(track)}
                >
                  <div className="sp-tl-col sp-tl-num">
                    {isCurrent && isPlaying ? (
                      <div className="sp-eq-anim">
                        <span/><span/><span/><span/>
                      </div>
                    ) : (
                      i + 1
                    )}
                  </div>
                  <div className="sp-tl-col sp-tl-title">
                    <img src={track.coverUrl} alt="" className="sp-tl-cover" />
                    <div>
                      <div className="sp-tl-name">{track.title}</div>
                      <div className="sp-tl-artist">{track.artist}</div>
                    </div>
                  </div>
                  <div className="sp-tl-col sp-tl-album">NCS Release</div>
                  <div className="sp-tl-col sp-tl-time">{track.duration}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Playback Bar */}
      <div className="sp-player">
        <div className="sp-player-left">
          <img src={currentTrack.coverUrl} className="sp-np-cover" alt="Cover" />
          <div className="sp-np-info">
            <div className="sp-np-title">{currentTrack.title}</div>
            <div className="sp-np-artist">{currentTrack.artist}</div>
          </div>
          <button className="sp-np-heart"><Heart size={16} /></button>
        </div>

        <div className="sp-player-center">
          <div className="sp-player-controls">
            <button className="sp-ctrl-btn" onClick={prevTrack}><SkipBack size={18} fill="currentColor" /></button>
            <button className="sp-ctrl-play" onClick={togglePlay}>
              {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" style={{ marginLeft: 2 }}/>}
            </button>
            <button className="sp-ctrl-btn" onClick={nextTrack}><SkipForward size={18} fill="currentColor" /></button>
          </div>
          <div className="sp-player-progress">
            <span className="sp-time">{formatTime(currentTime)}</span>
            <input 
              type="range" 
              className="sp-range sp-progress-bar" 
              min="0" max="1" step="0.001" 
              value={isNaN(progress) ? 0 : progress}
              onChange={(e) => seek(parseFloat(e.target.value))}
              style={{ '--p': `${(isNaN(progress) ? 0 : progress) * 100}%` } as React.CSSProperties}
            />
            <span className="sp-time">{formatTime(duration)}</span>
          </div>
        </div>

        <div className="sp-player-right">
          <Volume2 size={18} color="#b3b3b3" />
          <input 
            type="range" 
            className="sp-range sp-vol-bar" 
            min="0" max="1" step="0.01" 
            value={volume}
            onChange={(e) => setVolumeLevel(parseFloat(e.target.value))}
            style={{ '--p': `${volume * 100}%` } as React.CSSProperties}
          />
        </div>
      </div>
    </div>
  );
}
