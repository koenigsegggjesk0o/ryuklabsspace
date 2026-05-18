'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { playSystemSound } from '@/hooks/useSound';
import './TamagotchiWidget.css';

// ── Pixel Art Sprites (8x8 grid encoded as strings) ──────────────
const JIJI_SPRITES = {
  idle: [
    '  ████  ',
    ' ██  ██ ',
    '██ ○○ ██',
    '██  ▽ ██',
    ' ██████ ',
    '  ████  ',
    ' ██  ██ ',
    '  ▀  ▀  ',
  ],
  happy: [
    '  ████  ',
    ' ██  ██ ',
    '██ ^^ ██',
    '██  ω  ██',
    ' ██████ ',
    '  ████  ',
    ' ██  ██ ',
    '  ▀  ▀  ',
  ],
  hungry: [
    '  ████  ',
    ' ██  ██ ',
    '██ ○○ ██',
    '██  ~  ██',
    ' ██████ ',
    '  ████  ',
    ' ██  ██ ',
    '  ▀  ▀  ',
  ],
  sleeping: [
    '  ████  ',
    ' ██  ██ ',
    '██ -- ██',
    '██  ω  ██',
    ' ██████ ',
    '  ████  ',
    '  ████  ',
    '        ',
  ],
};

type JijiMood = 'idle' | 'happy' | 'hungry' | 'sleeping';

interface PetState {
  hunger: number;    // 0-100 (0 = starving, 100 = full)
  happiness: number; // 0-100
  energy: number;    // 0-100
  lastFed: number;
  lastPlayed: number;
  lastSlept: number;
}

const DEFAULT_STATE: PetState = {
  hunger: 70,
  happiness: 60,
  energy: 80,
  lastFed: Date.now(),
  lastPlayed: Date.now(),
  lastSlept: Date.now(),
};

const SAVE_KEY = 'ryuk-tamagotchi-v1';

function loadState(): PetState {
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      const data = JSON.parse(saved) as PetState;
      // Decay stats based on time elapsed
      const elapsed = (Date.now() - Math.max(data.lastFed, data.lastPlayed, data.lastSlept)) / 1000 / 60; // minutes
      const decay = Math.min(elapsed * 0.3, 40); // max 40 decay
      return {
        ...data,
        hunger: Math.max(0, data.hunger - decay),
        happiness: Math.max(0, data.happiness - decay * 0.5),
        energy: Math.min(100, data.energy + decay * 0.2), // energy recovers over time
      };
    }
  } catch {}
  return DEFAULT_STATE;
}

function saveState(state: PetState) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {}
}

function getMood(state: PetState): JijiMood {
  if (state.energy < 20) return 'sleeping';
  if (state.hunger < 25) return 'hungry';
  if (state.happiness > 70) return 'happy';
  return 'idle';
}

export default function TamagotchiWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [pet, setPet] = useState<PetState>(DEFAULT_STATE);
  const [actionBubble, setActionBubble] = useState<string | null>(null);
  const [particles, setParticles] = useState<{ id: number; emoji: string; x: number }[]>([]);
  const particleId = useRef(0);
  const decayTimer = useRef<NodeJS.Timeout | null>(null);

  // Load state on mount
  useEffect(() => {
    setPet(loadState());
  }, []);

  // Auto-save every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => saveState(pet), 10000);
    return () => clearInterval(interval);
  }, [pet]);

  // Passive stat decay every 30 seconds
  useEffect(() => {
    decayTimer.current = setInterval(() => {
      setPet(prev => {
        const updated = {
          ...prev,
          hunger: Math.max(0, prev.hunger - 1.5),
          happiness: Math.max(0, prev.happiness - 0.8),
          energy: Math.min(100, prev.energy + 0.3),
        };
        return updated;
      });
    }, 30000);
    return () => { if (decayTimer.current) clearInterval(decayTimer.current); };
  }, []);

  const spawnParticles = useCallback((emoji: string, count: number) => {
    const newParticles = Array.from({ length: count }, () => ({
      id: particleId.current++,
      emoji,
      x: 20 + Math.random() * 100,
    }));
    setParticles(prev => [...prev, ...newParticles]);
    setTimeout(() => {
      setParticles(prev => prev.filter(p => !newParticles.find(np => np.id === p.id)));
    }, 1200);
  }, []);

  const showBubble = useCallback((text: string) => {
    setActionBubble(text);
    setTimeout(() => setActionBubble(null), 1500);
  }, []);

  const feedPet = useCallback(() => {
    playSystemSound('click');
    setPet(prev => ({
      ...prev,
      hunger: Math.min(100, prev.hunger + 25),
      happiness: Math.min(100, prev.happiness + 5),
      lastFed: Date.now(),
    }));
    spawnParticles('🍣', 3);
    showBubble('Nyam~!');
  }, [spawnParticles, showBubble]);

  const playWithPet = useCallback(() => {
    playSystemSound('jiji-meow');
    setPet(prev => ({
      ...prev,
      happiness: Math.min(100, prev.happiness + 20),
      energy: Math.max(0, prev.energy - 10),
      hunger: Math.max(0, prev.hunger - 5),
      lastPlayed: Date.now(),
    }));
    spawnParticles('✨', 4);
    showBubble('Nyaa~!');
  }, [spawnParticles, showBubble]);

  const sleepPet = useCallback(() => {
    playSystemSound('minimize');
    setPet(prev => ({
      ...prev,
      energy: Math.min(100, prev.energy + 35),
      happiness: Math.min(100, prev.happiness + 5),
      lastSlept: Date.now(),
    }));
    spawnParticles('💤', 3);
    showBubble('Zzz...');
  }, [spawnParticles, showBubble]);

  const mood = getMood(pet);
  const sprite = JIJI_SPRITES[mood];

  return (
    <>
      {/* Floating Tamagotchi Keychain Toggle Button */}
      <motion.div
        className="tamagotchi-toggle"
        onClick={() => {
          playSystemSound('click');
          setIsOpen(prev => !prev);
        }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        title="Jiji Tamagotchi"
      >
        <div className="tamagotchi-toggle-face">
          {mood === 'sleeping' ? '😴' : mood === 'hungry' ? '😿' : mood === 'happy' ? '😺' : '🐱'}
        </div>
        {/* Notification dot when hungry */}
        {pet.hunger < 30 && (
          <div className="tamagotchi-notify-dot" />
        )}
      </motion.div>

      {/* Tamagotchi Device Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="tamagotchi-device"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          >
            {/* Device Shell */}
            <div className="tamagotchi-shell">
              {/* Beaded chain decoration */}
              <div className="tamagotchi-chain">
                <div className="chain-bead" />
                <div className="chain-bead gem" />
                <div className="chain-bead" />
                <div className="chain-ring" />
                <div className="chain-bead" />
                <div className="chain-bead gem" />
                <div className="chain-bead" />
              </div>

              {/* Corner gem decorations */}
              <div className="shell-gem top-left" />
              <div className="shell-gem top-right" />
              <div className="shell-gem mid-left" />
              <div className="shell-gem mid-right" />

              {/* Screen */}
              <div className="tamagotchi-screen">
                {/* Scanline overlay */}
                <div className="tamagotchi-scanlines" />

                {/* Floating particles */}
                {particles.map(p => (
                  <motion.div
                    key={p.id}
                    className="tamagotchi-particle"
                    initial={{ opacity: 1, y: 0, x: p.x }}
                    animate={{ opacity: 0, y: -40 }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    style={{ left: p.x }}
                  >
                    {p.emoji}
                  </motion.div>
                ))}

                {/* Action bubble */}
                <AnimatePresence>
                  {actionBubble && (
                    <motion.div
                      className="tamagotchi-bubble"
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                    >
                      {actionBubble}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Pet Sprite */}
                <div className="tamagotchi-sprite">
                  <pre className="tamagotchi-ascii">
                    {sprite.join('\n')}
                  </pre>
                </div>

                {/* Stats */}
                <div className="tamagotchi-stats">
                  <StatBar label="🍖" value={pet.hunger} color="#ff8080" />
                  <StatBar label="💖" value={pet.happiness} color="#ff80c0" />
                  <StatBar label="⚡" value={pet.energy} color="#80d0ff" />
                </div>
              </div>

              {/* Name plate */}
              <div className="tamagotchi-nameplate">JIJI-GOTCHI</div>

              {/* Action Buttons */}
              <div className="tamagotchi-buttons">
                <button className="tama-btn tama-btn-feed" onClick={feedPet} title="Feed">
                  🍣
                </button>
                <button className="tama-btn tama-btn-play" onClick={playWithPet} title="Play">
                  🎮
                </button>
                <button className="tama-btn tama-btn-sleep" onClick={sleepPet} title="Sleep">
                  💤
                </button>
              </div>
            </div>

            {/* Close button */}
            <button
              className="tamagotchi-close"
              onClick={() => {
                playSystemSound('click');
                setIsOpen(false);
              }}
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="stat-bar-row">
      <span className="stat-label">{label}</span>
      <div className="stat-bar-track">
        <motion.div
          className="stat-bar-fill"
          style={{ backgroundColor: color }}
          initial={false}
          animate={{ width: `${Math.round(value)}%` }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        />
      </div>
    </div>
  );
}
