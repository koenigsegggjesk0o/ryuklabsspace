'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';

interface MatrixRainProps {
  onClose: () => void;
}

const CHARS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ@#$%^&*()_+-=[]{}|;:<>?';

const MatrixRain: React.FC<MatrixRainProps> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const columnsRef = useRef<number[]>([]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Semi-transparent black overlay to create fade trail
    ctx.fillStyle = 'rgba(0, 0, 0, 0.06)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);

    // Initialize columns if needed
    if (columnsRef.current.length !== columns) {
      columnsRef.current = Array(columns).fill(0).map(() => Math.floor(Math.random() * -40));
    }

    for (let i = 0; i < columnsRef.current.length; i++) {
      const char = CHARS[Math.floor(Math.random() * CHARS.length)];
      const y = columnsRef.current[i] * fontSize;

      // Lead character (bright white-green)
      ctx.fillStyle = '#ffffff';
      ctx.font = `${fontSize}px 'Press Start 2P', monospace`;
      ctx.fillText(char, i * fontSize, y);

      // Trail characters (green variations)
      const greenIntensity = 180 + Math.floor(Math.random() * 75);
      ctx.fillStyle = `rgb(0, ${greenIntensity}, 0)`;
      ctx.font = `${fontSize}px monospace`;
      ctx.fillText(char, i * fontSize, y);

      // Reset column to top with random offset when it goes off screen
      if (y > canvas.height && Math.random() > 0.975) {
        columnsRef.current[i] = Math.floor(Math.random() * -20);
      }

      columnsRef.current[i]++;
    }

    animFrameRef.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      columnsRef.current = []; // Force re-init on resize
    };

    resize();
    window.addEventListener('resize', resize);

    // Fill initial black
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    animFrameRef.current = requestAnimationFrame(draw);

    // Listen for Ctrl+C to close
    const handleKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'c') {
        e.preventDefault();
        onClose();
      }
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', handleKey);
    };
  }, [draw, onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999998,
        cursor: 'none',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
        }}
      />

      {/* HUD Overlay */}
      <div style={{
        position: 'absolute',
        bottom: '24px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
        pointerEvents: 'none',
      }}>
        <div style={{
          fontFamily: "'Press Start 2P', monospace",
          fontSize: '10px',
          color: '#00ff41',
          textShadow: '0 0 8px #00ff41, 0 0 20px #00ff41',
          letterSpacing: '2px',
          opacity: 0.7,
        }}>
          ▌MATRIX.EXE — RYUK OS NEURAL LINK ACTIVE▐
        </div>
        <div style={{
          fontFamily: "'Press Start 2P', monospace",
          fontSize: '8px',
          color: '#39ff14',
          textShadow: '0 0 6px #39ff14',
          opacity: 0.5,
          animation: 'standbyPulse 2s infinite ease-in-out',
        }}>
          Press Ctrl+C or ESC to disconnect
        </div>
      </div>

      {/* Top-left glitch text */}
      <div style={{
        position: 'absolute',
        top: '16px',
        left: '16px',
        fontFamily: "'Press Start 2P', monospace",
        fontSize: '8px',
        color: '#00ff41',
        textShadow: '0 0 6px #00ff41',
        opacity: 0.4,
        lineHeight: '1.8',
        pointerEvents: 'none',
      }}>
        {'> TRACE ROUTE: 192.168.0.1'}<br />
        {'> PACKET STREAM: ACTIVE'}<br />
        {'> ENCRYPTION: AES-256'}<br />
        {'> STATUS: CONNECTED'}
      </div>
    </motion.div>
  );
};

export default MatrixRain;
