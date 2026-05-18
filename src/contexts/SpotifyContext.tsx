'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

export interface Track {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  audioUrl: string;
  duration: string; // Display duration (e.g., "3:45")
}

export const NCS_PLAYLIST: Track[] = [
  {
    id: '1',
    title: 'On & On',
    artist: 'Cartoon (feat. Daniel Levi)',
    coverUrl: 'https://i.ytimg.com/vi/K4DyBUG242c/maxresdefault.jpg',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    duration: '3:28',
  },
  {
    id: '2',
    title: 'Heroes Tonight',
    artist: 'Janji (feat. Johnning)',
    coverUrl: 'https://i.ytimg.com/vi/3nQNiWdeH2Q/maxresdefault.jpg',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    duration: '3:28',
  },
  {
    id: '3',
    title: 'Mortals',
    artist: 'Warriyo (feat. Laura Brehm)',
    coverUrl: 'https://i.ytimg.com/vi/yJg-Y5byMMw/maxresdefault.jpg',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    duration: '3:50',
  },
  {
    id: '4',
    title: 'Superhero',
    artist: 'Unknown Brain (feat. Chris Linton)',
    coverUrl: 'https://i.ytimg.com/vi/LHvYrn3FAgI/maxresdefault.jpg',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    duration: '3:01',
  },
];

interface SpotifyContextType {
  currentTrack: Track;
  isPlaying: boolean;
  progress: number;
  currentTime: number;
  duration: number;
  volume: number;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seek: (percent: number) => void;
  setVolumeLevel: (val: number) => void;
  playTrack: (track: Track) => void;
}

const SpotifyContext = createContext<SpotifyContextType | undefined>(undefined);

export function SpotifyProvider({ children }: { children: React.ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<Track>(NCS_PLAYLIST[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(currentTrack.audioUrl);
    audioRef.current.volume = volume;

    const audio = audioRef.current;

    const updateProgress = () => {
      setCurrentTime(audio.currentTime);
      setProgress(audio.currentTime / audio.duration);
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const handleEnded = () => {
      nextTrack();
    };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    if (isPlaying) {
      audio.play().catch(e => console.log('Audio play failed:', e));
    }

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentTrack]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.log('Audio play failed:', e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    const currentIndex = NCS_PLAYLIST.findIndex(t => t.id === currentTrack.id);
    const nextIndex = (currentIndex + 1) % NCS_PLAYLIST.length;
    setCurrentTrack(NCS_PLAYLIST[nextIndex]);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    const currentIndex = NCS_PLAYLIST.findIndex(t => t.id === currentTrack.id);
    const prevIndex = (currentIndex - 1 + NCS_PLAYLIST.length) % NCS_PLAYLIST.length;
    setCurrentTrack(NCS_PLAYLIST[prevIndex]);
    setIsPlaying(true);
  };

  const seek = (percent: number) => {
    if (audioRef.current) {
      const time = percent * audioRef.current.duration;
      audioRef.current.currentTime = time;
      setProgress(percent);
      setCurrentTime(time);
    }
  };

  const setVolumeLevel = (val: number) => setVolume(val);

  const playTrack = (track: Track) => {
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  return (
    <SpotifyContext.Provider
      value={{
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
      }}
    >
      {children}
    </SpotifyContext.Provider>
  );
}

export function useSpotify() {
  const context = useContext(SpotifyContext);
  if (context === undefined) {
    throw new Error('useSpotify must be used within a SpotifyProvider');
  }
  return context;
}
