'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { playSystemSound } from '@/hooks/useSound';
import './StickyNotes.css';

interface Note {
  id: string;
  text: string;
  x: number;
  y: number;
  color: 'yellow' | 'pink' | 'blue' | 'green';
  width: number;
  height: number;
}

const NOTE_COLORS = {
  yellow: { bg: '#fff0a6', border: '#e6c864', line: 'rgba(230, 200, 100, 0.25)', text: '#4a3d13' },
  pink: { bg: '#ffcce0', border: '#e69bb4', line: 'rgba(230, 150, 180, 0.25)', text: '#4d192d' },
  blue: { bg: '#cce6ff', border: '#8cbcd7', line: 'rgba(140, 180, 230, 0.25)', text: '#13354d' },
  green: { bg: '#ccffd6', border: '#8ce6a0', line: 'rgba(140, 220, 160, 0.25)', text: '#134d1e' },
};

const SAVE_KEY = 'ryuk-sticky-notes';

export default function StickyNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const notesRef = useRef<Note[]>([]);
  const activeDragRef = useRef<{ id: string; startX: number; startY: number; noteX: number; noteY: number } | null>(null);

  // Sync ref with state to prevent stale closures in drag event handlers
  useEffect(() => {
    notesRef.current = notes;
  }, [notes]);

  // Load from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(SAVE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Force-reset any existing welcome note (or note containing welcome text) to be in the top-left corner, yellow, and empty!
          let updated = parsed.map((note: Note) => {
            if (note.id === 'welcome-note' || note.text.includes('Ryuk OS Quick Note') || note.text.includes('Drag me anywhere')) {
              return {
                ...note,
                id: 'welcome-note',
                text: '',
                x: 40,
                y: 80,
                color: 'yellow' as const,
              };
            }
            return note;
          });

          // If we have the empty welcome-note, filter out other empty notes to avoid duplicate clutter!
          const hasWelcomeNote = updated.some(n => n.id === 'welcome-note');
          if (hasWelcomeNote) {
            updated = updated.filter(n => n.id === 'welcome-note' || n.text.trim() !== '');
          }

          setNotes(updated);
          localStorage.setItem(SAVE_KEY, JSON.stringify(updated));
          return;
        }
      }
      
      // Initial note in the top-left corner, empty by default!
      const defaultNote: Note = {
        id: 'welcome-note',
        text: '',
        x: 40,
        y: 80,
        color: 'yellow',
        width: 240,
        height: 240,
      };
      setNotes([defaultNote]);
      localStorage.setItem(SAVE_KEY, JSON.stringify([defaultNote]));
    } catch {}
  }, []);

  // Save to localStorage
  const saveNotes = (updated: Note[]) => {
    setNotes(updated);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(updated));
    } catch {}
  };

  // Add new note
  const addNote = (x: number = 200, y: number = 200, color: Note['color'] = 'yellow') => {
    const newNote: Note = {
      id: `note-${Date.now()}`,
      text: '',
      x: Math.max(20, Math.min(x, window.innerWidth - 260)),
      y: Math.max(50, Math.min(y, window.innerHeight - 280)),
      color,
      width: 240,
      height: 240,
    };
    const updated = [...notes, newNote];
    saveNotes(updated);
    playSystemSound('click');
  };

  // Listen to custom "add-sticky-note" event
  useEffect(() => {
    const handleAdd = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      const x = detail?.x ?? 200;
      const y = detail?.y ?? 200;
      const color = detail?.color ?? 'yellow';
      addNote(x, y, color);
    };
    window.addEventListener('add-sticky-note', handleAdd);
    return () => window.removeEventListener('add-sticky-note', handleAdd);
  }, [notes]);

  const updateNoteText = (id: string, text: string) => {
    const updated = notes.map(n => (n.id === id ? { ...n, text } : n));
    saveNotes(updated);
  };

  const changeNoteColor = (id: string, color: Note['color']) => {
    const updated = notes.map(n => (n.id === id ? { ...n, color } : n));
    saveNotes(updated);
    playSystemSound('click');
  };

  const deleteNote = (id: string) => {
    const updated = notes.filter(n => n.id !== id);
    saveNotes(updated);
    playSystemSound('minimize');
  };

  // Register document drag listeners ONCE on mount to ensure clean, 100% bug-free mouse event dragging
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (!activeDragRef.current) return;
      const { id, startX, startY, noteX, noteY } = activeDragRef.current;

      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;

      const newX = Math.max(10, Math.min(noteX + deltaX, window.innerWidth - 260));
      const newY = Math.max(48, Math.min(noteY + deltaY, window.innerHeight - 100));

      setNotes(prev => prev.map(n => (n.id === id ? { ...n, x: newX, y: newY } : n)));
    };

    const handleGlobalMouseUp = () => {
      if (activeDragRef.current) {
        saveNotes(notesRef.current);
        activeDragRef.current = null;
      }
    };

    document.addEventListener('mousemove', handleGlobalMouseMove);
    document.addEventListener('mouseup', handleGlobalMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, []);

  const handleMouseDown = (e: React.MouseEvent, note: Note) => {
    const target = e.target as HTMLElement;
    if (target.closest('.color-picker-dot') || target.closest('.sticky-note-delete') || target.closest('textarea')) {
      return;
    }

    e.preventDefault();
    playSystemSound('click');
    activeDragRef.current = {
      id: note.id,
      startX: e.clientX,
      startY: e.clientY,
      noteX: note.x,
      noteY: note.y,
    };
  };

  return (
    <div className="sticky-notes-container">
      <AnimatePresence>
        {notes.map(note => {
          const colors = NOTE_COLORS[note.color];
          return (
            <motion.div
              key={note.id}
              className={`sticky-note-card paper-texture ${note.color}`}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              style={{
                position: 'absolute',
                left: note.x,
                top: note.y,
                width: note.width,
                height: note.height,
                backgroundColor: colors.bg,
                borderColor: colors.border,
                color: colors.text,
                boxShadow: `
                  0 15px 35px rgba(0, 0, 0, 0.12), 
                  0 3px 10px rgba(0,0,0,0.06), 
                  inset 0 1px 0 rgba(255, 255, 255, 0.6),
                  inset 0 -15px 40px rgba(0,0,0,0.02)
                `,
              }}
            >
              {/* Top Drag Handle Header */}
              <div 
                className="sticky-note-drag-handle"
                onMouseDown={e => handleMouseDown(e, note)}
              >
                {/* macOS Mini Note Icon decoration */}
                <div className="mac-note-deco">
                  <div className="mac-note-deco-yellow-bar" />
                  <div className="mac-note-deco-lines" />
                </div>
                
                {/* Paper Pin clip */}
                <div className="sticky-note-pin" />

                {/* Toolbar */}
                <div className="sticky-colors-row">
                  {(Object.keys(NOTE_COLORS) as Array<Note['color']>).map(col => (
                    <button
                      key={col}
                      className={`color-picker-dot ${col} ${note.color === col ? 'active' : ''}`}
                      onClick={() => changeNoteColor(note.id, col)}
                    />
                  ))}
                </div>

                <button
                  className="sticky-note-delete"
                  onClick={() => deleteNote(note.id)}
                >
                  <svg viewBox="0 0 24 24" width="10" height="10" stroke="currentColor" strokeWidth="2.5" fill="none">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              {/* Textured content container with legal pad margin & lines */}
              <div className="sticky-note-body" style={{ '--line-color': colors.line } as React.CSSProperties}>
                <textarea
                  className="sticky-note-textarea"
                  value={note.text}
                  onChange={e => updateNoteText(note.id, e.target.value)}
                  placeholder="Type a quick note..."
                  spellCheck={false}
                  style={{ color: colors.text }}
                />
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
