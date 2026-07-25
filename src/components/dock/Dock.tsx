'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { useWindowManager } from '@/contexts/WindowManager';
import { playSystemSound } from '@/hooks/useSound';
import './Dock.css';

interface DockApp {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export default function Dock() {
  const { openWindow, windows } = useWindowManager();
  const mouseX = useMotionValue(Infinity);
  const [tooltip, setTooltip] = useState<string | null>(null);
  const [bouncing, setBouncing] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const apps: DockApp[] = [
    { id: 'finder', label: 'Finder', icon: <FinderIcon /> },
    { id: 'safari', label: 'Safari', icon: <SafariIcon /> },
    { id: 'mail', label: 'Mail', icon: <MailIcon /> },
    { id: 'terminal', label: 'Terminal', icon: <TerminalIcon /> },
    { id: 'photos', label: 'Photos', icon: <PhotosIcon /> },
    { id: 'messages', label: 'Messages', icon: <MessagesIcon /> },
    { id: 'notes', label: 'Notes', icon: <NotesIcon /> },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon /> },
  ];

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isMobile) return;
    mouseX.set(e.clientX);
  }, [mouseX, isMobile]);

  const handleMouseLeave = useCallback(() => {
    mouseX.set(Infinity);
    setTooltip(null);
  }, [mouseX]);

  const handleAppClick = useCallback((id: string) => {
    playSystemSound('click');
    setBouncing(id);
    setTimeout(() => {
      openWindow(id);
      setBouncing(null);
    }, 350);
  }, [openWindow]);

  return (
    <div className="dock-wrapper">
      <motion.div
        className="framer-mac-dock"
        initial={{ y: 90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', bounce: 0.2, duration: 0.8 }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {apps.map((app, i) => (
          <React.Fragment key={app.id}>
            {/* Framer-style dock separators */}
            {(i === 3 || i === 7) && <div className="framer-dock-separator" />}
            <DockItem
              app={app}
              mouseX={mouseX}
              isMobile={isMobile}
              isOpen={windows.some(w => w.id === app.id && w.isOpen)}
              isBouncing={bouncing === app.id}
              onHover={isMobile ? () => {} : setTooltip}
              onClick={() => handleAppClick(app.id)}
              tooltipVisible={!isMobile && tooltip === app.id}
            />
          </React.Fragment>
        ))}
      </motion.div>
    </div>
  );
}

function DockItem({
  app, mouseX, isMobile, isOpen, isBouncing, onHover, onClick, tooltipVisible,
}: {
  app: DockApp;
  mouseX: ReturnType<typeof useMotionValue<number>>;
  isMobile: boolean;
  isOpen: boolean;
  isBouncing: boolean;
  onHover: (label: string | null) => void;
  onClick: () => void;
  tooltipVisible: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);

  const distance = useTransform(mouseX, (val: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return 200;
    return val - rect.left - rect.width / 2;
  });

  const sizeRaw = useTransform(distance, [-150, 0, 150], isMobile ? [40, 40, 40] : [44, 64, 44]);
  const size = useSpring(sizeRaw, { mass: 0.08, stiffness: 180, damping: 14 });

  return (
    <div className="dock-item-wrapper">
      <AnimatePresence>
        {tooltipVisible && (
          <motion.div
            className="dock-tooltip"
            initial={{ opacity: 0, y: 6, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.85 }}
            transition={{ duration: 0.15, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            {app.label}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        id={`app-icon-${app.id}`}
        ref={ref}
        className={`dock-item ${isBouncing ? 'bouncing' : ''}`}
        style={{ width: size, height: size }}
        whileTap={{ scale: 0.9 }}
        onClick={onClick}
        onMouseEnter={() => onHover(app.id)}
        onMouseLeave={() => onHover(null)}
        aria-label={app.label}
      >
        <div className="dock-icon-inner">{app.icon}</div>
      </motion.button>
      {isOpen && (
        <motion.div
          className="dock-indicator"
          layoutId={`indicator-${app.id}`}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      )}
    </div>
  );
}

/* ===== CUSTOM PNG APP ICONS ===== */

export const ICON_PATHS: Record<string, string> = {
  finder: '/icons/finder.png',
  safari: '/icons/safari.png',
  mail: '/icons/mail.png',
  terminal: '/icons/terminal.png',
  photos: '/icons/galery.png',
  settings: '/icons/setting.png',
  messages: '/icons/message.png',
  notes: '/icons/catatan-keep.png',
  folder: '/icons/folder.png',
  github: '/icons/github.png',
  trash: '/icons/trash.png',
};

function AppIcon({ src, alt }: { src: string; alt: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className="dock-svg-icon" draggable={false} />
  );
}

export function FinderIcon() {
  return <AppIcon src={ICON_PATHS.finder} alt="Finder" />;
}

export function SafariIcon() {
  return <AppIcon src={ICON_PATHS.safari} alt="Safari" />;
}

export function MailIcon() {
  return <AppIcon src={ICON_PATHS.mail} alt="Mail" />;
}

export function TerminalIcon() {
  return <AppIcon src={ICON_PATHS.terminal} alt="Terminal" />;
}

export function PhotosIcon() {
  return <AppIcon src={ICON_PATHS.photos} alt="Photos" />;
}

export function SettingsIcon() {
  return <AppIcon src={ICON_PATHS.settings} alt="Settings" />;
}

export function MessagesIcon() {
  return <AppIcon src={ICON_PATHS.messages} alt="Messages" />;
}

export function NotesIcon() {
  return <AppIcon src={ICON_PATHS.notes} alt="Notes" />;
}

export function PaintIcon() {
  return (
    <div style={{ width: '85%', height: '85%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg viewBox="0 0 48 48" width="100%" height="100%" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }}>
        <ellipse cx="24" cy="25" rx="18" ry="16" fill="#e8c9a0" stroke="#8b6e4e" strokeWidth="2"/>
        <ellipse cx="24" cy="31" rx="5" ry="4" fill="#f5f5f7" stroke="#8b6e4e" strokeWidth="1.5"/>
        <circle cx="14" cy="18" r="4" fill="#ff3b30"/>
        <circle cx="24" cy="14" r="3.5" fill="#007aff"/>
        <circle cx="33" cy="18" r="3.5" fill="#34c759"/>
        <circle cx="15" cy="28" r="3" fill="#ffcc00"/>
        <circle cx="34" cy="27" r="3" fill="#af52de"/>
        <rect x="33" y="4" width="4" height="18" rx="2" fill="#c4956a" stroke="#8b6e4e" strokeWidth="1" transform="rotate(25 35 13)"/>
        <rect x="33" y="4" width="4" height="5" rx="1" fill="#555" transform="rotate(25 35 13)"/>
      </svg>
    </div>
  );
}

export function TrashIcon() {
  return (
    <div style={{ width: '85%', height: '85%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg viewBox="0 0 48 48" width="100%" height="100%" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }}>
        <rect x="10" y="9" width="28" height="4" rx="1.5" fill="#b0b0b8" stroke="#7a7a82" strokeWidth="1"/>
        <rect x="19" y="6" width="10" height="4" rx="2" fill="#b0b0b8" stroke="#7a7a82" strokeWidth="1"/>
        <path d="M12 13 L14 42 L34 42 L36 13 Z" fill="#c8c8cf" stroke="#7a7a82" strokeWidth="1"/>
        <line x1="19" y1="18" x2="19" y2="37" stroke="#a0a0a6" strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="24" y1="18" x2="24" y2="37" stroke="#a0a0a6" strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="29" y1="18" x2="29" y2="37" stroke="#a0a0a6" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    </div>
  );
}
