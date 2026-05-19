'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useJiji } from '@/contexts/JijiContext';
import { useSound, playSystemSound } from '@/hooks/useSound';
import JijiTvOverlay from './JijiTvOverlay';
import './JijiEasterEgg.css';

// ─── Dialog lines for each click ─────────────────────────
const DIALOGS = [
  "*Yawn*... Can't a cat get some sleep around here?",
  "Stop poking me! You're ruining my beauty sleep.",
  "You're bored, aren't you? What do you want to do?",
];

// ─── Typewriter per-character animation via state ─────────
function TypewriterText({
  text,
  onComplete,
}: {
  text: string;
  onComplete?: () => void;
}) {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    let i = 0;
    setDisplayedText('');
    const interval = setInterval(() => {
      setDisplayedText(text.slice(0, i + 1));
      
      // Play retro chiptune typewriter sound for each letter (excluding spaces)
      const nextChar = text[i];
      if (nextChar && nextChar !== ' ') {
        playSystemSound('jiji-type');
      }

      i++;
      if (i >= text.length) {
        clearInterval(interval);
        onComplete?.();
      }
    }, 40); // 40ms per char
    
    return () => clearInterval(interval);
  }, [text, onComplete]);

  return <span className="jiji-typewriter">{displayedText}</span>;
}

// ─── Blinking Cursor ─────────────────────────────────────
function BlinkingCursor() {
  return (
    <motion.span
      className="jiji-cursor"
      animate={{ opacity: [1, 0, 1] }}
      transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
    >
      █
    </motion.span>
  );
}

interface JijiEasterEggProps {
  onTriggerGame: () => void;
}

export default function JijiEasterEgg({ onTriggerGame }: JijiEasterEggProps) {
  const { isJijiUnlocked } = useJiji();
  const { play } = useSound();
  const [clickCount, setClickCount] = useState(0); // 0 = no dialog, 1-3 = dialog index
  const [isTyping, setIsTyping] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const [showCursor, setShowCursor] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [hasTriggeredOnce, setHasTriggeredOnce] = useState(false);

  // Blink effect every 2 seconds when awake
  useEffect(() => {
    if (!isJijiUnlocked) return;
    
    const interval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 150); // Blink duration 150ms
    }, 2000);
    
    return () => clearInterval(interval);
  }, [isJijiUnlocked]);

  // Reset state if jiji gets re-locked (shouldn't happen, but safety)
  useEffect(() => {
    if (!isJijiUnlocked) {
      setClickCount(0);
      setShowBubble(false);
      setIsTyping(false);
      setShowOptions(false);
    }
  }, [isJijiUnlocked]);

  // Listen for external trigger to open TV (from SwitchGame Back button)
  useEffect(() => {
    const handleOpenTv = () => {
      setShowOptions(true);
    };
    window.addEventListener('open-jiji-tv', handleOpenTv);
    return () => window.removeEventListener('open-jiji-tv', handleOpenTv);
  }, []);

  const handleClick = useCallback(() => {
    // Phase A: no reaction at all when locked
    if (!isJijiUnlocked) return;

    // Snappy chiptune mew sound!
    play('jiji-meow');

    // Don't allow clicks while typing
    if (isTyping) return;

    if (hasTriggeredOnce) {
      // Re-trigger TV options immediately without any text bubble
      setShowBubble(false);
      setShowOptions(true);
      return;
    }

    const nextClick = clickCount + 1;
    if (nextClick > 3) return; // Already exhausted all dialogs

    setClickCount(nextClick);
    setShowBubble(true);
    setIsTyping(true);
    setShowCursor(true);
    setShowOptions(false);
  }, [isJijiUnlocked, isTyping, clickCount, hasTriggeredOnce, play]);

  const handleTypewriterComplete = useCallback(() => {
    setIsTyping(false);
    // Let the cursor blink for a moment after typing finishes
    setTimeout(() => setShowCursor(false), 1500);

    // After dialog 3 finishes, show options
    if (clickCount === 3 && !showOptions) {
      setTimeout(() => {
        setShowOptions(true);
        setHasTriggeredOnce(true);
        setShowBubble(false); // Hide bubble once options open
      }, 500);
    }
  }, [clickCount, showOptions]);

  const currentDialog = clickCount > 0 ? DIALOGS[clickCount - 1] : '';

  return (
    <>
      <AnimatePresence>
        {showOptions && (
          <JijiTvOverlay 
            onClose={() => {
              setShowOptions(false);
              setShowBubble(false);
              if (!hasTriggeredOnce) {
                setClickCount(0);
              }
            }}
            onTriggerDriveThru={() => {
              setShowOptions(false);
              setShowBubble(false);
              if (!hasTriggeredOnce) {
                setClickCount(0);
              }
              if (onTriggerGame) onTriggerGame();
            }}
          />
        )}
      </AnimatePresence>

      <div className="jiji-container">
        {/* Chat Bubble */}
      <AnimatePresence mode="wait">
        {showBubble && clickCount > 0 && (
          <motion.div
            key={`bubble-${clickCount}`}
            className="jiji-bubble"
            style={{ left: '50%' }}
            initial={{ opacity: 0, y: 10, scale: 0.8, x: '-50%' }}
            animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
            exit={{ opacity: 0, y: 5, scale: 0.9, x: '-50%' }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          >
            <div className="jiji-bubble-content font-pixel">
              <TypewriterText
                key={`tw-${clickCount}`}
                text={currentDialog}
                onComplete={handleTypewriterComplete}
              />
              {showCursor && <BlinkingCursor />}
            </div>
            <div className="jiji-bubble-tail" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Jiji Cat */}
      <motion.div
        className="jiji-sprite"
        onClick={handleClick}
        onContextMenu={() => {
          play('jiji-meow');
        }}
        whileHover={isJijiUnlocked ? { scale: 1.08 } : {}}
        whileTap={isJijiUnlocked ? { scale: 0.95 } : {}}
        style={{ cursor: isJijiUnlocked ? 'pointer' : 'default' }}
      >
        <AnimatePresence>
          {isJijiUnlocked ? (
            <motion.img
              key="jiji-awake"
              src={isBlinking ? "/jiji_merem.png" : "/jiji_melek.png"}
              alt="Jiji the Cat (Awake)"
              className="jiji-img"
              initial={{ opacity: 0, scaleY: 0.6, scaleX: 1.2, y: 15 }}
              animate={{ opacity: 1, scaleY: 1, scaleX: 1, y: 0 }}
              exit={{ opacity: 0, scaleY: 0.6, scaleX: 1.2, y: 15 }}
              transition={{ 
                type: 'spring',
                stiffness: 300,
                damping: 12,
                mass: 0.6
              }}
              style={{ willChange: 'transform, opacity' }}
              draggable={false}
            />
          ) : (
            <motion.img
              key="jiji-sleeping"
              src="/jiji_merem.png"
              alt="Jiji the Cat (Sleeping)"
              className="jiji-img"
              initial={{ opacity: 0, scaleY: 0.6, scaleX: 1.2, y: 15 }}
              animate={{ opacity: 1, scaleY: 1, scaleX: 1, y: 0 }}
              exit={{ opacity: 0, scaleY: 0.6, scaleX: 1.2, y: 15 }}
              transition={{ 
                type: 'spring',
                stiffness: 300,
                damping: 12,
                mass: 0.6
              }}
              style={{ willChange: 'transform, opacity' }}
              draggable={false}
            />
          )}
        </AnimatePresence>

        {/* Zzz animation when sleeping */}
        {!isJijiUnlocked && (
          <div className="jiji-zzz">
            <span>z</span>
            <span>z</span>
            <span>Z</span>
          </div>
        )}
      </motion.div>
    </div>
    </>
  );
}
