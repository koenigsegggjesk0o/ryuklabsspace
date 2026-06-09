'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWindowManager } from '@/contexts/WindowManager';
import './NotesApp.css';

interface Note {
  id: string;
  title: string;
  body: string;
  date: string;
  pinned?: boolean;
}

const INITIAL_NOTES: Note[] = [
  {
    id: '1',
    title: 'About Me',
    body: 'I am Aulia Malik Cahyadi — a Full Stack Developer, Entrepreneur, Software Engineer, and AI Automation Specialist based in 𝗜𝗻𝗱𝗼𝗻𝗲𝘀𝗶𝗮. I focus on creating pixel-perfect, interactive web experiences and selling premium n8n automation services, having generated over $1 million in revenue.',
    date: 'Today',
    pinned: true,
  },
  {
    id: '2',
    title: 'Tech Stack',
    body: '• React / Next.js\n• TypeScript\n• Framer Motion\n• Tailwind CSS / Vanilla CSS\n• Node.js\n• Figma\n• Git & GitHub',
    date: 'Today',
    pinned: true,
  },
  {
    id: '3',
    title: 'Goals 2026',
    body: '1. Master advanced animation techniques\n2. Contribute to open-source projects\n3. Build a SaaS product\n4. Learn WebGL & Three.js\n5. Improve system design skills',
    date: 'Yesterday',
  },
  {
    id: '4',
    title: 'Project Ideas',
    body: '• AI-powered portfolio generator\n• Real-time collaboration whiteboard\n• Music visualizer with Web Audio API\n• macOS-inspired component library\n• Interactive resume builder',
    date: 'Apr 30',
  },
  {
    id: '5',
    title: 'Design Inspirations',
    body: 'Glassmorphism, Neumorphism, Fluid animations, Dynamic Island interactions, Apple HIG principles, Micro-interactions that feel alive.',
    date: 'Apr 28',
  },
];

export default function NotesApp() {
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES);
  const [activeNote, setActiveNote] = useState<string>(INITIAL_NOTES[0].id);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const { activeWindowId } = useWindowManager();
  const isWindowFocused = activeWindowId === 'notes';

  useEffect(() => {
    if (isWindowFocused) {
      const timer = setTimeout(() => {
        bodyRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isWindowFocused]);

  const currentNote = notes.find(n => n.id === activeNote);
  const pinnedNotes = notes.filter(n => n.pinned);
  const regularNotes = notes.filter(n => !n.pinned);

  // Load initial notes from localStorage if present
  useEffect(() => {
    try {
      const saved = localStorage.getItem('ryuk-notes');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) {
          setNotes(parsed);
          setActiveNote(parsed[0].id);
        } else {
          setNotes([]);
        }
      } else {
        localStorage.setItem('ryuk-notes', JSON.stringify(INITIAL_NOTES));
      }
    } catch {}

    const handleNotesUpdate = () => {
      try {
        const saved = localStorage.getItem('ryuk-notes');
        if (saved) {
          const parsed = JSON.parse(saved);
          setNotes(parsed);
          if (parsed.length > 0 && !parsed.some((n: Note) => n.id === activeNote)) {
            setActiveNote(parsed[0].id);
          }
        }
      } catch {}
    };

    window.addEventListener('notes-updated', handleNotesUpdate);
    return () => window.removeEventListener('notes-updated', handleNotesUpdate);
  }, [activeNote]);

  // Save notes to localStorage on modification
  const saveNotes = (updated: Note[]) => {
    setNotes(updated);
    try {
      localStorage.setItem('ryuk-notes', JSON.stringify(updated));
    } catch {}
  };

  const handleBodyChange = (value: string) => {
    const updated = notes.map(n =>
      n.id === activeNote ? { ...n, body: value } : n
    );
    saveNotes(updated);
  };

  const handleTitleChange = (value: string) => {
    const updated = notes.map(n =>
      n.id === activeNote ? { ...n, title: value } : n
    );
    saveNotes(updated);
  };

  const addNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: 'New Note',
      body: '',
      date: 'Just now',
    };
    saveNotes([newNote, ...notes]);
    setActiveNote(newNote.id);
  };

  const deleteNote = (id: string) => {
    const targetNote = notes.find(n => n.id === id);
    if (!targetNote) return;

    // 1. Save to Trash bin localStorage
    try {
      const savedTrash = localStorage.getItem('ryuk-trash');
      let currentTrash = [];
      if (savedTrash) {
        currentTrash = JSON.parse(savedTrash);
      }
      
      const newTrashItem = {
        id: targetNote.id,
        title: targetNote.title || 'Untitled Note',
        type: 'note',
        deletedAt: 'Just now',
        originalData: targetNote
      };
      
      currentTrash.unshift(newTrashItem);
      localStorage.setItem('ryuk-trash', JSON.stringify(currentTrash));
      
      // Dispatch event to update Trash Bin window immediately
      window.dispatchEvent(new CustomEvent('trash-updated'));
    } catch {}

    // 2. Remove from notes
    const filtered = notes.filter(n => n.id !== id);
    saveNotes(filtered);
    if (activeNote === id && filtered.length > 0) {
      setActiveNote(filtered[0].id);
    }
  };

  return (
    <div className={`notes-app ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      
      {/* Top Toolbar */}
      <div className="notes-toolbar">
        <div className="notes-toolbar-left">
          <div className="window-drag-area" style={{ width: 60, height: '100%' }} />
          <button className="notes-tool-btn" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M2 3h12a1 1 0 011 1v8a1 1 0 01-1 1H2a1 1 0 01-1-1V4a1 1 0 011-1zm0 1v8h4V4H2zm5 8h7V4H7v8z"/>
            </svg>
          </button>
          <button className="notes-tool-btn">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4 4h8v1H4V4zm0 3h8v1H4V7zm0 3h8v1H4v-1z"/>
            </svg>
          </button>
          <button className="notes-tool-btn">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M3 3h4v4H3V3zm5 0h4v4H8V3zM3 8h4v4H3V8zm5 0h4v4H8V8z"/>
            </svg>
          </button>
        </div>

        <div className="notes-toolbar-center">
          <button className="notes-tool-btn disabled">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 12L6 8l4-4"/></svg>
          </button>
          <button className="notes-tool-btn disabled">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 12l4-4-4-4"/></svg>
          </button>
          <div className="notes-toolbar-divider" />
          <button className="notes-tool-btn" onClick={() => currentNote && deleteNote(currentNote.id)}>
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4h10M4 4v9a1 1 0 001 1h6a1 1 0 001-1V4M6 2h4M6.5 7v4M9.5 7v4"/></svg>
          </button>
          <button className="notes-tool-btn" onClick={addNote}>
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 2l3 3-9 9H2v-3l9-9z"/><path d="M9 4l3 3"/></svg>
          </button>
          <button className="notes-tool-btn">
            <span style={{ fontSize: 13, fontWeight: 500 }}>Aa</span>
          </button>
          <button className="notes-tool-btn">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 4h8M6 8h8M6 12h8M2 4h1M2 8h1M2 12h1"/></svg>
          </button>
          <button className="notes-tool-btn">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="12" height="10" rx="1"/><path d="M6 3v10M2 8h12"/></svg>
          </button>
        </div>

        <div className="notes-toolbar-right">
          <button className="notes-tool-btn">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="7" cy="7" r="5"/><path d="M14 14l-3.5-3.5"/></svg>
          </button>
        </div>
      </div>

      <div className="notes-content-area">
        {/* Sidebar */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div 
              className="notes-sidebar"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 240, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="notes-list">
          {pinnedNotes.length > 0 && (
            <>
              <span className="notes-section-label">📌 Pinned</span>
              {pinnedNotes.map(note => (
                <button
                  key={note.id}
                  className={`notes-list-item ${activeNote === note.id ? 'active' : ''}`}
                  onClick={() => setActiveNote(note.id)}
                >
                  <span className="notes-item-title">{note.title}</span>
                  <span className="notes-item-preview">
                    <span className="notes-item-date">{note.date}</span>
                    {note.body.substring(0, 50)}
                  </span>
                </button>
              ))}
            </>
          )}
          {regularNotes.length > 0 && (
            <>
              <span className="notes-section-label">Notes</span>
              {regularNotes.map(note => (
                <button
                  key={note.id}
                  className={`notes-list-item ${activeNote === note.id ? 'active' : ''}`}
                  onClick={() => setActiveNote(note.id)}
                >
                  <span className="notes-item-title">{note.title}</span>
                  <span className="notes-item-preview">
                    <span className="notes-item-date">{note.date}</span>
                    {note.body.substring(0, 50)}
                  </span>
                </button>
              ))}
            </>
          )}
        </div>

              <div className="notes-sidebar-footer">
                <span className="notes-count">{notes.length} Notes</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Editor */}
        <div className="notes-editor">
          {currentNote ? (
            <div className="notes-editor-inner">
              <div className="notes-date-stamp">{currentNote.date}</div>
              <input
                type="text"
                className="notes-title-input"
                value={currentNote.title}
                onChange={e => handleTitleChange(e.target.value)}
                placeholder="Title"
              />
              <textarea
                ref={bodyRef}
                className="notes-body-input"
                value={currentNote.body}
                onChange={e => handleBodyChange(e.target.value)}
                placeholder="Start typing..."
              />
            </div>
          ) : (
            <div className="notes-empty">
              <span>No Note Selected</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
