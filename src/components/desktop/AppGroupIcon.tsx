'use client';

import React from 'react';
import { motion, useMotionValue, animate } from 'framer-motion';
import './DesktopIcon.css';

export interface GroupItemData {
  id: string;
  isCustom: boolean;
  label: string;
  icon: React.ReactNode;
}

interface AppGroupIconProps {
  id: string;
  label: string;
  position: { top: number; right: number };
  items: GroupItemData[];
  selected?: boolean;
  isJiggleMode?: boolean;
  onClick?: () => void;
  onUpdatePosition?: (dx: number, dy: number) => { deltaX: number; deltaY: number } | void;
}

export default function AppGroupIcon({
  id,
  label,
  position,
  items,
  selected,
  isJiggleMode,
  onClick,
  onUpdatePosition
}: AppGroupIconProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const jiggleDuration = 0.25 + (id.length % 3) * 0.05;

  return (
    <motion.button
      id={id}
      className={`desktop-icon ${selected ? 'selected' : ''} ${isJiggleMode ? 'jiggling' : ''}`}
      style={{ top: position.top, right: position.right, x, y }}
      onClick={(e) => {
        e.stopPropagation();
        if (isJiggleMode) return;
        if (onClick) onClick();
      }}
      drag={isJiggleMode}
      dragMomentum={false}
      onDragEnd={(e: any, info: any) => {
        if (onUpdatePosition) {
          const result = onUpdatePosition(info.offset.x, info.offset.y);
          if (result) {
            const { deltaX, deltaY } = result;
            const currentX = x.get();
            const currentY = y.get();
            x.set(currentX + deltaX);
            y.set(currentY - deltaY);
            animate(x, 0, { type: 'spring', stiffness: 200, damping: 25 });
            animate(y, 0, { type: 'spring', stiffness: 200, damping: 25 });
          } else {
            x.set(0);
            y.set(0);
          }
        }
      }}
      whileDrag={{ scale: 1.15, zIndex: 100, filter: 'drop-shadow(0 15px 15px rgba(0,0,0,0.3))' }}
      animate={isJiggleMode ? { rotate: [-2.5, 2.5, -2.5] } : { rotate: 0 }}
      whileHover={isJiggleMode ? {} : { scale: 1.04, y: -2 }}
      whileTap={isJiggleMode ? {} : { scale: 0.96 }}
      transition={{
        rotate: isJiggleMode
          ? { repeat: Infinity, duration: jiggleDuration, ease: 'linear' }
          : { type: 'spring', stiffness: 400, damping: 20 },
        scale: { type: 'spring', stiffness: 400, damping: 20 },
        y: { type: 'spring', stiffness: 400, damping: 20 },
        x: { type: 'spring', stiffness: 400, damping: 20 }
      }}
    >
      <div 
        className={`app-group-container ${selected ? 'selected' : ''}`}
        style={{
          width: 58,
          height: 58,
          borderRadius: 14,
          backgroundColor: 'rgba(255, 255, 255, 0.2)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.4)',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gridTemplateRows: 'repeat(3, 1fr)',
          gap: 2,
          padding: 6,
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}
      >
        {items.slice(0, 9).map((item, idx) => (
          <div key={item.id} style={{ width: 14, height: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <div style={{ position: 'absolute', transform: 'scale(0.28)', transformOrigin: 'center' }}>
              {item.icon}
            </div>
          </div>
        ))}
      </div>
      <span className={`desktop-icon-label ${selected ? 'selected' : ''}`} style={{ marginTop: 4 }}>
        {label}
      </span>
      {isJiggleMode && (
        <div 
          className="jiggle-delete-badge"
          onClick={(e) => { e.stopPropagation(); document.dispatchEvent(new CustomEvent('delete-app-group', { detail: id })); }}
        >
          ✕
        </div>
      )}
    </motion.button>
  );
}
