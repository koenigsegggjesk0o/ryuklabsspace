import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './ArcadeGame.css';

interface Question {
  question: string;
  options: string[];
  correctAnswer: number; // Index of correct option (0-3)
}

const QUESTIONS: Question[] = [
  {
    question: "Take me to Paris?",
    options: ["No way", "Maybe later", "No problem", "Who are you?"],
    correctAnswer: 2
  },
  {
    question: "When is your birthday?",
    options: ["Jan 1", "Feb 14", "Feb 15", "March 10"],
    correctAnswer: 2
  },
  {
    question: "What is your sister's pet's name?",
    options: ["Steamed buns", "Hot dog", "Dumpling", "Mochi"],
    correctAnswer: 0
  }
];

interface ArcadeGameProps {
  onClose: () => void;
}

export default function ArcadeGame({ onClose }: ArcadeGameProps) {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState(0);
  const [gameStatus, setGameStatus] = useState<'playing' | 'gameover' | 'won'>('playing');
  
  // State for tactile button press styling
  const [activeButton, setActiveButton] = useState<string | null>(null);

  // Polaroid 3D State
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const polaroidRef = useRef<HTMLImageElement>(null);
  const lastMousePos = useRef({ x: 0, y: 0 });

  const handleKeyDown = (e: KeyboardEvent) => {
    setActiveButton(e.key);

    if (gameStatus === 'playing') {
      if (e.key === 'ArrowUp') {
        setSelectedOptionIdx(prev => (prev >= 2 ? prev - 2 : prev)); // Move up in 2x2 grid
      } else if (e.key === 'ArrowDown') {
        setSelectedOptionIdx(prev => (prev <= 1 ? prev + 2 : prev)); // Move down
      } else if (e.key === 'ArrowLeft') {
        setSelectedOptionIdx(prev => (prev % 2 !== 0 ? prev - 1 : prev)); // Move left
      } else if (e.key === 'ArrowRight') {
        setSelectedOptionIdx(prev => (prev % 2 === 0 ? prev + 1 : prev)); // Move right
      } else if (e.key === 'Enter' || e.key === ' ') {
        handleAnswer();
      }
    } else if (gameStatus === 'gameover' || gameStatus === 'won') {
      if (e.key === 'Enter' || e.key === ' ') {
        setGameStatus('playing');
        setCurrentQuestionIdx(0);
        setSelectedOptionIdx(0);
      }
    }
  };

  const handleKeyUp = () => {
    setActiveButton(null);
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [selectedOptionIdx, gameStatus]); // Dependencies needed for latest state in handler

  const handleAnswer = () => {
    if (gameStatus !== 'playing') return;
    
    const currentQ = QUESTIONS[currentQuestionIdx];
    if (selectedOptionIdx === currentQ.correctAnswer) {
      // Correct!
      if (currentQuestionIdx < QUESTIONS.length - 1) {
        setCurrentQuestionIdx(prev => prev + 1);
        setSelectedOptionIdx(0); // Reset selection
      } else {
        // Won!
        setGameStatus('won');
      }
    } else {
      // Wrong! Instant fail
      setGameStatus('gameover');
    }
  };

  // Virtual Button Handlers
  const handleVirtualPress = (action: string) => {
    setActiveButton(action);

    if (gameStatus === 'playing') {
      if (action === 'ArrowUp') setSelectedOptionIdx(prev => (prev >= 2 ? prev - 2 : prev));
      if (action === 'ArrowDown') setSelectedOptionIdx(prev => (prev <= 1 ? prev + 2 : prev));
      if (action === 'ArrowLeft') setSelectedOptionIdx(prev => (prev % 2 !== 0 ? prev - 1 : prev));
      if (action === 'ArrowRight') setSelectedOptionIdx(prev => (prev % 2 === 0 ? prev + 1 : prev));
      if (action === 'Enter') handleAnswer();
    } else if (gameStatus === 'gameover' || gameStatus === 'won') {
      if (action === 'Enter') {
        setGameStatus('playing');
        setCurrentQuestionIdx(0);
        setSelectedOptionIdx(0);
      }
    }
  };

  const handleVirtualRelease = () => {
    setActiveButton(null);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (gameStatus !== 'won') return;
    setIsDragging(true);
    lastMousePos.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || gameStatus !== 'won') return;
    
    const deltaX = e.clientX - lastMousePos.current.x;
    const deltaY = e.clientY - lastMousePos.current.y;
    
    const sensitivity = 0.5; // Adjust this to make it slower/faster
    
    setRotateX(prev => prev - (deltaY * sensitivity));
    setRotateY(prev => prev + (deltaX * sensitivity));
    
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    // Removed resetting to 0 so it stays in the position the user dragged it to
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <motion.div 
      className="arcade-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <button className="close-arcade-btn" onClick={onClose}>&times;</button>

      {/* The Polaroid Reward (renders on top of everything when won) */}
      <AnimatePresence>
        {gameStatus === 'won' && (
          <motion.div 
            className="polaroid-container"
            initial={{ bottom: -300, scale: 0.5, rotateZ: 0 }}
            animate={{ 
              bottom: '50%', 
              y: '50%', // Centers vertically
              scale: 1.5, 
              rotateZ: 5 // Slight tilt as requested
            }}
            exit={{ bottom: -500, scale: 0.5, opacity: 0, transition: { duration: 0.3 } }}
            transition={{ type: 'spring', damping: 15, stiffness: 50 }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ touchAction: 'none' }} // Prevent scrolling on mobile while dragging
          >
            <img 
              ref={polaroidRef}
              src="/yuan pixell.png" 
              alt="Special Someone" 
              className="polaroid-image-raw"
              style={{
                transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                transition: isDragging ? 'none' : 'transform 0.3s ease-out'
              }}
              draggable={false} // Prevent default image drag
            />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        className="arcade-machine"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%', transition: { type: 'spring', damping: 25, stiffness: 120 } }}
        transition={{ type: 'spring', damping: 20, stiffness: 100 }}
      >
        <div className="arcade-speakers">
          {[...Array(20)].map((_, i) => <div key={i} className="speaker-dot" />)}
        </div>

        <div className="arcade-monitor-bezel">
          <div className="arcade-screen">
            {gameStatus === 'playing' && (
              <>
                <div className="game-title">LEVEL {currentQuestionIdx + 1}</div>
                <div className="game-question">
                  {QUESTIONS[currentQuestionIdx].question}
                </div>
                
                <div className="game-options">
                  {QUESTIONS[currentQuestionIdx].options.map((opt, idx) => {
                    const letter = ['A', 'B', 'C', 'D'][idx];
                    return (
                      <div 
                        key={idx} 
                        className={`game-option ${selectedOptionIdx === idx ? 'selected' : ''}`}
                      >
                        {letter}) {opt}
                      </div>
                    );
                  })}
                </div>

                <div className="game-instructions">
                  USE <span className="arrow-icon">↑</span><span className="arrow-icon">↓</span><span className="arrow-icon">←</span><span className="arrow-icon">→</span> TO MOVE, A TO SELECT
                </div>
              </>
            )}

            {gameStatus === 'gameover' && (
              <div className="game-over-screen">
                <h2>GAME OVER</h2>
                <p style={{fontSize: '8px', color: '#fff', marginTop: '20px', textShadow: 'none'}}>PRESS A TO RESTART</p>
              </div>
            )}

            {gameStatus === 'won' && (
              <div className="game-over-screen" style={{color: '#39ff14', textShadow: '0 0 10px #39ff14'}}>
                <h2>YOU WIN!</h2>
                <p style={{fontSize: '8px', color: '#fff', marginTop: '20px', textShadow: 'none'}}>PRINTING PRIZE...<br/><br/>PRESS A TO RESTART</p>
              </div>
            )}
          </div>
        </div>

        <div className="arcade-controls">
          <div className="d-pad">
            <div className="d-pad-center"></div>
            <button 
              className={`d-pad-btn d-pad-up ${activeButton === 'ArrowUp' ? 'active' : ''}`}
              onPointerDown={() => handleVirtualPress('ArrowUp')}
              onPointerUp={handleVirtualRelease}
              onPointerLeave={handleVirtualRelease}
            />
            <button 
              className={`d-pad-btn d-pad-right ${activeButton === 'ArrowRight' ? 'active' : ''}`}
              onPointerDown={() => handleVirtualPress('ArrowRight')}
              onPointerUp={handleVirtualRelease}
              onPointerLeave={handleVirtualRelease}
            />
            <button 
              className={`d-pad-btn d-pad-down ${activeButton === 'ArrowDown' ? 'active' : ''}`}
              onPointerDown={() => handleVirtualPress('ArrowDown')}
              onPointerUp={handleVirtualRelease}
              onPointerLeave={handleVirtualRelease}
            />
            <button 
              className={`d-pad-btn d-pad-left ${activeButton === 'ArrowLeft' ? 'active' : ''}`}
              onPointerDown={() => handleVirtualPress('ArrowLeft')}
              onPointerUp={handleVirtualRelease}
              onPointerLeave={handleVirtualRelease}
            />
          </div>

          <div className="action-buttons">
            <div className="action-btn-container">
              <button 
                className={`action-btn blue ${activeButton === 'b' ? 'active' : ''}`}
                onPointerDown={() => handleVirtualPress('b')}
                onPointerUp={handleVirtualRelease}
                onPointerLeave={handleVirtualRelease}
              />
              <span className="action-label">B</span>
            </div>
            <div className="action-btn-container">
              <button 
                className={`action-btn ${activeButton === 'Enter' || activeButton === 'a' ? 'active' : ''}`}
                onPointerDown={() => handleVirtualPress('Enter')}
                onPointerUp={handleVirtualRelease}
                onPointerLeave={handleVirtualRelease}
              />
              <span className="action-label">A</span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
