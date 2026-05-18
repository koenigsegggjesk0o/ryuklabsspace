'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useWindowManager } from '@/contexts/WindowManager';
import { useSound } from '@/hooks/useSound';
import { Paintbrush, Pencil, Download, Eraser, RotateCcw, Grid } from 'lucide-react';
import './PaintApp.css';

// Hex to RGBA for flood fill
function hexToRgb(hex: string) {
  let c = hex.substring(1);
  if (c.length === 3) c = c[0]+c[0]+c[1]+c[1]+c[2]+c[2];
  const n = parseInt(c, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 255 };
}

// Reusable AudioContext singleton to avoid creating too many
let sharedAudioCtx: AudioContext | null = null;
function getAudioCtx(): AudioContext | null {
  try {
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      const Ctor = window.AudioContext || (window as any).webkitAudioContext;
      if (!Ctor) return null;
      sharedAudioCtx = new Ctor();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch { return null; }
}

export default function PaintApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'pixel' | 'free'>('pixel');
  const [color, setColor] = useState('#000000');
  const [tool, setTool] = useState<'pencil' | 'brush' | 'bucket' | 'eraser'>('pencil');
  const [brushSize, setBrushSize] = useState(8);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showGridLines, setShowGridLines] = useState(true);
  const [pixelGrid, setPixelGrid] = useState<string[]>(() => Array(32 * 32).fill('#ffffff'));
  const freeImageRef = useRef<string | null>(null); // Save free canvas as dataURL to survive resize

  const { play } = useSound();
  const lastPosRef = useRef({ x: 0, y: 0 });

  // Scratch sound state
  const scratchNoiseRef = useRef<AudioBufferSourceNode | null>(null);
  const scratchGainRef = useRef<GainNode | null>(null);
  const scratchFilterRef = useRef<BiquadFilterNode | null>(null);

  const presetColors = [
    '#000000', '#434343', '#666666', '#999999',
    '#b7b7b7', '#cccccc', '#d9d9d9', '#ffffff',
    '#ff0000', '#ff6600', '#ffcc00', '#33cc33',
    '#0099ff', '#6633cc', '#cc33ff', '#ff3399',
  ];

  // --- Sounds ---
  const playPixelTack = useCallback(() => {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch {}
  }, []);

  const startScratchSound = useCallback(() => {
    try {
      const ctx = getAudioCtx();
      if (!ctx || scratchNoiseRef.current) return;
      const bufLen = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;

      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1100;
      filter.Q.value = 2.5;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.025, ctx.currentTime + 0.04);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();

      scratchNoiseRef.current = src;
      scratchGainRef.current = gain;
      scratchFilterRef.current = filter;
    } catch {}
  }, []);

  const updateScratchSound = useCallback((dx: number, dy: number) => {
    try {
      const ctx = getAudioCtx();
      if (!ctx || !scratchFilterRef.current || !scratchGainRef.current) return;
      const speed = Math.sqrt(dx*dx + dy*dy);
      const freq = Math.min(2200, Math.max(700, 900 + speed * 15));
      const vol = Math.min(0.06, Math.max(0.01, 0.015 + speed * 0.001));
      scratchFilterRef.current.frequency.setTargetAtTime(freq, ctx.currentTime, 0.05);
      scratchGainRef.current.gain.setTargetAtTime(vol, ctx.currentTime, 0.03);
    } catch {}
  }, []);

  const stopScratchSound = useCallback(() => {
    try {
      const ctx = getAudioCtx();
      if (scratchGainRef.current && ctx) {
        scratchGainRef.current.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
      }
      setTimeout(() => {
        try { scratchNoiseRef.current?.stop(); } catch {}
        scratchNoiseRef.current = null;
        scratchGainRef.current = null;
        scratchFilterRef.current = null;
      }, 60);
    } catch {}
  }, []);

  // --- Load persisted state ---
  useEffect(() => {
    try {
      const m = localStorage.getItem('ryuk-paint-mode');
      if (m === 'pixel' || m === 'free') setMode(m);
      const g = localStorage.getItem('ryuk-paint-grid');
      if (g) setPixelGrid(JSON.parse(g));
      const c = localStorage.getItem('ryuk-paint-color');
      if (c) setColor(c);
    } catch {}
  }, []);

  // --- Canvas sizing ---
  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const workspace = workspaceRef.current;
    if (!canvas || !workspace) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = workspace.getBoundingClientRect();
    // Use full workspace minus palette height (60px) and padding
    const maxW = rect.width - 32;
    const maxH = rect.height - 80;
    const size = Math.max(200, Math.min(maxW, maxH));

    // Save free-mode drawing before resize
    if (mode === 'free' && canvas.width > 0 && canvas.height > 0) {
      try { freeImageRef.current = canvas.toDataURL(); } catch {}
    }

    canvas.width = size;
    canvas.height = size;

    if (mode === 'pixel') {
      drawPixelGrid(ctx, pixelGrid, showGridLines, size);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, size, size);
      // Restore saved drawing
      if (freeImageRef.current) {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0, size, size);
        img.src = freeImageRef.current;
      }
    }
  }, [mode, pixelGrid, showGridLines]);

  useEffect(() => {
    setupCanvas();
    const handler = () => setupCanvas();
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, [setupCanvas]);

  // Redraw pixel grid when state changes
  useEffect(() => {
    if (mode !== 'pixel') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawPixelGrid(ctx, pixelGrid, showGridLines, canvas.width);
  }, [pixelGrid, showGridLines, mode]);

  // --- Pixel grid drawer ---
  function drawPixelGrid(ctx: CanvasRenderingContext2D, grid: string[], gridLines: boolean, size: number) {
    const cell = size / 32;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    for (let r = 0; r < 32; r++) {
      for (let c = 0; c < 32; c++) {
        const clr = grid[r * 32 + c] || '#ffffff';
        if (clr !== '#ffffff') {
          ctx.fillStyle = clr;
          ctx.fillRect(c * cell, r * cell, cell, cell);
        }
        if (gridLines) {
          ctx.strokeStyle = 'rgba(0,0,0,0.06)';
          ctx.lineWidth = 0.5;
          ctx.strokeRect(c * cell, r * cell, cell, cell);
        }
      }
    }
  }

  // --- Pixel flood fill ---
  const pixelFloodFill = (startCol: number, startRow: number, target: string) => {
    const startColor = (pixelGrid[startRow * 32 + startCol] || '#ffffff').toLowerCase();
    if (startColor === target.toLowerCase()) return;
    const updated = [...pixelGrid];
    const queue: [number, number][] = [[startCol, startRow]];
    const visited = new Set<string>();
    while (queue.length > 0) {
      const [c, r] = queue.shift()!;
      const key = `${c},${r}`;
      if (visited.has(key)) continue;
      visited.add(key);
      const idx = r * 32 + c;
      if ((updated[idx] || '#ffffff').toLowerCase() === startColor) {
        updated[idx] = target;
        if (c > 0) queue.push([c-1, r]);
        if (c < 31) queue.push([c+1, r]);
        if (r > 0) queue.push([c, r-1]);
        if (r < 31) queue.push([c, r+1]);
      }
    }
    setPixelGrid(updated);
    localStorage.setItem('ryuk-paint-grid', JSON.stringify(updated));
    play('click');
  };

  // --- Free flood fill ---
  const freeFloodFill = (ctx: CanvasRenderingContext2D, sx: number, sy: number, fc: {r:number,g:number,b:number,a:number}) => {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const si = (sy * w + sx) * 4;
    const sr = d[si], sg = d[si+1], sb = d[si+2], sa = d[si+3];
    if (sr === fc.r && sg === fc.g && sb === fc.b && sa === fc.a) return;
    const q: [number,number][] = [[sx, sy]];
    const v = new Uint8Array(w * h);
    while (q.length > 0) {
      const [x, y] = q.shift()!;
      const i = (y * w + x) * 4;
      if (v[y * w + x]) continue;
      v[y * w + x] = 1;
      if (Math.abs(d[i]-sr)<22 && Math.abs(d[i+1]-sg)<22 && Math.abs(d[i+2]-sb)<22 && Math.abs(d[i+3]-sa)<22) {
        d[i]=fc.r; d[i+1]=fc.g; d[i+2]=fc.b; d[i+3]=fc.a;
        if (x>0) q.push([x-1,y]); if (x<w-1) q.push([x+1,y]);
        if (y>0) q.push([x,y-1]); if (y<h-1) q.push([x,y+1]);
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  // --- Event Handlers ---
  const getPos = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scale = canvas.width / rect.width;
    let cx, cy;
    if ('touches' in e) { cx = e.touches[0].clientX; cy = e.touches[0].clientY; }
    else { cx = e.clientX; cy = e.clientY; }
    return { x: (cx - rect.left) * scale, y: (cy - rect.top) * scale };
  };

  const handleStart = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    setIsDrawing(true);
    lastPosRef.current = { x, y };

    if (mode === 'pixel') {
      const cell = canvas.width / 32;
      const col = Math.floor(x / cell), row = Math.floor(y / cell);
      if (col >= 0 && col < 32 && row >= 0 && row < 32) {
        if (tool === 'bucket') { pixelFloodFill(col, row, color); return; }
        const tc = tool === 'eraser' ? '#ffffff' : color;
        if (pixelGrid[row*32+col] !== tc) {
          const u = [...pixelGrid]; u[row*32+col] = tc;
          setPixelGrid(u);
          localStorage.setItem('ryuk-paint-grid', JSON.stringify(u));
          playPixelTack();
        }
      }
    } else {
      if (tool === 'bucket') {
        freeFloodFill(ctx, Math.round(x), Math.round(y), hexToRgb(color));
        return;
      }
      startScratchSound();
      ctx.beginPath();
      ctx.moveTo(x, y);
      strokeFree(ctx, x, y, x, y);
    }
  };

  const handleMove = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);

    if (mode === 'pixel') {
      if (tool === 'bucket') return;
      const cell = canvas.width / 32;
      const col = Math.floor(x / cell), row = Math.floor(y / cell);
      if (col >= 0 && col < 32 && row >= 0 && row < 32) {
        const tc = tool === 'eraser' ? '#ffffff' : color;
        if (pixelGrid[row*32+col] !== tc) {
          const u = [...pixelGrid]; u[row*32+col] = tc;
          setPixelGrid(u);
          localStorage.setItem('ryuk-paint-grid', JSON.stringify(u));
          playPixelTack();
        }
      }
    } else {
      const dx = x - lastPosRef.current.x, dy = y - lastPosRef.current.y;
      updateScratchSound(dx, dy);
      strokeFree(ctx, lastPosRef.current.x, lastPosRef.current.y, x, y);
      lastPosRef.current = { x, y };
    }
  };

  const handleStop = () => {
    if (isDrawing && mode === 'free') {
      // Save free drawing state
      try { freeImageRef.current = canvasRef.current?.toDataURL() || null; } catch {}
    }
    setIsDrawing(false);
    stopScratchSound();
  };

  const strokeFree = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    if (tool === 'eraser') {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = brushSize * 2; ctx.lineCap = 'round'; ctx.stroke();
    } else if (tool === 'brush') {
      ctx.strokeStyle = color; ctx.lineWidth = brushSize; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    } else {
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke();
    }
  };

  const clearCanvas = () => {
    if (mode === 'pixel') {
      const c = Array(32*32).fill('#ffffff');
      setPixelGrid(c);
      localStorage.setItem('ryuk-paint-grid', JSON.stringify(c));
    } else {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      freeImageRef.current = null;
    }
    play('click');
  };

  const exportCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let url = '';
    if (mode === 'pixel') {
      const ec = document.createElement('canvas');
      ec.width = 512; ec.height = 512;
      const ectx = ec.getContext('2d');
      if (ectx) {
        ectx.imageSmoothingEnabled = false;
        const s = 512 / 32;
        for (let r = 0; r < 32; r++)
          for (let c = 0; c < 32; c++) {
            ectx.fillStyle = pixelGrid[r*32+c] || '#ffffff';
            ectx.fillRect(c*s, r*s, s, s);
          }
        url = ec.toDataURL('image/png');
      }
    } else {
      url = canvas.toDataURL('image/png');
    }
    if (url) {
      const a = document.createElement('a');
      a.download = `ryuk-art-${Date.now()}.png`;
      a.href = url; a.click();
      play('open');
    }
  };

  const handleModeChange = (m: 'pixel' | 'free') => {
    // Save free drawing before switching
    if (mode === 'free' && canvasRef.current) {
      try { freeImageRef.current = canvasRef.current.toDataURL(); } catch {}
    }
    setMode(m);
    localStorage.setItem('ryuk-paint-mode', m);
    play('click');
  };

  const handleColorPick = (c: string) => {
    setColor(c);
    localStorage.setItem('ryuk-paint-color', c);
  };

  return (
    <div className="paint-app-container">
      {/* Mode Tabs */}
      <div className="paint-mode-selector">
        <button className={`paint-mode-tab ${mode === 'pixel' ? 'active' : ''}`}
          onClick={() => handleModeChange('pixel')}>
          <Grid size={12} style={{ marginRight: 5 }} />
          Pixel Canvas (32×32)
        </button>
        <button className={`paint-mode-tab ${mode === 'free' ? 'active' : ''}`}
          onClick={() => handleModeChange('free')}>
          <Paintbrush size={12} style={{ marginRight: 5 }} />
          Free Sketch
        </button>
      </div>

      {/* Toolbar */}
      <div className="paint-toolbar">
        <div className="paint-tools-group">
          <button className={`paint-tool-btn ${tool === 'pencil' ? 'active' : ''}`}
            onClick={() => setTool('pencil')} title="Pencil">
            <Pencil size={14} />
          </button>
          {mode === 'free' && (
            <button className={`paint-tool-btn ${tool === 'brush' ? 'active' : ''}`}
              onClick={() => setTool('brush')} title="Brush">
              <Paintbrush size={14} />
            </button>
          )}
          <button className={`paint-tool-btn ${tool === 'bucket' ? 'active' : ''}`}
            onClick={() => setTool('bucket')} title="Fill Bucket">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-5-4-5-4-3 2.4-5 4-3 3.5-3 5.5a7 7 0 0 0 7 7z" />
            </svg>
          </button>
          <button className={`paint-tool-btn ${tool === 'eraser' ? 'active' : ''}`}
            onClick={() => setTool('eraser')} title="Eraser">
            <Eraser size={14} />
          </button>
        </div>

        {mode === 'pixel' && (
          <button className={`paint-grid-toggle-btn ${showGridLines ? 'active' : ''}`}
            onClick={() => setShowGridLines(!showGridLines)}>
            <Grid size={12} style={{ marginRight: 4 }} />
            {showGridLines ? 'Grid On' : 'Grid Off'}
          </button>
        )}

        {mode === 'free' && tool !== 'pencil' && tool !== 'bucket' && (
          <div className="paint-size-selector">
            <span className="paint-selector-label">Size</span>
            <input type="range" min="3" max="40" value={brushSize}
              onChange={(e) => setBrushSize(parseInt(e.target.value))}
              className="paint-slider" />
            <span className="paint-size-value">{brushSize}px</span>
          </div>
        )}

        <div className="paint-actions-group">
          <button className="paint-action-btn" onClick={clearCanvas}>
            <RotateCcw size={13} style={{ marginRight: 4 }} /> Clear
          </button>
          <button className="paint-action-btn export" onClick={exportCanvas}>
            <Download size={13} style={{ marginRight: 4 }} /> Export PNG
          </button>
        </div>
      </div>

      {/* Workspace */}
      <div className="paint-workspace" ref={workspaceRef}>
        <div className="paint-canvas-holder">
          <canvas ref={canvasRef}
            onMouseDown={handleStart} onMouseMove={handleMove}
            onMouseUp={handleStop} onMouseLeave={handleStop}
            onTouchStart={handleStart} onTouchMove={handleMove} onTouchEnd={handleStop}
            className="paint-canvas" />
        </div>

        <div className="paint-palette">
          <div className="paint-active-color-preview" style={{ backgroundColor: color }} />
          <div className="paint-colors-grid">
            {presetColors.map((c) => (
              <button key={c} onClick={() => handleColorPick(c)}
                className={`paint-color-swatch ${color === c ? 'active' : ''}`}
                style={{ backgroundColor: c }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
