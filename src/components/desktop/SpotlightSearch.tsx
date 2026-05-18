'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWindowManager } from '@/contexts/WindowManager';
import { ICON_PATHS } from '@/components/dock/Dock';
import './SpotlightSearch.css';

const EMOJI_MAP: Record<string, string> = {
  '👋': 'https://em-content.zobj.net/source/apple/391/waving-hand_1f44b.png',
  '🚀': 'https://em-content.zobj.net/source/apple/391/rocket_1f680.png',
  '🔥': 'https://em-content.zobj.net/source/apple/391/fire_1f525.png',
  '🍏': 'https://em-content.zobj.net/source/apple/391/green-apple_1f34f.png',
  '✨': 'https://em-content.zobj.net/source/apple/391/sparkles_2728.png'
};

const ALL_APPS = [
  { id: 'finder', title: 'Finder' },
  { id: 'safari', title: 'Safari' },
  { id: 'mail', title: 'Mail' },
  { id: 'terminal', title: 'Terminal' },
  { id: 'photos', title: 'Photos' },
  { id: 'settings', title: 'Settings' },
  { id: 'messages', title: 'Messages' },
  { id: 'notes', title: 'Notes' }
];

const APP_ALIASES: Record<string, string[]> = {
  finder: ['finder', 'find', 'file', 'files', 'dokumen', 'document', 'documents', 'fndr', 'pinder', 'vinder'],
  safari: ['safari', 'browser', 'internet', 'chrome', 'web', 'google', 'sfr', 'safri', 'sapari'],
  mail: ['mail', 'email', 'pesan', 'surel', 'gmail', 'outlook', 'surat', 'mel', 'mial'],
  terminal: ['terminal', 'cmd', 'bash', 'shell', 'command', 'cli', 'trmnl', 'teminal', 'termnl'],
  photos: ['photos', 'photo', 'gallery', 'galeri', 'gambar', 'image', 'images', 'foto', 'poto', 'potos'],
  settings: ['settings', 'setting', 'setelan', 'pengaturan', 'preferences', 'sttngs', 'seting'],
  messages: ['messages', 'message', 'chat', 'imessage', 'pesan', 'msg', 'msgs', 'mesage', 'meseg'],
  notes: ['notes', 'note', 'catatan', 'memo', 'writing', 'notepad', 'nots', 'not']
};

const findAppByQuery = (q: string): typeof ALL_APPS[number] | null => {
  const queryClean = q.trim().toLowerCase();
  if (!queryClean) return null;

  // 1. Direct match
  const direct = ALL_APPS.find(app => app.id === queryClean || app.title.toLowerCase() === queryClean);
  if (direct) return direct;

  // 2. Alias match (includes fuzzy check)
  for (const [appId, aliases] of Object.entries(APP_ALIASES)) {
    if (aliases.some(alias => queryClean.includes(alias) || alias.includes(queryClean))) {
      const app = ALL_APPS.find(a => a.id === appId);
      if (app) return app;
    }
  }

  // 3. Simple character inclusion/substring match
  const substring = ALL_APPS.find(app => 
    app.id.includes(queryClean) || 
    queryClean.includes(app.id) ||
    app.title.toLowerCase().includes(queryClean) ||
    queryClean.includes(app.title.toLowerCase())
  );
  
  return substring || null;
};

const renderWithAppleEmojis = (text: string) => {
  if (!text) return null;
  const regex = /(👋|🚀|🔥|🍏|✨)/g;
  const parts = text.split(regex);
  return parts.map((part, i) => {
    if (EMOJI_MAP[part]) {
      return <img key={i} src={EMOJI_MAP[part]} alt={part} style={{ width: '1.2em', height: '1.2em', verticalAlign: 'sub', display: 'inline-block', margin: '0 2px' }} />;
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
};

export default function SpotlightSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState<{ role: 'user' | 'ai'; content: string }[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { windows, openWindow } = useWindowManager();

  // Toggle with Cmd+K, Ctrl+Space, or custom event
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey && e.key === 'k') || (e.ctrlKey && e.key === ' ')) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    const toggle = () => {
      setIsOpen((prev) => !prev);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('toggle-spotlight', toggle);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('toggle-spotlight', toggle);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Auto-scroll chat history
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, isThinking]);

  const matchedApp = query.trim() && history.length === 0
    ? findAppByQuery(query)
    : null;

  const sendMessage = async () => {
    if (!query.trim() || isThinking) return;

    if (matchedApp && history.length === 0) {
      openWindow(matchedApp.id);
      setIsOpen(false);
      return;
    }

    const userMessage = query.trim();
    setQuery('');
    setHistory((prev) => [...prev, { role: 'user', content: userMessage }]);
    setIsThinking(true);

    // Fast-path bypass: if user explicitly asks to open an app, do it locally without hitting AI
    const userMsgLower = userMessage.toLowerCase();
    const openCommandMatch = userMsgLower.match(/^(open|buka|bukain|opne|bukn)\s+(.*)/i);
    const appQuery = openCommandMatch ? openCommandMatch[2].trim() : userMsgLower.trim();
    
    const targetApp = findAppByQuery(appQuery);
    const isExplicitOpen = !!openCommandMatch;
    const isDirectApp = !openCommandMatch && history.length === 0; // If they just type "setting" on clean chat

    if (targetApp && (isExplicitOpen || isDirectApp)) {
      setHistory((prev) => [...prev, { role: 'ai', content: `Opening ${targetApp.title} right away! ✨` }]);
      setTimeout(() => {
        openWindow(targetApp.id);
        setIsOpen(false);
      }, 800);
      setIsThinking(false);
      return;
    }

    try {
      const context = history
        .slice(-6)
        .map((h) => `${h.role === 'user' ? 'User' : 'AI'}: ${h.content}`)
        .join('\n');

      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `You are Ryuk OS, an AI assistant in a portfolio OS. Answer briefly in English. Use ONLY these emojis: 👋, 🚀, 🔥, 🍏, ✨. 
If the user asks you to open or launch an app (e.g. Finder, Safari, Terminal, Notes, Settings, Mail, Photos, Messages), you MUST include the exact string [OPEN:appid] in your response. 
Example: "Opening Terminal! 🚀 [OPEN:terminal]"

History:
${context}
User: ${userMessage}`,
        }),
      });

      if (!response.ok) throw new Error('AI request failed');
      const data = await response.json();

      let replyText = data.text || 'Oops, my AI core had a hiccup.';
      
      const openMatch = replyText.match(/\[OPEN:([a-zA-Z0-9_-]+)\]/i);
      if (openMatch) {
        const appId = openMatch[1].toLowerCase();
        replyText = replyText.replace(/\[OPEN:[a-zA-Z0-9_-]+\]/i, '').trim();
        setTimeout(() => {
          openWindow(appId);
          setIsOpen(false);
        }, 800);
      }

      setHistory((prev) => [
        ...prev,
        { role: 'ai', content: replyText },
      ]);
    } catch (err: any) {
      let errMsg = err.message || 'Unknown error';
      let replyText = "";
      
      if (errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('Missing API Key') || errMsg.includes('API key')) {
        const fallbacks = [
          "My AI core is resting for a brief second! 👋 Let's chat again in a minute! ✨",
          "Ryuk OS is cooling down from all this awesome power! 🚀 Ask me again shortly! 🔥",
          "A wild rate-limit appeared! 🍏 Give me a tiny breather and try again! ✨",
          "Even an AI needs a sip of coffee sometimes. ☕ Try sending your message again in a bit! 👋"
        ];
        replyText = fallbacks[Math.floor(Math.random() * fallbacks.length)];
      } else if (errMsg.includes('Failed to fetch')) {
        replyText = "Network error. Are you connected to the internet? 🍏";
      } else {
        replyText = `Oops, my AI core had a hiccup: ${errMsg}`;
      }
      setHistory((prev) => [
        ...prev,
        { role: 'ai', content: replyText },
      ]);
    }
    setIsThinking(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="spotlight-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
          />
          <motion.div
            className="spotlight-container"
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            <div className="spotlight-search-bar">
              <svg
                className="spotlight-icon"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                placeholder="Search apps or chat with AI..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                className="spotlight-input"
              />
              <button 
                className="spotlight-send-btn" 
                onClick={sendMessage} 
                disabled={!query.trim() || isThinking}
                aria-label="Send Message"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              </button>
            </div>

            <div className="spotlight-body" ref={scrollRef}>
              {matchedApp && (
                <div className="spotlight-matched-app" onClick={() => { openWindow(matchedApp.id); setIsOpen(false); }}>
                  <img src={ICON_PATHS[matchedApp.id] || '/icons/folder.png'} alt={matchedApp.title} className="spotlight-app-icon" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
                  <span>Open <strong>{matchedApp.title}</strong></span>
                  <span className="spotlight-enter-hint">↵ Enter</span>
                </div>
              )}

              {history.length > 0 && (
                <div className="spotlight-chat-history">
                  {history.map((msg, i) => (
                    <div key={i} className={`spotlight-chat-bubble ${msg.role}`}>
                      {msg.role === 'ai' && (
                        <span className="spotlight-chat-ai-icon">
                          <img src={EMOJI_MAP['✨']} alt="✨" style={{ width: '1.2em', height: '1.2em' }} />
                        </span>
                      )}
                      <span className="spotlight-chat-text">
                        {msg.role === 'ai' ? renderWithAppleEmojis(msg.content) : msg.content}
                      </span>
                    </div>
                  ))}
                  {isThinking && (
                    <div className="spotlight-chat-bubble ai thinking">
                      <span className="spotlight-chat-ai-icon">
                        <div className="spotlight-spinner" />
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
