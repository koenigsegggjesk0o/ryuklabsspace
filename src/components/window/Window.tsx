'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useDragControls, useReducedMotion } from 'framer-motion';
import { useWindowManager } from '@/contexts/WindowManager';
import './Window.css';

interface WindowProps {
  id: string;
  children: React.ReactNode;
  hideTrafficLights?: boolean;
  className?: string;
}

// ─── Spring Configs ──────────────────────────────────────
// All properties (x, y, width, height, scale, borderRadius, opacity)
// share the SAME spring so everything moves together — zero desync.
const SPRING_OPEN = {
  type: 'spring' as const, stiffness: 260, damping: 28, mass: 0.8,
};
const SPRING_MINIMIZE = {
  type: 'spring' as const, stiffness: 150, damping: 18, mass: 0.6,
};
const SPRING_MAXIMIZE = {
  type: 'spring' as const, stiffness: 220, damping: 26, mass: 0.9,
};
const SPRING_CLOSE = {
  type: 'spring' as const, stiffness: 200, damping: 25, mass: 0.8,
};
const SPRING_DRAG = {
  type: 'spring' as const, stiffness: 2000, damping: 80, mass: 0.05,
};
const SPRING_NORMAL = {
  type: 'spring' as const, stiffness: 260, damping: 26, mass: 0.85,
};

const MENUBAR_H = 28;
const DOCK_H = 0; // Windows go fullscreen behind dock

export default function Window({ id, children, hideTrafficLights, className }: WindowProps) {
  const {
    windows, activeWindowId,
    closeWindow, minimizeWindow, maximizeWindow,
    focusWindow, updateWindowPosition,
  } = useWindowManager();

  const windowState = windows.find(w => w.id === id);
  const windowRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();
  const [isHoveringTrafficLights, setIsHoveringTrafficLights] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  // Force prefersReducedMotion to false to ensure beautiful spring animations on both old and new PCs
  const prefersReducedMotion = false; // useReducedMotion();
  const [viewport, setViewport] = useState({ width: 1000, height: 800 });
  const [isMobile, setIsMobile] = useState(false);
  const prevMaxRef = useRef(false);

  useEffect(() => {
    const updateSize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
      setIsMobile(window.innerWidth <= 768);
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const isOpen = windowState && windowState.isOpen;
  const isMinimized = windowState?.isMinimized || false;
  const isFocused = activeWindowId === id;
  const position = windowState?.position || { x: 0, y: 0 };
  const size = windowState?.size || { width: 800, height: 500 };
  const zIndex = windowState?.zIndex || 10;
  const isMaximized = windowState?.isMaximized || false;
  const title = windowState?.title || '';
  const originRect = windowState?.originRect;

  useEffect(() => { prevMaxRef.current = isMaximized; }, [isMaximized]);

  const getIconCenter = useCallback(() => {
    if (!originRect) return null;
    return {
      x: originRect.x + originRect.width / 2,
      y: originRect.y + originRect.height / 2,
    };
  }, [originRect]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.traffic-lights')) return;
    if (!isFocused && !isMinimized) focusWindow(id);
  };

  const handleTitleBarPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.traffic-lights')) return;
    if (isMaximized || isMinimized || isMobile) return;
    dragControls.start(e);
    focusWindow(id);
  };

  // ─── Animation States ─────────────────────────────────
  // Width & Height are INSIDE Framer Motion's animate object,
  // not CSS transitions. Single spring = perfectly synchronized.

  const getInitialState = () => {
    if (prefersReducedMotion) {
      return { opacity: 0, x: position.x, y: position.y, width: size.width, height: size.height, scale: 1 };
    }
    const ic = getIconCenter();
    if (isMobile) {
      return { opacity: 0, x: 0, y: viewport.height, width: viewport.width, height: viewport.height - MENUBAR_H, scale: 1 };
    }
    if (ic) {
      return { opacity: 0, scale: 0.15, x: ic.x - size.width / 2, y: ic.y - size.height / 2, width: size.width, height: size.height, borderRadius: '50px' };
    }
    return { opacity: 0, scale: 0.85, x: position.x, y: position.y + 30, width: size.width, height: size.height };
  };

  const getAnimateState = () => {
    const ic = getIconCenter();
    if (isMobile) {
      const mw = viewport.width, mh = viewport.height - MENUBAR_H;
      if (isMinimized) return { opacity: 0, x: 0, y: viewport.height, width: mw, height: mh, scale: 0.95 };
      if (isMaximized) return { opacity: 1, x: 0, y: MENUBAR_H, width: mw, height: mh, scale: 1, borderRadius: '0px' };
      return { opacity: 1, x: 0, y: MENUBAR_H, width: mw, height: mh, scale: 1, borderRadius: '20px 20px 0px 0px' };
    }

    if (isMinimized) {
      if (prefersReducedMotion) return { opacity: 0, x: position.x, y: position.y, width: size.width, height: size.height, scale: 1, rotate: 0 };
      if (ic) return { opacity: 0, scale: 0.05, x: ic.x - size.width / 2, y: ic.y - size.height / 2, width: size.width, height: size.height, borderRadius: '100px', rotate: 0 };
      return { opacity: 0, scale: 0.1, x: viewport.width / 2 - size.width / 2, y: viewport.height, width: size.width, height: size.height, borderRadius: '100px', rotate: 0 };
    }

    if (isMaximized) {
      return { opacity: 1, scale: 1, x: 0, y: MENUBAR_H, width: viewport.width, height: viewport.height - MENUBAR_H - DOCK_H, borderRadius: '0px', rotate: 0 };
    }

    return { opacity: 1, scale: 1, x: position.x, y: position.y, width: size.width, height: size.height, borderRadius: '12px', rotate: 0 };
  };

  const getExitState = () => {
    let state: any;
    if (prefersReducedMotion) {
      state = { opacity: 0, x: position.x, y: position.y, width: size.width, height: size.height, scale: 1, rotate: 0 };
    } else {
      const ic = getIconCenter();
      if (isMobile) {
        state = { opacity: 0, x: 0, y: viewport.height * 0.5, width: viewport.width, height: viewport.height - MENUBAR_H, scale: 0.96, rotate: 0 };
      } else if (ic) {
        state = { opacity: 0, scale: 0.4, x: ic.x - size.width / 2, y: ic.y - size.height / 2, width: size.width, height: size.height, borderRadius: '50px', rotate: 0 };
      } else {
        state = { opacity: 0, scale: 0.88, x: position.x, y: position.y + 20, width: size.width, height: size.height, rotate: 0 };
      }
    }
    
    state.transition = {
      default: SPRING_CLOSE,
      opacity: { duration: 0.2, ease: "easeOut" }
    };
    
    return state;
  };

  const getTransition = () => {
    if (prefersReducedMotion) return { duration: 0.15 };
    if (isDragging) return SPRING_DRAG;
    if (isMinimized) return {
      default: SPRING_MINIMIZE,
      opacity: { duration: 0.25, ease: "easeOut", delay: 0.05 }
    };
    if (isMaximized || prevMaxRef.current) return SPRING_MAXIMIZE;
    return SPRING_NORMAL;
  };

  const computedStyle: React.CSSProperties = {
    zIndex: isMinimized ? 1 : zIndex,
    position: 'absolute',
    top: 0, left: 0,
    pointerEvents: isMinimized ? 'none' : 'auto',
    willChange: 'transform, opacity',
    transformOrigin: 'center center',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key={`window-${id}`}
          ref={windowRef}
          className={`window ${isFocused ? 'focused' : 'unfocused'} ${isMaximized ? 'maximized' : ''} ${isMobile ? 'mobile' : ''} ${className || ''}`}
          style={computedStyle}
          initial={getInitialState()}
          animate={getAnimateState()}
          exit={getExitState()}
          transition={getTransition()}
          whileDrag={{ scale: 1.01, rotate: 1, cursor: 'grabbing', zIndex: 100 }}
          drag={!isMaximized && !isMinimized && !isMobile}
          dragControls={dragControls}
          dragListener={false}
          dragMomentum={false}
          onDragStart={() => setIsDragging(true)}
          onDragEnd={(_e, info) => {
            setIsDragging(false);
            updateWindowPosition(id, {
              x: position.x + info.offset.x,
              y: Math.max(MENUBAR_H, position.y + info.offset.y),
            });
          }}
          onMouseDown={handleMouseDown}
        >
          <div
            className="window-titlebar"
            onPointerDown={handleTitleBarPointerDown}
            onDoubleClick={() => (id === 'pkl' ? window.dispatchEvent(new Event('pkl-fullscreen')) : maximizeWindow(id))}
            style={{ touchAction: 'none' }}
          >
            {!hideTrafficLights && (
              <div
                className={`traffic-lights ${isHoveringTrafficLights ? 'hovered' : ''}`}
                onMouseEnter={() => setIsHoveringTrafficLights(true)}
                onMouseLeave={() => setIsHoveringTrafficLights(false)}
              >
                <button className="tl-btn tl-close" onClick={(e) => { e.stopPropagation(); closeWindow(id); }} aria-label="Close">
                  <CloseX />
                </button>
                <button className="tl-btn tl-minimize" onClick={(e) => { e.stopPropagation(); minimizeWindow(id); }} aria-label="Minimize">
                  <MinimizeDash />
                </button>
                <button className="tl-btn tl-maximize" onClick={(e) => { e.stopPropagation(); if (id === 'pkl') { window.dispatchEvent(new Event('pkl-fullscreen')); } else { maximizeWindow(id); } }} aria-label="Maximize">
                  <MaximizeArrows />
                </button>
              </div>
            )}
            <span className="window-title">{title}</span>
            <div className="window-titlebar-spacer" />
          </div>
          <div className="window-content">
            <React.Suspense fallback={null}>
              {children}
            </React.Suspense>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CloseX() {
  return (
    <svg width="8" height="8" viewBox="0 0 8 8">
      <line x1="1.5" y1="1.5" x2="6.5" y2="6.5" stroke="#4d0000" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="6.5" y1="1.5" x2="1.5" y2="6.5" stroke="#4d0000" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function MinimizeDash() {
  return (
    <svg width="8" height="8" viewBox="0 0 8 8">
      <line x1="1.5" y1="4" x2="6.5" y2="4" stroke="#995700" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function MaximizeArrows() {
  return (
    <svg width="8" height="8" viewBox="0 0 8 8">
      <polyline points="1.5,5.5 1.5,1.5 5.5,1.5" stroke="#006500" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <polyline points="6.5,2.5 6.5,6.5 2.5,6.5" stroke="#006500" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}
