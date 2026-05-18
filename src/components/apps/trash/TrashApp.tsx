'use client';

import React, { useState, useEffect } from 'react';
import { useWindowManager } from '@/contexts/WindowManager';
import { useSound } from '@/hooks/useSound';
import { Trash2, RotateCcw, FolderOpen, FileText } from 'lucide-react';
import './TrashApp.css';

interface TrashItem {
  id: string;
  title: string;
  type: 'note' | 'file';
  originalData: any;
  deletedAt: string;
}

export default function TrashApp() {
  const [items, setItems] = useState<TrashItem[]>([]);
  const { play } = useSound();
  const { openWindow } = useWindowManager();

  // Load items from localStorage
  const loadTrash = () => {
    try {
      const saved = localStorage.getItem('ryuk-trash');
      if (saved) {
        setItems(JSON.parse(saved));
      } else {
        // Preset retro mock junk files initially in trash so it doesn't start completely empty!
        const initialMockTrash: TrashItem[] = [
          {
            id: 'mock-1',
            title: 'buggy_code_draft.js',
            type: 'file',
            deletedAt: '2 hours ago',
            originalData: {}
          },
          {
            id: 'mock-2',
            title: 'secret_crush_list.txt',
            type: 'file',
            deletedAt: 'Yesterday',
            originalData: {}
          }
        ];
        localStorage.setItem('ryuk-trash', JSON.stringify(initialMockTrash));
        setItems(initialMockTrash);
      }
    } catch {}
  };

  useEffect(() => {
    loadTrash();

    // Listen to changes to update dynamically
    const handleUpdate = () => loadTrash();
    window.addEventListener('trash-updated', handleUpdate);
    return () => window.removeEventListener('trash-updated', handleUpdate);
  }, []);

  // Empty Trash Handler with synthesized physically realistic paper crumpling sound!
  const emptyTrash = () => {
    if (items.length === 0) return;

    localStorage.setItem('ryuk-trash', JSON.stringify([]));
    setItems([]);
    window.dispatchEvent(new CustomEvent('trash-updated'));

    // Synthesize premium retro 8-bit crumpling trash empty sound effect!
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const bufferSize = ctx.sampleRate * 0.4; // 0.4 seconds decay
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        
        // Generate white noise for paper crumple
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noiseNode = ctx.createBufferSource();
        noiseNode.buffer = buffer;

        // Bandpass filter to make it sound like crisp paper crumpling
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(800, ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.35);
        filter.Q.setValueAtTime(3.0, ctx.currentTime);

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.38);

        noiseNode.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(ctx.destination);

        noiseNode.start();
        
        // Play a solid system bass drop along with it
        setTimeout(() => play('open'), 100);
      }
    } catch {
      play('open');
    }
  };

  // Restore Item Handler
  const restoreItem = (item: TrashItem) => {
    // 1. Remove from Trash
    const updatedTrash = items.filter(i => i.id !== item.id);
    localStorage.setItem('ryuk-trash', JSON.stringify(updatedTrash));
    setItems(updatedTrash);
    window.dispatchEvent(new CustomEvent('trash-updated'));

    // 2. If it's a note, add it back to notes localStorage
    if (item.type === 'note') {
      try {
        const savedNotes = localStorage.getItem('ryuk-notes');
        let currentNotes = [];
        if (savedNotes) {
          currentNotes = JSON.parse(savedNotes);
        }
        currentNotes.push(item.originalData);
        localStorage.setItem('ryuk-notes', JSON.stringify(currentNotes));
        
        // Notify Notes app to refresh
        window.dispatchEvent(new CustomEvent('notes-updated'));
        play('keypress'); // Sweet mechanical feedback!
      } catch {}
    } else {
      play('keypress');
    }
  };

  return (
    <div className="trash-app">
      {/* Top Action Bar */}
      <div className="trash-toolbar">
        <span className="trash-count">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </span>
        
        {items.length > 0 && (
          <button className="trash-empty-btn" onClick={emptyTrash}>
            <Trash2 size={13} style={{ marginRight: 4 }} />
            Empty Trash Bin
          </button>
        )}
      </div>

      {/* Main Area */}
      <div className="trash-main">
        {items.length === 0 ? (
          <div className="trash-empty-state">
            <div className="trash-empty-icon">🗑️</div>
            <h3>
              Trash is Empty
            </h3>
            <p>
              Items you delete will appear here. You can restore them or empty the trash.
            </p>
          </div>
        ) : (
          <div className="trash-grid">
            {items.map((item) => (
              <div key={item.id} className="trash-card">
                <div className="trash-card-icon">
                  {item.type === 'note' ? (
                    <FileText size={18} style={{ color: 'var(--accent)' }} />
                  ) : (
                    <FolderOpen size={18} style={{ color: 'var(--text-secondary)' }} />
                  )}
                </div>
                <div className="trash-card-info">
                  <span className="trash-card-title truncate" title={item.title}>
                    {item.title}
                  </span>
                  <span className="trash-card-meta">
                    Deleted: {item.deletedAt}
                  </span>
                </div>
                
                {/* Actions */}
                <div className="trash-card-actions">
                  {item.id.startsWith('mock') ? (
                    <span style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 500 }}>System</span>
                  ) : (
                    <button
                      className="trash-restore-btn"
                      onClick={() => restoreItem(item)}
                      title="Restore to original location"
                    >
                      <RotateCcw size={12} style={{ marginRight: 3 }} />
                      Put Back
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
