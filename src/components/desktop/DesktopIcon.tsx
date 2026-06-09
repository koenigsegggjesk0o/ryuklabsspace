'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { playSystemSound } from '@/hooks/useSound';
import './DesktopIcon.css';

interface DesktopIconProps {
  id: string;
  label: string;
  icon: React.ReactNode;
  position: { top: number; right: number };
  selected?: boolean;
  isJiggleMode?: boolean;
  isGroupSelected?: boolean; // true when this icon is part of a multi-select group
  onEnterJiggleMode?: () => void;
  onIconDragStart?: (id: string, e: React.PointerEvent) => void;
  onDoubleClick?: () => void;
  onClick?: () => void;
  onContextMenu?: (e: React.MouseEvent) => void;
  href?: string;
}

export default function DesktopIcon({
  id, label, icon, position, selected, isJiggleMode, isGroupSelected,
  onEnterJiggleMode, onIconDragStart, onDoubleClick, onClick, onContextMenu, href
}: DesktopIconProps) {
  const longPressTimer = React.useRef<NodeJS.Timeout | null>(null);
  const didDragRef = React.useRef(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    didDragRef.current = false;

    // Case 1: Jiggle mode → always drag
    if (isJiggleMode && onIconDragStart) {
      e.preventDefault();
      e.stopPropagation();
      didDragRef.current = true;
      onIconDragStart(id, e);
      return;
    }

    // Case 2: Normal mode, but this icon is part of a multi-select group → drag the group
    if (isGroupSelected && onIconDragStart) {
      e.preventDefault();
      e.stopPropagation();
      didDragRef.current = true;
      onIconDragStart(id, e);
      return;
    }

    // Case 3: Normal mode, single icon → long press to enter jiggle
    longPressTimer.current = setTimeout(() => {
      playSystemSound('boot-pop');
      if (onEnterJiggleMode) onEnterJiggleMode();
    }, 800);
  };

  const handlePointerUp = () => {
    if (longPressTimer.current) { clearTimeout(longPressTimer.current); longPressTimer.current = null; }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // If we just finished a drag, swallow the click
    if (didDragRef.current) { didDragRef.current = false; return; }
    if (isJiggleMode) { e.preventDefault(); return; }
    playSystemSound('click');
    if (href) {
      window.open(href, '_blank', 'noopener,noreferrer');
    } else if (onClick) {
      onClick();
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onContextMenu) onContextMenu(e);
  };

  const jiggleDuration = 0.25 + (id.length % 3) * 0.05;

  return (
    <motion.div
      id={id}
      className={`desktop-icon ${selected ? 'selected' : ''} ${isJiggleMode ? 'jiggling' : ''}`}
      style={{ top: position.top, right: position.right }}
      /* ===== KILL ALL HTML5 DRAG ===== */
      draggable={false}
      onDragStart={(e) => e.preventDefault()}
      /* ===== PURE POINTER EVENTS ===== */
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onDoubleClick={onDoubleClick}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      /* ===== FRAMER MOTION: jiggle animation ONLY (NO drag) ===== */
      animate={isJiggleMode ? { rotate: [-2.5, 2.5, -2.5] } : { rotate: 0 }}
      whileHover={isJiggleMode ? {} : { scale: 1.04, y: -2 }}
      whileTap={isJiggleMode ? {} : { scale: 0.96 }}
      transition={{
        rotate: isJiggleMode
          ? { repeat: Infinity, duration: jiggleDuration, ease: 'linear' }
          : { type: 'spring', stiffness: 400, damping: 20 },
        scale: { type: 'spring', stiffness: 400, damping: 20 },
        y: { type: 'spring', stiffness: 400, damping: 20 },
      }}
    >
      <div className={`desktop-icon-image ${selected ? 'selected' : ''}`}>
        {icon}
      </div>
      <span className={`desktop-icon-label ${selected ? 'selected' : ''}`}>
        {label}
      </span>
      {isJiggleMode && id.startsWith('folder-') && (
        <div
          className="jiggle-delete-badge"
          onClick={(e) => { e.stopPropagation(); document.dispatchEvent(new CustomEvent('delete-custom-folder', { detail: id })); }}
        >
          ✕
        </div>
      )}
    </motion.div>
  );
}

/* Desktop folder icon */
export function FolderIconSVG() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/icons/folder.png" alt="Folder" width={58} height={48} style={{ objectFit: 'contain' }} draggable={false} />
  );
}

/* Summer.exe icon */
export function SummerExeIconSVG() {
  const base64Image = "data:image/webp;base64,UklGRvADAABXRUJQVlA4WAoAAAAQAAAAPwAASQAAQUxQSNgAAAANgFvbtmpln/MEj1xzCiCjADqgAbpw1xpogQKo4EfEkLu7wz0b+XoPkjEiYgLwNxSNxlglWjRVFnYMvkoUTLZOhVVQGxpTjQNzBbUqfCXiFGECY1UkEhgCPAsG8sZ050zoZ2046MKmmpfiQgXphhCDwbEI+rUp3b0UOoFiceSxfm5DzQuQKJC+KUgvBMRAwq1A0MqW5Pxa6ANIMDt617K8ngQvQJYS6RscExDCswAQevp3OiU4SKwcReIAaiWIw+0nRictPWAxQ2ECFh0ugVAMgMAjUS5dFAdWUDgg8gIAANAQAJ0BKkAASgA+kUibS6WkoiGjWAo4sBIJQBq2uBefdh2ggwG2i8wHkS+pTeGvQv8tn2X6yj0bSKf8n+TNkHLK0vrR35n+4BugH6gJ2SGYyKtDa+qRM93LdBzdAcBdTspvBlwZj9b1CGVgB0oK8gRz08P5Wqpysq9/7VYPgLl5zWOd8pYZ6f/ORDz2cdagAP6e5CcqufGFGJRoBbel4mh36XFUELOcGuL9xQaImWK+103iY+fQFClGRKbZCm6F2dt1c8AdfmDNHRGMu4apMyJQPdiJE3Reqf7OPPCv52Uj/gFOQ+Ss8/hfF8cSSwikIMHrvPhQqDcLxhZREWkwFZFdwc4bW/t8YdmTl7P7/sYy6rW7ngxaPxxqTLcTlm9l+TV6ncZesV4GemCAJ8hoo0fA5OOP1rWNjVMwl0cpoF/RRA47amvJjzApaUIvHPyGoTSldN+B5KZrKlqWh5shfun2ucqTdCXZUycSgc9d/aFLz+1vthDz/eKucHYV8Cm40KfRb8e10ZGlHFRftaPE04X/yd3Z8+uV7zaVF3SaItaKwf+lG3FP+bhNk4wY2O7enpsmsm7LdQHHFPq6w9twqBNW3G56XiI90KK6Kw4e/mVKuP+TFQs9Oh7fwQT1i7UD0PMA1FRmXFJ/qGvnb0zn/+BP+m1ARu+fHmJU+lWuFVx5uvzBuphwwHoYGQ3bF3HvovkEn53xOe/rSBHyCg4J3qA1dMIYlseKjDMw+nBsNLfkwg3xd7+zYBhZCIS1Arkcr67X2bd2LZ63Y++8f92Rn6P+f+uH+eb3kc0/yannqy2S/XY/58fGzlraKayPzJn09hHn3Mu0kWqW0jccFHRFfO3Kc/8CLwk/NP/4luwnBKIbOLQ2PeItcUZ7rsXXqPlEMFmuUAdNQzTB6XWuOlPlSdNkL5BXAN+DNDT0irH9nIT6WToMkqc/ubGH73TcW67H5USrpC1XTdH0HB1DpXP5/Hu8fZSKDYGItZ+0/Arp/g+AAAA=";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={base64Image} alt="Summer.exe" width={58} height={48} style={{ objectFit: 'contain', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }} draggable={false} />
  );
}

/* Paint Icon — clean macOS-style rounded palette */
export function PaintIconSVG() {
  return (
    <svg viewBox="0 0 48 48" width="58" height="48" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }}>
      {/* Palette body */}
      <ellipse cx="24" cy="25" rx="18" ry="16" fill="#e8c9a0" stroke="#8b6e4e" strokeWidth="2"/>
      {/* Thumb hole */}
      <ellipse cx="24" cy="31" rx="5" ry="4" fill="#f5f5f7" stroke="#8b6e4e" strokeWidth="1.5"/>
      {/* Paint blobs */}
      <circle cx="14" cy="18" r="4" fill="#ff3b30"/>
      <circle cx="24" cy="14" r="3.5" fill="#007aff"/>
      <circle cx="33" cy="18" r="3.5" fill="#34c759"/>
      <circle cx="15" cy="28" r="3" fill="#ffcc00"/>
      <circle cx="34" cy="27" r="3" fill="#af52de"/>
      {/* Brush handle */}
      <rect x="33" y="4" width="4" height="18" rx="2" fill="#c4956a" stroke="#8b6e4e" strokeWidth="1" transform="rotate(25 35 13)"/>
      <rect x="33" y="4" width="4" height="5" rx="1" fill="#555" transform="rotate(25 35 13)"/>
    </svg>
  );
}

/* Trash Icon — clean macOS-style trash can */
export function TrashIconSVG() {
  return (
    <svg viewBox="0 0 48 48" width="58" height="48" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }}>
      {/* Lid */}
      <rect x="10" y="9" width="28" height="4" rx="1.5" fill="#b0b0b8" stroke="#7a7a82" strokeWidth="1"/>
      <rect x="19" y="6" width="10" height="4" rx="2" fill="#b0b0b8" stroke="#7a7a82" strokeWidth="1"/>
      {/* Body */}
      <path d="M12 13 L14 42 L34 42 L36 13 Z" fill="#c8c8cf" stroke="#7a7a82" strokeWidth="1"/>
      {/* Rib lines */}
      <line x1="19" y1="18" x2="19" y2="37" stroke="#a0a0a6" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="24" y1="18" x2="24" y2="37" stroke="#a0a0a6" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="29" y1="18" x2="29" y2="37" stroke="#a0a0a6" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

/* Services Icon */
export function ServicesIconSVG() {
  return (
    <svg viewBox="0 0 48 48" width="58" height="48" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }}>
      <rect x="6" y="6" width="36" height="36" rx="8" fill="url(#services-grad)" stroke="#10b981" strokeWidth="2" />
      <defs>
        <linearGradient id="services-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
      </defs>
      <path d="M26 12L14 26H24L22 36L34 22H24L26 12Z" fill="#10b981" />
    </svg>
  );
}

/* Contact Icon */
export function ContactIconSVG() {
  return (
    <svg viewBox="0 0 48 48" width="58" height="48" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }}>
      <rect x="6" y="6" width="36" height="36" rx="18" fill="#000" stroke="#333" strokeWidth="2" />
      <path d="M16 16h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H16c-1.1 0-2-.9-2-2V18c0-1.1.9-2 2-2z" fill="none" stroke="#fff" strokeWidth="2" />
      <polyline points="34,18 24,25 14,18" fill="none" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}
