import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './MotionTrackingApp.css';

// Professional macOS-style colors
const COLORS = [
  { name: 'Black', value: '#1E1E1E' },
  { name: 'Red', value: '#FF3B30' },
  { name: 'Orange', value: '#FF9500' },
  { name: 'Yellow', value: '#FFCC00' },
  { name: 'Green', value: '#34C759' },
  { name: 'Blue', value: '#007AFF' },
  { name: 'Purple', value: '#5856D6' },
  { name: 'Gray', value: '#8E8E93' },
];

/* ===== PREMIUM SVG ICONS (SFSymbols Style) ===== */
const PenIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 19l7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
  </svg>
);

const CrayonIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 7L7 21M18 4L4 18M11 5l-7 7 2 2 7-7-2-2z" />
  </svg>
);

const SprayIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <circle cx="12" cy="12" r="7" strokeDasharray="1 3" />
    <circle cx="12" cy="12" r="10" strokeDasharray="1 5" />
  </svg>
);

const EraserIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 20H7L3 16C2 15 2 13 3 12L13 2C14 1 16 1 17 2L21 6C22 7 22 9 21 10L11 20" />
  </svg>
);

const SaveIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const ResetIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

const PaletteIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/>
    <circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/>
    <circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>
    <circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/>
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.2 2.1-.5.7-.4 1.3-1 1.9-1.5s1.4-1 2.2-1c1.5 0 2.8 1.2 2.8 2.7 0 .5-.1.9-.3 1.3.5.5 1.2.8 1.8.8 1.9 0 3.5-1.6 3.5-3.5 0-5.5-4.5-10-10-10z"/>
  </svg>
);

const BRUSHES = [
  { id: 'pen', name: 'Ink Pen', icon: <PenIcon /> },
  { id: 'crayon', name: 'Crayon', icon: <CrayonIcon /> },
  { id: 'spray', name: 'Airbrush', icon: <SprayIcon /> },
  { id: 'eraser', name: 'Eraser', icon: <EraserIcon /> },
];

export default function ZenPaintPro() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#1E1E1E');
  const [brushSize, setBrushSize] = useState(12);
  const [brushType, setBrushType] = useState('pen');
  const [showToolbar, setShowToolbar] = useState(true);
  const [isVertical, setIsVertical] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  // Initial Canvas Setup
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Set white background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  // Handle Resize & Adaptive UI
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resizeObserver = new ResizeObserver(entries => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        // SMART LOGIC: Switch to vertical if window is large (maximized)
        if (width > 1100 || height > 850) {
          setIsVertical(true);
        } else {
          setIsVertical(false);
        }
      }
    });

    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, []);

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    lastPosRef.current = getPos(e);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !lastPosRef.current) return;
    const ctx = canvasRef.current?.getContext('2d', { alpha: false });
    if (!ctx) return;

    const currentPos = getPos(e);
    ctx.save();
    
    if (brushType === 'crayon') {
      const dist = Math.sqrt(Math.pow(currentPos.x - lastPosRef.current.x, 2) + Math.pow(currentPos.y - lastPosRef.current.y, 2));
      const steps = Math.max(Math.floor(dist / 1.5), 1);
      
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const curX = lastPosRef.current.x + (currentPos.x - lastPosRef.current.x) * t;
        const curY = lastPosRef.current.y + (currentPos.y - lastPosRef.current.y) * t;
        
        ctx.fillStyle = color;
        const density = brushSize * 1.5;
        for (let j = 0; j < density; j++) {
          const offsetX = (Math.random() - 0.5) * brushSize;
          const offsetY = (Math.random() - 0.5) * brushSize;
          if (Math.sqrt(offsetX*offsetX + offsetY*offsetY) < brushSize / 2.2) {
            ctx.globalAlpha = Math.random() * 0.3;
            ctx.fillRect(curX + offsetX, curY + offsetY, 1.5, 1.5);
          }
        }
      }
    } else if (brushType === 'spray') {
      ctx.fillStyle = color;
      const density = brushSize * 8;
      for (let i = 0; i < density; i++) {
        const offsetX = (Math.random() - 0.5) * brushSize * 4;
        const offsetY = (Math.random() - 0.5) * brushSize * 4;
        const dist = Math.sqrt(offsetX*offsetX + offsetY*offsetY);
        if (dist < brushSize * 2) {
          ctx.globalAlpha = (1 - dist / (brushSize * 2)) * 0.15;
          ctx.beginPath();
          ctx.arc(currentPos.x + offsetX, currentPos.y + offsetY, 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = brushType === 'eraser' ? '#ffffff' : color;
      ctx.lineWidth = brushType === 'eraser' ? brushSize * 2 : brushSize / 3;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
      ctx.lineTo(currentPos.x, currentPos.y);
      ctx.stroke();
    }

    ctx.restore();
    lastPosRef.current = currentPos;
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    lastPosRef.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const saveImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.style.display = 'none';
      link.href = url;
      link.download = 'lukisan-saya.png';
      
      document.body.appendChild(link);
      link.click();
      
      // Delay revocation to ensure download starts
      setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }, 100);
    }, 'image/png');
  };

  return (
    <div className="paint-app zen-workspace" ref={containerRef}>
      <div className="full-screen-canvas-area">
        <canvas 
          ref={canvasRef} 
          className="zen-canvas" 
          width={2400} 
          height={1600}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />
      </div>

      {/* Toggle Button */}
      <motion.button 
        className={`toolbar-toggle-fab ${showToolbar ? 'active' : ''}`}
        onClick={() => setShowToolbar(!showToolbar)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <PaletteIcon />
      </motion.button>

      {/* Floating Pill Toolbar */}
      <AnimatePresence>
        {showToolbar && (
          <motion.div 
            layout
            className={`markup-toolbar-pill zen-style ${isVertical ? 'vertical' : 'horizontal'}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ 
              type: 'spring', 
              damping: 25, 
              stiffness: 150, 
              mass: 0.8
            }}
          >
            <div className="toolbar-group">
              {BRUSHES.map(b => (
                <button 
                  key={b.id} 
                  className={`pill-tool-btn ${brushType === b.id ? 'active' : ''}`}
                  onClick={() => setBrushType(b.id)}
                  title={b.name}
                >
                  {b.icon}
                </button>
              ))}
            </div>

            <div className="pill-divider" />

            <div className="toolbar-group">
              {COLORS.map(c => (
                <button 
                  key={c.value} 
                  className={`pill-color-dot ${color === c.value ? 'active' : ''}`}
                  style={{ backgroundColor: c.value }}
                  onClick={() => setColor(c.value)}
                />
              ))}
            </div>

            <div className="pill-divider" />

            <div className="toolbar-group size-group">
              <input 
                type="range" 
                min="2" 
                max="60" 
                value={brushSize} 
                onChange={(e) => setBrushSize(parseInt(e.target.value))}
                className="pill-slider"
              />
              <div className="pill-size-preview" style={{ width: brushSize/2, height: brushSize/2, background: color }} />
            </div>

            <div className="pill-divider" />

            <div className="toolbar-group">
              <button className="pill-action-btn" onClick={saveImage} title="Save">
                <SaveIcon />
              </button>
              <button className="pill-action-btn reset" onClick={clearCanvas} title="Reset">
                <ResetIcon />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="zen-hint">
        {showToolbar ? 'Select tools or hide palette' : 'Click the palette icon to show tools'}
      </div>
    </div>
  );
}
