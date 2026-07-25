'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { useWindowManager } from '@/contexts/WindowManager';
import { playSystemSound } from '@/hooks/useSound';
import './Dock.css';

interface DockApp {
  id: string;
  label: string;
  iconSrc: string;
  isExternalLink?: string;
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

  // Exact 10 icons from Framer HTML source provided by user
  const apps: DockApp[] = [
    {
      id: 'finder',
      label: 'Finder',
      iconSrc: 'https://framerusercontent.com/images/rDeqMZicdpAyUppHi4l9IAwVCo.webp?width=450&height=450',
    },
    {
      id: 'safari',
      label: 'Safari',
      iconSrc: 'https://framerusercontent.com/images/Peo3E6yp2PhDHXMPDOSMugt78.png?width=500&height=500',
    },
    {
      id: 'services',
      label: 'Services',
      iconSrc: 'https://framerusercontent.com/images/Wbt9CoZH8LdcHb8MIqdc7drYpQo.webp?width=450&height=450',
    },
    {
      id: 'terminal',
      label: 'Terminal',
      iconSrc: 'https://framerusercontent.com/images/dLVawmxEVfscpsUimo29Wb0Is.png?width=500&height=500',
    },
    {
      id: 'notes',
      label: 'Blog & Notes',
      iconSrc: 'https://framerusercontent.com/images/oWOS4mf3c9W52EcTYe31cdvjmcE.png?width=450&height=450',
    },
    {
      id: 'photos',
      label: 'Photos',
      iconSrc: 'https://framerusercontent.com/images/5QvFoCfjc6GEREbIIJ2439IHIw.png?width=500&height=500',
    },
    {
      id: 'messages',
      label: 'Messages',
      iconSrc: 'https://framerusercontent.com/images/bKf3T24YcYytv1deUSn1wIjgd4.png?width=500&height=500',
    },
    {
      id: 'mail',
      label: 'Mail & Contact',
      iconSrc: 'https://framerusercontent.com/images/aAjPFIizTkXYdfPHXNd93H1GMos.png?width=500&height=500',
    },
    {
      id: 'settings',
      label: 'Settings',
      iconSrc: 'https://framerusercontent.com/images/gZqH3ikbEaYvzUyOfRRzJlHqkOo.png?width=500&height=500',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      iconSrc: 'https://framerusercontent.com/images/1b5KTFwnbTNmlvQZxvDukzu6bc.webp?width=450&height=450',
      isExternalLink: 'https://www.linkedin.com',
    },
  ];

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isMobile) return;
    mouseX.set(e.clientX);
  }, [mouseX, isMobile]);

  const handleMouseLeave = useCallback(() => {
    mouseX.set(Infinity);
    setTooltip(null);
  }, [mouseX]);

  const handleAppClick = useCallback((app: DockApp) => {
    playSystemSound('click');
    setBouncing(app.id);
    setTimeout(() => {
      if (app.isExternalLink) {
        window.open(app.isExternalLink, '_blank');
      } else {
        openWindow(app.id);
      }
      setBouncing(null);
    }, 300);
  }, [openWindow]);

  return (
    <div className="dock-wrapper">
      <motion.div
        className="framer-mac-dock"
        initial={{ y: 90, opacity: 0.001 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', bounce: 0.2, duration: 0.8 }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {apps.map((app, i) => (
          <React.Fragment key={app.id}>
            {/* Framer separators after index 2 and index 6 (3 | 4 | 3 icon groups) */}
            {(i === 3 || i === 7) && <div className="framer-dock-separator" />}
            <DockItem
              app={app}
              mouseX={mouseX}
              isMobile={isMobile}
              isOpen={windows.some(w => w.id === app.id && w.isOpen)}
              isBouncing={bouncing === app.id}
              onHover={isMobile ? () => {} : setTooltip}
              onClick={() => handleAppClick(app)}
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

  const sizeRaw = useTransform(distance, [-150, 0, 150], isMobile ? [36, 36, 36] : [43, 62, 43]);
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
        <div className="dock-icon-inner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={app.iconSrc} alt={app.label} className="dock-framer-img" draggable={false} />
        </div>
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

export const ICON_PATHS: Record<string, string> = {
  finder: 'https://framerusercontent.com/images/rDeqMZicdpAyUppHi4l9IAwVCo.webp?width=450&height=450',
  safari: 'https://framerusercontent.com/images/Peo3E6yp2PhDHXMPDOSMugt78.png?width=500&height=500',
  mail: 'https://framerusercontent.com/images/aAjPFIizTkXYdfPHXNd93H1GMos.png?width=500&height=500',
  terminal: 'https://framerusercontent.com/images/dLVawmxEVfscpsUimo29Wb0Is.png?width=500&height=500',
  photos: 'https://framerusercontent.com/images/5QvFoCfjc6GEREbIIJ2439IHIw.png?width=500&height=500',
  settings: 'https://framerusercontent.com/images/gZqH3ikbEaYvzUyOfRRzJlHqkOo.png?width=500&height=500',
  messages: 'https://framerusercontent.com/images/bKf3T24YcYytv1deUSn1wIjgd4.png?width=500&height=500',
  notes: 'https://framerusercontent.com/images/oWOS4mf3c9W52EcTYe31cdvjmcE.png?width=450&height=450',
};

export function FinderIcon() {
  return <img src={ICON_PATHS.finder} alt="Finder" className="dock-framer-img" />;
}
export function SafariIcon() {
  return <img src={ICON_PATHS.safari} alt="Safari" className="dock-framer-img" />;
}
export function MailIcon() {
  return <img src={ICON_PATHS.mail} alt="Mail" className="dock-framer-img" />;
}
export function TerminalIcon() {
  return <img src={ICON_PATHS.terminal} alt="Terminal" className="dock-framer-img" />;
}
export function PhotosIcon() {
  return <img src={ICON_PATHS.photos} alt="Photos" className="dock-framer-img" />;
}
export function SettingsIcon() {
  return <img src={ICON_PATHS.settings} alt="Settings" className="dock-framer-img" />;
}
export function MessagesIcon() {
  return <img src={ICON_PATHS.messages} alt="Messages" className="dock-framer-img" />;
}
export function NotesIcon() {
  return <img src={ICON_PATHS.notes} alt="Notes" className="dock-framer-img" />;
}
export function PaintIcon() {
  return <img src={ICON_PATHS.photos} alt="Paint" className="dock-framer-img" />;
}
export function TrashIcon() {
  return <img src={ICON_PATHS.notes} alt="Trash" className="dock-framer-img" />;
}
