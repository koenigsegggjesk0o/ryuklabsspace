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

  // Original Ryuk OS apps & PNG icons (UNTOUCHED)
  const apps: DockApp[] = [
    { id: 'finder', label: 'Finder', iconSrc: '/icons/finder.png' },
    { id: 'safari', label: 'Safari', iconSrc: '/icons/safari.png' },
    { id: 'mail', label: 'Mail', iconSrc: '/icons/mail.png' },
    { id: 'terminal', label: 'Terminal', iconSrc: '/icons/terminal.png' },
    { id: 'photos', label: 'Gallery', iconSrc: '/icons/galery.png' },
    { id: 'messages', label: 'Messages', iconSrc: '/icons/message.png' },
    { id: 'notes', label: 'Notes', iconSrc: '/icons/catatan-keep.png' },
    { id: 'settings', label: 'Settings', iconSrc: '/icons/setting.png' },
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
            {/* Framer separators between app groups */}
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

  // Scale size & Y-pop-up transform matching Framer hover pop-up effect
  const sizeRaw = useTransform(distance, [-150, 0, 150], isMobile ? [40, 40, 40] : [43, 68, 43]);
  const size = useSpring(sizeRaw, { mass: 0.08, stiffness: 200, damping: 14 });

  const yRaw = useTransform(distance, [-150, 0, 150], isMobile ? [0, 0, 0] : [0, -18, 0]);
  const y = useSpring(yRaw, { mass: 0.08, stiffness: 200, damping: 14 });

  return (
    <div className="dock-item-wrapper">
      <AnimatePresence>
        {tooltipVisible && (
          <div className="dock-tooltip-container">
            <motion.div
              className="dock-tooltip"
              initial={{ opacity: 0, y: 6, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.85 }}
              transition={{ duration: 0.15, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              {app.label}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <motion.button
        id={`app-icon-${app.id}`}
        ref={ref}
        className="dock-item"
        style={{ width: size, height: 43 }}
        whileTap={{ scale: 0.88 }}
        onClick={onClick}
        onMouseEnter={() => onHover(app.id)}
        onMouseLeave={() => onHover(null)}
        aria-label={app.label}
      >
        <motion.div
          className="dock-icon-inner"
          style={{ width: size, height: size, y }}
          animate={isBouncing ? {
            y: [0, -18, 0, -8, 0],
            scale: [1, 1.06, 0.95, 1.02, 1],
          } : { scale: 1 }}
          transition={isBouncing ? {
            duration: 0.55,
            ease: [0.33, 1, 0.68, 1],
            times: [0, 0.35, 0.6, 0.8, 1],
          } : { duration: 0.15 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={app.iconSrc} alt={app.label} className="dock-svg-icon" draggable={false} />
        </motion.div>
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

/* Re-export original icons for island/system compatibility */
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
  contact: '/icons/contact-me.png',
};

export function FinderIcon() {
  return <img src={ICON_PATHS.finder} alt="Finder" className="dock-svg-icon" />;
}
export function SafariIcon() {
  return <img src={ICON_PATHS.safari} alt="Safari" className="dock-svg-icon" />;
}
export function MailIcon() {
  return <img src={ICON_PATHS.mail} alt="Mail" className="dock-svg-icon" />;
}
export function TerminalIcon() {
  return <img src={ICON_PATHS.terminal} alt="Terminal" className="dock-svg-icon" />;
}
export function PhotosIcon() {
  return <img src={ICON_PATHS.photos} alt="Photos" className="dock-svg-icon" />;
}
export function SettingsIcon() {
  return <img src={ICON_PATHS.settings} alt="Settings" className="dock-svg-icon" />;
}
export function MessagesIcon() {
  return <img src={ICON_PATHS.messages} alt="Messages" className="dock-svg-icon" />;
}
export function NotesIcon() {
  return <img src={ICON_PATHS.notes} alt="Notes" className="dock-svg-icon" />;
}
export function PaintIcon() {
  return <img src={ICON_PATHS.photos} alt="Paint" className="dock-svg-icon" />;
}
export function TrashIcon() {
  return <img src={ICON_PATHS.notes} alt="Trash" className="dock-svg-icon" />;
}
