'use client';

import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { WindowState } from '@/types';
import { playSystemSound } from '@/hooks/useSound';

interface WindowManagerContextType {
  windows: WindowState[];
  activeWindowId: string | null;
  theme: 'light' | 'dark';
  openWindow: (id: string) => void;
  closeWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  updateWindowPosition: (id: string, position: { x: number; y: number }) => void;
  updateWindowSize: (id: string, size: { width: number; height: number }) => void;
  isWindowOpen: (id: string) => boolean;
  isWindowMinimized: (id: string) => boolean;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
}

const APP_DEFAULTS: Record<string, { title: string; icon: string; size: { width: number; height: number }; minSize: { width: number; height: number } }> = {
  finder: {
    title: 'Finder',
    icon: '📁',
    size: { width: 820, height: 540 },
    minSize: { width: 600, height: 400 },
  },
  terminal: {
    title: 'Terminal',
    icon: '⬛',
    size: { width: 680, height: 440 },
    minSize: { width: 480, height: 300 },
  },
  settings: {
    title: 'System Settings',
    icon: '⚙️',
    size: { width: 780, height: 540 },
    minSize: { width: 640, height: 420 },
  },
  services: {
    title: 'n8n Services',
    icon: '⚡',
    size: { width: 840, height: 600 },
    minSize: { width: 600, height: 400 },
  },
  contact: {
    title: 'Contact Me',
    icon: '🤝',
    size: { width: 600, height: 500 },
    minSize: { width: 400, height: 350 },
  },
  safari: {
    title: 'Safari',
    icon: '🧭',
    size: { width: 860, height: 580 },
    minSize: { width: 600, height: 400 },
  },
  mail: {
    title: 'Mail',
    icon: '✉️',
    size: { width: 680, height: 500 },
    minSize: { width: 500, height: 380 },
  },
  photos: {
    title: 'Photos',
    icon: '🖼️',
    size: { width: 760, height: 520 },
    minSize: { width: 560, height: 400 },
  },
  messages: {
    title: 'Messages',
    icon: '💬',
    size: { width: 780, height: 520 },
    minSize: { width: 600, height: 400 },
  },
  remote: {
    title: 'Remote PKL',
    icon: '📱',
    size: { width: 380, height: 520 },
    minSize: { width: 300, height: 380 },
  },
  pkl: {
    title: 'PKL',
    icon: '🎓',
    size: { width: 940, height: 640 },
    minSize: { width: 560, height: 380 },
  },
  notes: {
    title: 'Notes',
    icon: '📝',
    size: { width: 760, height: 520 },
    minSize: { width: 560, height: 400 },
  },
  paint: {
    title: 'Paint 8-Bit',
    icon: '🎨',
    size: { width: 800, height: 580 },
    minSize: { width: 680, height: 480 },
  },
  trash: {
    title: 'Trash Bin',
    icon: '🗑️',
    size: { width: 600, height: 420 },
    minSize: { width: 460, height: 320 },
  },
};

const WindowManagerContext = createContext<WindowManagerContextType | null>(null);

export function WindowManagerProvider({ children }: { children: React.ReactNode }) {
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [theme, setThemeState] = useState<'light' | 'dark'>('light');
  const zIndexCounter = useRef(100);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const getNextZIndex = useCallback(() => {
    zIndexCounter.current += 1;
    return zIndexCounter.current;
  }, []);

  // Responsive: clamp window size to viewport, and on mobile go full-screen
  const getResponsiveSize = useCallback((defaultSize: { width: number; height: number }) => {
    const screenW = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const screenH = typeof window !== 'undefined' ? window.innerHeight : 900;
    const isMobile = screenW <= 768;
    const menubarH = 28;

    if (isMobile) {
      return { width: screenW, height: screenH - menubarH };
    }

    // Desktop: clamp to 90% of viewport but don't exceed default
    return {
      width: Math.min(defaultSize.width, Math.floor(screenW * 0.9)),
      height: Math.min(defaultSize.height, Math.floor((screenH - menubarH) * 0.85)),
    };
  }, []);

  const getCenteredPosition = useCallback((size: { width: number; height: number }) => {
    const screenW = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const screenH = typeof window !== 'undefined' ? window.innerHeight : 900;
    const isMobile = screenW <= 768;
    const menubarH = 28;

    if (isMobile) {
      return { x: 0, y: menubarH };
    }

    const offsetX = (Math.random() - 0.5) * 60;
    const offsetY = (Math.random() - 0.5) * 40;
    return {
      x: Math.max(0, (screenW - size.width) / 2 + offsetX),
      y: Math.max(menubarH, (screenH - size.height) / 2 + offsetY),
    };
  }, []);

  const openWindow = useCallback((id: string) => {
    playSystemSound('open');
    // Capture the bounding rect of the original icon if it exists
    let originRect: { x: number; y: number; width: number; height: number } | undefined;
    if (typeof document !== 'undefined') {
      const el = document.getElementById(`app-icon-${id}`);
      if (el) {
        const rect = el.getBoundingClientRect();
        originRect = { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
      }
    }

    setWindows(prev => {
      const existing = prev.find(w => w.id === id);
      if (existing) {
        // If exists and minimized, restore it
        if (existing.isMinimized) {
          const zIndex = getNextZIndex();
          return prev.map(w =>
            w.id === id ? { ...w, isMinimized: false, isOpen: true, zIndex, originRect: originRect || w.originRect } : w
          );
        }
        // If exists and open, just focus it
        if (existing.isOpen) {
          const zIndex = getNextZIndex();
          return prev.map(w =>
            w.id === id ? { ...w, zIndex } : w
          );
        }
        // If closed, re-open
        const zIndex = getNextZIndex();
        const defaults = APP_DEFAULTS[id];
        const responsiveSize = getResponsiveSize(defaults?.size || existing.size);
        return prev.map(w =>
          w.id === id ? { ...w, isOpen: true, isMinimized: false, zIndex, size: responsiveSize, position: getCenteredPosition(responsiveSize), originRect } : w
        );
      }

      // Create new window
      const defaults = APP_DEFAULTS[id];
      if (!defaults) return prev;

      const zIndex = getNextZIndex();
      const responsiveSize = getResponsiveSize(defaults.size);
      const newWindow: WindowState = {
        id,
        title: defaults.title,
        icon: defaults.icon,
        isOpen: true,
        isMinimized: false,
        isMaximized: false,
        position: getCenteredPosition(responsiveSize),
        size: responsiveSize,
        minSize: defaults.minSize,
        zIndex,
        originRect,
      };
      return [...prev, newWindow];
    });
    setActiveWindowId(id);
  }, [getNextZIndex, getCenteredPosition, getResponsiveSize]);

  const closeWindow = useCallback((id: string) => {
    playSystemSound('close');
    // Refresh origin bounds before closing to reverse animation perfectly
    let originRect: { x: number; y: number; width: number; height: number } | undefined;
    if (typeof document !== 'undefined') {
      const el = document.getElementById(`app-icon-${id}`);
      if (el) {
        const rect = el.getBoundingClientRect();
        originRect = { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
      }
    }

    setWindows(prev =>
      prev.map(w => (w.id === id ? { ...w, isOpen: false, isMaximized: false, originRect: originRect || w.originRect } : w))
    );
    setActiveWindowId(prev => (prev === id ? null : prev));
  }, []);

  const minimizeWindow = useCallback((id: string) => {
    playSystemSound('minimize');
    // Refresh origin bounds before minimizing to suck it into the exact icon position
    let originRect: { x: number; y: number; width: number; height: number } | undefined;
    if (typeof document !== 'undefined') {
      const el = document.getElementById(`app-icon-${id}`);
      if (el) {
        const rect = el.getBoundingClientRect();
        originRect = { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
      }
    }

    setWindows(prev =>
      prev.map(w => (w.id === id ? { ...w, isMinimized: true, originRect: originRect || w.originRect } : w))
    );
    setActiveWindowId(prev => (prev === id ? null : prev));
  }, []);

  const maximizeWindow = useCallback((id: string) => {
    setWindows(prev =>
      prev.map(w => {
        if (w.id !== id) return w;
        if (w.isMaximized) {
          playSystemSound('minimize'); // sliding down sounds nice for restore
          return { ...w, isMaximized: false };
        }
        playSystemSound('maximize'); // sliding up
        return { ...w, isMaximized: true };
      })
    );
  }, []);

  const focusWindow = useCallback((id: string) => {
    const zIndex = getNextZIndex();
    setWindows(prev =>
      prev.map(w => (w.id === id ? { ...w, zIndex } : w))
    );
    setActiveWindowId(id);
  }, [getNextZIndex]);

  const updateWindowPosition = useCallback((id: string, position: { x: number; y: number }) => {
    setWindows(prev =>
      prev.map(w => (w.id === id ? { ...w, position } : w))
    );
  }, []);

  const updateWindowSize = useCallback((id: string, size: { width: number; height: number }) => {
    setWindows(prev =>
      prev.map(w => (w.id === id ? { ...w, size } : w))
    );
  }, []);

  const isWindowOpen = useCallback((id: string) => {
    const w = windows.find(w => w.id === id);
    return w ? w.isOpen && !w.isMinimized : false;
  }, [windows]);

  const isWindowMinimized = useCallback((id: string) => {
    const w = windows.find(w => w.id === id);
    return w ? w.isMinimized : false;
  }, [windows]);

  const toggleTheme = useCallback(() => {
    setThemeState(prev => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const setTheme = useCallback((t: 'light' | 'dark') => {
    setThemeState(t);
  }, []);

  return (
    <WindowManagerContext.Provider
      value={{
        windows,
        activeWindowId,
        theme,
        openWindow,
        closeWindow,
        minimizeWindow,
        maximizeWindow,
        focusWindow,
        updateWindowPosition,
        updateWindowSize,
        isWindowOpen,
        isWindowMinimized,
        toggleTheme,
        setTheme,
      }}
    >
      {children}
    </WindowManagerContext.Provider>
  );
}

export function useWindowManager() {
  const ctx = useContext(WindowManagerContext);
  if (!ctx) throw new Error('useWindowManager must be used within WindowManagerProvider');
  return ctx;
}
