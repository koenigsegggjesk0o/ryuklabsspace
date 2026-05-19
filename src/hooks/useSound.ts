'use client';

import { useState, useEffect, useCallback } from 'react';

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let compressor: DynamicsCompressorNode | null = null;
let globalMuted = false;

if (typeof window !== 'undefined') {
  globalMuted = localStorage.getItem('ryuk_muted') === 'true';
}

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioContextClass();
    
    // Create master gain - boosted for high-fidelity loudness
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(1.15, audioCtx.currentTime); // Boosted from 0.85
    
    // Create studio-grade Dynamics Compressor as a strict Brickwall Limiter
    // to PREVENT ANY CLIPPING DISTORTION while maximizing loudness!
    compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-14, audioCtx.currentTime); // Deeper compression threshold
    compressor.knee.setValueAtTime(12, audioCtx.currentTime); // Snappy transition curve
    compressor.ratio.setValueAtTime(16, audioCtx.currentTime); // Brickwall limiting ratio
    compressor.attack.setValueAtTime(0.001, audioCtx.currentTime); // Instant attack to block peaks
    compressor.release.setValueAtTime(0.05, audioCtx.currentTime); // Smooth fast release
    
    compressor.connect(masterGain);
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function initAndUnlockAudio() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
  } catch (e) {
    console.warn("AudioContext unlock failed:", e);
  }
}

export function playSystemSound(
  type: 'click' | 'open' | 'close' | 'minimize' | 'maximize' | 'error' | 'keypress' | 'spacepress' | 'boot-chime' | 'boot-click' | 'boot-pop' | 'boot-wipe' | 'jiji-meow' | 'jiji-select' | 'jiji-type' | 'jiji-print' | 'jiji-beep' | 'jiji-unlock' | 'game-back' | 'game-close' | 'system-shutdown' | 'system-power-on',
  keyStr?: string,
  customFreq?: number
) {
  if (globalMuted) return;
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const dest = compressor || ctx.destination; // Output to compressor to prevent distortion
    
    if (type === 'click') {
      // 🔔 Crystalline Glass Click (Ultra-high pitch, super short double-bell clink)
      // Layer 1: High D7 chime
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(2349.32, now);
      gain1.gain.setValueAtTime(0.72, now); // Boosted from 0.50
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc1.connect(gain1);
      gain1.connect(dest);
      osc1.start(now);
      osc1.stop(now + 0.05);

      // Layer 2: Ultra-high A7 chime
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(3520.00, now);
      gain2.gain.setValueAtTime(0.52, now); // Boosted from 0.35
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc2.connect(gain2);
      gain2.connect(dest);
      osc2.start(now);
      osc2.stop(now + 0.04);
    } else if (type === 'open') {
      // 🔔 Majestic Ascending Glass Bell Arpeggio (Warm, welcoming & magical "trutututu" chime!)
      const notes = [1046.50, 1318.51, 1567.98, 2093.00]; // C6, E6, G6, C7 (Trutututu!)
      notes.forEach((freq, idx) => {
        const time = now + idx * 0.055; // Fast, snappy, and satisfying cascade
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine'; // Pure glass bell tone
        osc.frequency.setValueAtTime(freq, time);
        
        gain.gain.setValueAtTime(0.78, time); // Boosted from 0.55
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);
        
        osc.connect(gain);
        gain.connect(dest);
        osc.start(time);
        osc.stop(time + 0.28);
      });
    } else if (type === 'close') {
      // 🔔 Crystalline Glass Bell Clink (The user's favorite high-pitch "Ting!")
      // Layer 1: C7 fundamental chime
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(2093.00, now);
      gain1.gain.setValueAtTime(0.72, now); // Boosted from 0.50
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc1.connect(gain1);
      gain1.connect(dest);
      osc1.start(now);
      osc1.stop(now + 0.18);

      // Layer 2: F7 harmony chime
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(2793.83, now);
      gain2.gain.setValueAtTime(0.52, now); // Boosted from 0.35
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc2.connect(gain2);
      gain2.connect(dest);
      osc2.start(now);
      osc2.stop(now + 0.12);
    } else if (type === 'minimize') {
      // 🔔 Gentle Lower-Pitch Crystalline Clink (Soothing, distinct double-bell)
      // Layer 1: E6 chime
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(1318.51, now);
      gain1.gain.setValueAtTime(0.70, now); // Boosted from 0.48
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc1.connect(gain1);
      gain1.connect(dest);
      osc1.start(now);
      osc1.stop(now + 0.22);

      // Layer 2: A6 harmony chime
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1760.00, now);
      gain2.gain.setValueAtTime(0.52, now); // Boosted from 0.38
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc2.connect(gain2);
      gain2.connect(dest);
      osc2.start(now);
      osc2.stop(now + 0.18);
    } else if (type === 'maximize') {
      // 🔔 Bright High-Pitch Crystalline Clink (Stellar, distinct double-bell)
      // Layer 1: A6 chime
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(1760.00, now);
      gain1.gain.setValueAtTime(0.70, now); // Boosted from 0.48
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc1.connect(gain1);
      gain1.connect(dest);
      osc1.start(now);
      osc1.stop(now + 0.22);

      // Layer 2: E7 harmony chime
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(2637.02, now);
      gain2.gain.setValueAtTime(0.52, now); // Boosted from 0.38
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc2.connect(gain2);
      gain2.connect(dest);
      osc2.start(now);
      osc2.stop(now + 0.18);
    } else if (type === 'error') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(160, now + 0.08);
      
      gain.gain.setValueAtTime(0.48, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'spacepress' || type === 'keypress') {
      // ⌨️ ADVANCED PHYSICAL MODELING MECHANICAL KEYBOARD SYNTHESIZER
      // Maps key categories and specific characters to distinct acoustic resonances!
      const key = keyStr ? keyStr : '';
      
      // 1. SPACEBAR: Deepest, most hollow plastic stabilizer thock
      if (key === ' ' || type === 'spacepress') {
        const pitchOffset = Math.random() * 15;
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(140 + pitchOffset, now);
        osc1.frequency.exponentialRampToValueAtTime(50, now + 0.08);
        gain1.gain.setValueAtTime(0.85, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc1.connect(gain1);
        gain1.connect(dest);
        osc1.start(now);
        osc1.stop(now + 0.08);

        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(180 + pitchOffset, now);
        osc2.frequency.exponentialRampToValueAtTime(60, now + 0.07);
        gain2.gain.setValueAtTime(0.65, now);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc2.connect(gain2);
        gain2.connect(dest);
        osc2.start(now);
        osc2.stop(now + 0.07);

        try {
          const bufferSize = ctx.sampleRate * 0.038;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(300, now);
          const noiseGain = ctx.createGain();
          noiseGain.gain.setValueAtTime(0.48, now);
          noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
          noise.connect(filter);
          filter.connect(noiseGain);
          noiseGain.connect(dest);
          noise.start(now);
          noise.stop(now + 0.038);
        } catch {}
        return;
      }
      
      // 2. ENTER / BACKSPACE / SHIFT / CAPSLOCK / TAB: Chunky modifier stabilizers clack
      const isStabilizerKey = ['Enter', 'Backspace', 'Shift', 'CapsLock', 'Tab', 'Control', 'Alt', 'Meta'].includes(key);
      if (isStabilizerKey) {
        const pitchOffset = Math.random() * 25;
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(580 + pitchOffset, now);
        osc1.frequency.exponentialRampToValueAtTime(180, now + 0.032);
        gain1.gain.setValueAtTime(0.82, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
        osc1.connect(gain1);
        gain1.connect(dest);
        osc1.start(now);
        osc1.stop(now + 0.032);

        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(420 + pitchOffset, now);
        osc2.frequency.exponentialRampToValueAtTime(120, now + 0.028);
        gain2.gain.setValueAtTime(0.68, now);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
        osc2.connect(gain2);
        gain2.connect(dest);
        osc2.start(now);
        osc2.stop(now + 0.028);

        try {
          const bufferSize = ctx.sampleRate * 0.02;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(480, now);
          const noiseGain = ctx.createGain();
          noiseGain.gain.setValueAtTime(0.48, now);
          noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
          noise.connect(filter);
          filter.connect(noiseGain);
          noiseGain.connect(dest);
          noise.start(now);
          noise.stop(now + 0.02);
        } catch {}
        return;
      }
      
      // 3. NUMBERS & SYMBOLS: Brighter metallic snapping clack (Top of keyboard plate)
      const isNumberOrSymbol = /^[0-9\-\=\[\]\\\;\'\,\.\/\`]$/.test(key);
      if (isNumberOrSymbol) {
        const pitchOffset = Math.random() * 30;
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(980 + pitchOffset, now);
        osc1.frequency.exponentialRampToValueAtTime(320, now + 0.014);
        gain1.gain.setValueAtTime(0.74, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.014);
        osc1.connect(gain1);
        gain1.connect(dest);
        osc1.start(now);
        osc1.stop(now + 0.014);

        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(680 + pitchOffset, now);
        osc2.frequency.exponentialRampToValueAtTime(220, now + 0.018);
        gain2.gain.setValueAtTime(0.60, now);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
        osc2.connect(gain2);
        gain2.connect(dest);
        osc2.start(now);
        osc2.stop(now + 0.018);

        try {
          const bufferSize = ctx.sampleRate * 0.012;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(750, now);
          const noiseGain = ctx.createGain();
          noiseGain.gain.setValueAtTime(0.42, now);
          noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.012);
          noise.connect(filter);
          filter.connect(noiseGain);
          noiseGain.connect(dest);
          noise.start(now);
          noise.stop(now + 0.012);
        } catch {}
        return;
      }
      
      // 4. FUNCTIONAL / SYSTEM / ARROW KEYS: Ultra-clean precision switch click
      const isFnOrArrow = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Escape', 'Delete', 'Insert', 'Home', 'End', 'PageUp', 'PageDown'].includes(key);
      if (isFnOrArrow) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1100, now);
        osc.frequency.exponentialRampToValueAtTime(450, now + 0.012);
        gain.gain.setValueAtTime(0.65, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.012);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.012);
        
        try {
          const bufferSize = ctx.sampleRate * 0.01;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(900, now);
          const noiseGain = ctx.createGain();
          noiseGain.gain.setValueAtTime(0.38, now);
          noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.01);
          noise.connect(filter);
          filter.connect(noiseGain);
          noiseGain.connect(dest);
          noise.start(now);
          noise.stop(now + 0.01);
        } catch {}
        return;
      }
      
      // 5. STANDARD ALPHABETICAL KEYS (A-Z): Replicates natural mechanical spacing clack
      // Pitch-shifted dynamically based on character code so every single letter sounds unique!
      const charCode = key.toLowerCase().charCodeAt(0);
      const characterPitchShift = !isNaN(charCode) ? ((charCode % 7) * 20 - 60) : 0; // consistent per-key shift (-60Hz to +60Hz)
      const randomPitchOffset = Math.random() * 30; // organic finger-strike variance
      
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(850 + characterPitchShift + randomPitchOffset, now);
      osc1.frequency.exponentialRampToValueAtTime(280, now + 0.015);
      
      gain1.gain.setValueAtTime(0.78, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.015);
      
      osc1.connect(gain1);
      gain1.connect(dest);
      osc1.start(now);
      osc1.stop(now + 0.015);
      
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(550 + characterPitchShift + randomPitchOffset, now);
      osc2.frequency.exponentialRampToValueAtTime(160, now + 0.025);
      
      gain2.gain.setValueAtTime(0.65, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
      
      osc2.connect(gain2);
      gain2.connect(dest);
      osc2.start(now);
      osc2.stop(now + 0.025);
      
      try {
        const bufferSize = ctx.sampleRate * 0.015;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(650, now);
        filter.Q.setValueAtTime(2.0, now);
        
        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.48, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);
        
        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(dest);
        noise.start(now);
        noise.stop(now + 0.015);
      } catch {}
    } else if (type === 'boot-chime') {
      // 💧 ORGANIC WATER BUBBLE PLOP
      const startFreq = customFreq || 350;
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(startFreq * 2.2, now + 0.07);
      
      gainNode.gain.setValueAtTime(0.45, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      
      osc.connect(gainNode);
      gainNode.connect(dest);
      
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (type === 'boot-pop') {
      // 🌊 Deep Resonant Water Ripple / Rise Splash
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.16);
      
      gainNode.gain.setValueAtTime(0.55, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      
      osc.connect(gainNode);
      gainNode.connect(dest);
      
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (type === 'boot-click') {
      // 💧 Tiny, Smooth Bubble Drop Drip
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(450, now);
      osc.frequency.exponentialRampToValueAtTime(950, now + 0.03);
      
      gainNode.gain.setValueAtTime(0.38, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      
      osc.connect(gainNode);
      gainNode.connect(dest);
      
      osc.start(now);
      osc.stop(now + 0.03);
    } else if (type === 'boot-wipe') {
      // 🚀 NES Sci-Fi Ascension Chime with Warm Retro Welcoming Grand Chord Climax!
      // Incredibly rich, welcoming, nostalgic, and spectacularly polished ("wah" effect)!
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99]; // C4, E4, G4, C5, E5, G5 (Clean ascension arpeggio)
      
      // 1. Play the clean ascending arpeggio notes
      notes.forEach((freq, idx) => {
        const time = now + idx * 0.055; // Slightly tighter arpeggio for a clean rise
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, time);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, time + 0.22);
        
        gainNode.gain.setValueAtTime(0.26, time);
        gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.28);
        
        osc.connect(gainNode);
        gainNode.connect(dest);
        osc.start(time);
        osc.stop(time + 0.28);
      });

      // 2. Play the Grand Welcoming C-Major 7th Chord Swell
      // Plays right at the climax (index 6, offset 330ms) to greet the user warmly!
      const climaxTime = now + 6 * 0.055;
      const chordNotes = [261.63, 329.63, 392.00, 493.88, 523.25]; // C4, E4, G4, B4, C5 (Warm, glowing Major 7th chord)
      const chordDuration = 0.85; // Long, beautiful sustained ring
      
      chordNotes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        // Lush warm mixture of triangle waves for thickness and sine waves for clarity
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, climaxTime);
        
        // Sweet chiptune pitch vibrato to make the welcoming chord feel alive
        osc.frequency.linearRampToValueAtTime(freq * 1.008, climaxTime + 0.18);
        osc.frequency.linearRampToValueAtTime(freq * 0.992, climaxTime + 0.36);
        osc.frequency.linearRampToValueAtTime(freq, climaxTime + chordDuration);
        
        // SWELL ENVELOPE: Swells from 0 to welcoming volume over 90ms, then fades out beautifully
        gainNode.gain.setValueAtTime(0, climaxTime);
        gainNode.gain.linearRampToValueAtTime(0.16, climaxTime + 0.09); // warm "wah" swell
        gainNode.gain.exponentialRampToValueAtTime(0.001, climaxTime + chordDuration);
        
        osc.connect(gainNode);
        gainNode.connect(dest);
        osc.start(climaxTime);
        osc.stop(climaxTime + chordDuration);
      });

      // 3. Ultra-Pure High Star Sparkle (C6 & C7) at the peak of the swell
      // Rings out exactly at the climax to add the perfect magical, crystalline welcome "Ting!"
      const sparkleTime = climaxTime + 0.09; // Triggers exactly at the peak of the warm swell
      const sparkles = [1046.50, 2093.00]; // C6 & C7 (Sparkle octave)
      
      sparkles.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        osc.type = 'sine'; // Ultra-clean star sparkle
        osc.frequency.setValueAtTime(freq, sparkleTime);
        
        gainNode.gain.setValueAtTime(0, sparkleTime);
        gainNode.gain.linearRampToValueAtTime(idx === 1 ? 0.12 : 0.20, sparkleTime + 0.015);
        gainNode.gain.exponentialRampToValueAtTime(0.001, sparkleTime + 0.7);
        
        osc.connect(gainNode);
        gainNode.connect(dest);
        osc.start(sparkleTime);
        osc.stop(sparkleTime + 0.7);
      });
    } else if (type === 'jiji-meow') {
      // 🐱 A cute, retro, chiptune kitten meow!
      // Triangle wave sweeps from 520Hz up to 900Hz, then sine wave slopes down to 720Hz.
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      
      osc.frequency.setValueAtTime(520, now);
      // Sweeps upward like a kitty mew!
      osc.frequency.exponentialRampToValueAtTime(900, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(720, now + 0.16);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.16);
      
      // Layer a tiny soft high frequency to mimic the squeakiness of a little kitten
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1400, now);
      osc2.frequency.exponentialRampToValueAtTime(1800, now + 0.06);
      osc2.frequency.exponentialRampToValueAtTime(1200, now + 0.14);
      
      gain2.gain.setValueAtTime(0, now);
      gain2.gain.linearRampToValueAtTime(0.08, now + 0.015);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      
      osc2.connect(gain2);
      gain2.connect(dest);
      osc2.start(now);
      osc2.stop(now + 0.14);
    } else if (type === 'jiji-select') {
      // 🕹️ Bright, retro-arcade double jump select sound (E5 -> B5)!
      // Super snappy and responsive.
      const coinTime1 = now;
      const coinTime2 = now + 0.055;
      
      // Note 1: E5 (659.25 Hz)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(659.25, coinTime1);
      gain1.gain.setValueAtTime(0, coinTime1);
      gain1.gain.linearRampToValueAtTime(0.25, coinTime1 + 0.005);
      gain1.gain.exponentialRampToValueAtTime(0.001, coinTime1 + 0.07);
      osc1.connect(gain1);
      gain1.connect(dest);
      osc1.start(coinTime1);
      osc1.stop(coinTime1 + 0.07);
      
      // Note 2: B5 (987.77 Hz)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(987.77, coinTime2);
      gain2.gain.setValueAtTime(0, coinTime2);
      gain2.gain.linearRampToValueAtTime(0.25, coinTime2 + 0.005);
      gain2.gain.exponentialRampToValueAtTime(0.001, coinTime2 + 0.18);
      osc2.connect(gain2);
      gain2.connect(dest);
      osc2.start(coinTime2);
      osc2.stop(coinTime2 + 0.18);
    } else if (type === 'jiji-type') {
      // ⌨️ Cute mechanical / typewriter bubble click per letter!
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now); // High pure tone
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);
      
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.015);
    } else if (type === 'jiji-print') {
      // 📟 Retro terminal line readout tick (satisfying dot matrix printer feel)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.018);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
      
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.018);
    } else if (type === 'jiji-beep') {
      // 📟 Clean diagnostic status beep
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(950, now);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.045);
    } else if (type === 'jiji-unlock') {
      // 🏆 Zelda-styled Grand Secret/Unlock Fanfare arpeggio!
      // C5 -> E5 -> G5 -> C6 -> E6 -> Grand Sustained major chord block!
      const arpeggioNotes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
      const noteDuration = 0.05;
      const spacing = 0.045;
      
      arpeggioNotes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * spacing);
        
        gainNode.gain.setValueAtTime(0, now + idx * spacing);
        gainNode.gain.linearRampToValueAtTime(0.18, now + idx * spacing + 0.004);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + idx * spacing + 0.12);
        
        osc.connect(gainNode);
        gainNode.connect(dest);
        osc.start(now + idx * spacing);
        osc.stop(now + idx * spacing + 0.12);
      });
      
      // Warm Major Chord Resolution at the climax!
      const resolutionTime = now + arpeggioNotes.length * spacing;
      const resolutionChord = [523.25, 659.25, 783.99, 1046.50]; // Warm C Major
      
      resolutionChord.forEach(freq => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = 'triangle'; // Organic retro warmth
        osc.frequency.setValueAtTime(freq, resolutionTime);
        
        gainNode.gain.setValueAtTime(0, resolutionTime);
        gainNode.gain.linearRampToValueAtTime(0.14, resolutionTime + 0.015);
        gainNode.gain.exponentialRampToValueAtTime(0.001, resolutionTime + 0.85);
        
        osc.stop(resolutionTime + 0.85);
      });
    } else if (type === 'game-back') {
      // 🕹️ Satisfying retro-arcade downward stage-clear slide (G5 -> D5 -> B4 -> G4)
      const notes = [783.99, 587.33, 493.88, 392.00];
      const spacing = 0.045;
      
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = 'triangle'; // Clean retro chiptune
        osc.frequency.setValueAtTime(freq, now + idx * spacing);
        
        gainNode.gain.setValueAtTime(0, now + idx * spacing);
        gainNode.gain.linearRampToValueAtTime(0.18, now + idx * spacing + 0.005);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + idx * spacing + 0.12);
        
        osc.connect(gainNode);
        gainNode.connect(dest);
        osc.start(now + idx * spacing);
        osc.stop(now + idx * spacing + 0.12);
      });
    } else if (type === 'game-close') {
      // 🔌 Satisfying retro computer power-down sweep (descending pitch drop)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.22);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.22);
      
      // Layer a tiny metallic sine wave click at the very start
      const clickOsc = ctx.createOscillator();
      const clickGain = ctx.createGain();
      clickOsc.type = 'sine';
      clickOsc.frequency.setValueAtTime(1200, now);
      clickGain.gain.setValueAtTime(0, now);
      clickGain.gain.linearRampToValueAtTime(0.15, now + 0.002);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
      
      clickOsc.connect(clickGain);
      clickGain.connect(dest);
      clickOsc.start(now);
      clickOsc.stop(now + 0.02);
    } else if (type === 'system-shutdown') {
      // 🔌 Realistic CRT mechanical switch click + high-frequency tube discharge squeal!
      // 1. Mechanical "click"
      const oscClick = ctx.createOscillator();
      const gainClick = ctx.createGain();
      oscClick.type = 'triangle';
      oscClick.frequency.setValueAtTime(120, now);
      oscClick.frequency.exponentialRampToValueAtTime(10, now + 0.05);
      
      gainClick.gain.setValueAtTime(0.2, now);
      gainClick.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      
      oscClick.connect(gainClick);
      gainClick.connect(dest);
      oscClick.start(now);
      oscClick.stop(now + 0.05);
      
      // 2. High-frequency squeal of the tube fading out
      const oscSqueal = ctx.createOscillator();
      const gainSqueal = ctx.createGain();
      oscSqueal.type = 'sine';
      oscSqueal.frequency.setValueAtTime(8000, now);
      oscSqueal.frequency.exponentialRampToValueAtTime(100, now + 0.35);
      
      gainSqueal.gain.setValueAtTime(0, now);
      gainSqueal.gain.linearRampToValueAtTime(0.08, now + 0.01);
      gainSqueal.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      
      oscSqueal.connect(gainSqueal);
      gainSqueal.connect(dest);
      oscSqueal.start(now);
      oscSqueal.stop(now + 0.35);
    } else if (type === 'system-power-on') {
      // 🔌 Realistic CRT mechanical switch click + rising high-frequency electrical squeal!
      // 1. Heavy mechanical "click"
      const oscClick = ctx.createOscillator();
      const gainClick = ctx.createGain();
      oscClick.type = 'triangle';
      oscClick.frequency.setValueAtTime(150, now);
      oscClick.frequency.exponentialRampToValueAtTime(30, now + 0.06);
      
      gainClick.gain.setValueAtTime(0.35, now);
      gainClick.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      
      oscClick.connect(gainClick);
      gainClick.connect(dest);
      oscClick.start(now);
      oscClick.stop(now + 0.06);
      
      // 2. High-frequency tube power-on warm up hum / squeal (Sweeping upwards rapidly!)
      const oscSqueal = ctx.createOscillator();
      const gainSqueal = ctx.createGain();
      oscSqueal.type = 'sine';
      oscSqueal.frequency.setValueAtTime(120, now);
      oscSqueal.frequency.exponentialRampToValueAtTime(14000, now + 0.6);
      
      gainSqueal.gain.setValueAtTime(0, now);
      gainSqueal.gain.linearRampToValueAtTime(0.12, now + 0.12);
      gainSqueal.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      
      oscSqueal.connect(gainSqueal);
      gainSqueal.connect(dest);
      oscSqueal.start(now);
      oscSqueal.stop(now + 0.6);
    }
  } catch (err) {
    console.warn('Web Audio synthesis failed:', err);
  }
}

export function useSound() {
  const [muted, setMuted] = useState(globalMuted);

  useEffect(() => {
    setMuted(globalMuted);
  }, []);

  const play = useCallback((type: 'click' | 'open' | 'close' | 'minimize' | 'maximize' | 'error' | 'keypress' | 'spacepress' | 'boot-chime' | 'boot-click' | 'boot-pop' | 'boot-wipe' | 'jiji-meow' | 'jiji-select' | 'jiji-type' | 'jiji-print' | 'jiji-beep' | 'jiji-unlock' | 'game-back' | 'game-close' | 'system-shutdown' | 'system-power-on', keyStr?: string, customFreq?: number) => {
    playSystemSound(type, keyStr, customFreq);
  }, []);

  const toggleMute = useCallback(() => {
    globalMuted = !globalMuted;
    localStorage.setItem('ryuk_muted', globalMuted ? 'true' : 'false');
    setMuted(globalMuted);
  }, []);

  return { play, isMuted: muted, toggleMute };
}
