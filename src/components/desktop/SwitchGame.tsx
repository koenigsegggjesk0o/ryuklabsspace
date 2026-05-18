import React from 'react';
import { motion } from 'framer-motion';
import { useSound } from '@/hooks/useSound';
import DriveThruGame from './drivethru/DriveThruGame';

interface SwitchGameProps {
  onClose: () => void;
}

export default function SwitchGame({ onClose }: SwitchGameProps) {
  const { play } = useSound();

  return (
    <motion.div 
      className="switch-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(12px)',
        zIndex: 99999, // Cover the macOS menubar perfectly
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <button 
        onClick={() => {
          play('game-back');
          onClose();
          window.dispatchEvent(new Event('open-jiji-tv'));
        }}
        style={{
          position: 'absolute',
          top: '30px',
          left: '40px',
          background: 'rgba(255, 255, 255, 0.1)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: '25px',
          padding: '10px 20px',
          color: 'white',
          fontSize: '12px',
          fontFamily: "'Press Start 2P', monospace",
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 100000,
          transition: 'all 0.2s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
          e.currentTarget.style.transform = 'scale(1.05)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
          e.currentTarget.style.transform = 'scale(1)';
        }}
      >
        {'< BACK TO JIJI'}
      </button>

      <button 
        onClick={() => {
          play('game-close');
          onClose();
        }}
        style={{
          position: 'absolute',
          top: '30px',
          right: '40px',
          background: 'rgba(255, 255, 255, 0.1)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: '50%',
          width: '50px',
          height: '50px',
          color: 'white',
          fontSize: '30px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 100000,
          transition: 'all 0.2s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
          e.currentTarget.style.transform = 'scale(1.1)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
          e.currentTarget.style.transform = 'scale(1)';
        }}
      >
        &times;
      </button>

      <motion.div 
        initial={{ y: '50px', scale: 0.9, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: '50px', scale: 0.9, opacity: 0, transition: { duration: 0.2 } }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      >
        <DriveThruGame />
      </motion.div>
    </motion.div>
  );
}
