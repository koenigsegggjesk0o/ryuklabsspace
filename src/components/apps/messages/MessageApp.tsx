'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWindowManager } from '@/contexts/WindowManager';
import './MessageApp.css';

interface Message {
  id: string;
  text?: string;
  image?: string;
  sender: 'me' | 'other';
  time: string;
}

interface Contact {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread?: number;
  messages: Message[];
}

const CONTACTS: Contact[] = [
  {
    id: '1',
    name: 'Ryuk OS',
    avatar: 'init', // Initial based
    lastMessage: 'Welcome to Ryuk OS! 🚀',
    time: 'Just now',
    messages: [
      { id: 'm1', text: 'Hey there! 👋 Welcome to Ryuk OS.', sender: 'other', time: '10:00 AM' },
      { id: 'm2', text: 'Thanks! The UI looks amazing 🔥', sender: 'me', time: '10:02 AM' },
      { id: 'm3', text: 'Glad you like it! Let me know if you need any help navigating around. 🍏✨', sender: 'other', time: '10:05 AM' },
    ],
  }
];

const EMOJI_MAP: Record<string, string> = {
  '👋': 'https://em-content.zobj.net/source/apple/391/waving-hand_1f44b.png',
  '🚀': 'https://em-content.zobj.net/source/apple/391/rocket_1f680.png',
  '🔥': 'https://em-content.zobj.net/source/apple/391/fire_1f525.png',
  '🍏': 'https://em-content.zobj.net/source/apple/391/green-apple_1f34f.png',
  '✨': 'https://em-content.zobj.net/source/apple/391/sparkles_2728.png',
  '😴': 'https://em-content.zobj.net/source/apple/391/sleeping-face_1f634.png',
  '😎': 'https://em-content.zobj.net/source/apple/391/smiling-face-with-sunglasses_1f60e.png',
  '💬': 'https://em-content.zobj.net/source/apple/391/speech-balloon_1f4ac.png',
  '⚡': 'https://em-content.zobj.net/source/apple/391/high-voltage_26a1.png',
  '🎉': 'https://em-content.zobj.net/source/apple/391/party-popper_1f389.png',
  '❤️': 'https://em-content.zobj.net/source/apple/391/red-heart_2764-fe0f.png',
  '👍': 'https://em-content.zobj.net/source/apple/391/thumbs-up_1f44d.png',
  '😊': 'https://em-content.zobj.net/source/apple/391/smiling-face-with-smiling-eyes_1f60a.png',
};

const renderWithAppleEmojis = (text: string) => {
  if (!text) return null;
  const emojiKeys = Object.keys(EMOJI_MAP).map(e => e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const regex = new RegExp(`(${emojiKeys})`, 'g');
  const parts = text.split(regex);
  return parts.map((part, i) => {
    if (EMOJI_MAP[part]) {
      return <img key={i} src={EMOJI_MAP[part]} alt={part} style={{ width: '1.2em', height: '1.2em', verticalAlign: 'sub', display: 'inline-block', margin: '0 2px' }} draggable={false} />;
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
};

const PINNED_CONTACTS: never[] = [];

export default function MessageApp() {
  const [activeContact, setActiveContact] = useState<string>('1');
  const [messages, setMessages] = useState<Record<string, Message[]>>(
    CONTACTS.reduce((acc, c) => ({ ...acc, [c.id]: c.messages }), {} as Record<string, Message[]>)
  );
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const contact = CONTACTS.find(c => c.id === activeContact)!;
  const currentMessages = messages[activeContact] || [];
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages.length]);

  const { activeWindowId } = useWindowManager();
  const isWindowFocused = activeWindowId === 'messages';

  useEffect(() => {
    if (isWindowFocused) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isWindowFocused]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    const userText = input;
    const newMsg: Message = {
      id: Date.now().toString(),
      text: userText,
      sender: 'me',
      time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
    };
    
    setMessages(prev => ({
      ...prev,
      [activeContact]: [...(prev[activeContact] || []), newMsg],
    }));
    setInput('');

    if (activeContact === '1') {
      setIsTyping(true);
      try {
        const history = [...currentMessages, newMsg]
          .slice(-6)
          .map(m => `${m.sender === 'me' ? 'User' : 'Ryuk OS'}: ${m.text}`)
          .join('\n');

        const response = await fetch('/api/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: `You are Ryuk OS, a friendly and cool AI assistant living inside a portfolio operating system. You are chatting with a user via the Ryuk Message app. Keep your replies concise (1-3 sentences), conversational, and friendly. Use these emojis ONLY: 👋, 🚀, 🔥, 🍏, ✨. Here is the recent chat history:\n\n${history}\n\nRyuk OS:`,
          }),
        });

        if (!response.ok) throw new Error('AI request failed');
        const data = await response.json();

        const replyMsg: Message = {
          id: (Date.now() + 1).toString(),
          text: data.text || "Sorry, I lost my connection! ✨",
          sender: 'other',
          time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
        };

        setMessages(prev => ({
          ...prev,
          [activeContact]: [...(prev[activeContact] || []), replyMsg],
        }));
      } catch (err) {
        console.error('Chat API error, using fallback:', err);
        // Fallback responses when API is unavailable (quota exceeded, network error, etc.)
        const fallbackResponses = [
          "Hey! Looks like I'm a bit busy right now, but I'm still here! 🚀",
          "Hmm, my brain needs a quick recharge. Try again in a sec! ✨",
          "Sorry, I'm running on low power mode right now! 🍏",
          "I'm taking a tiny break — ping me again soon! 🔥",
          "Oops! My connection glitched. I'll be back in a moment! ✨",
          "My AI brain is napping 😴 But I'll wake up soon! 🚀",
          "Quota limit hit! Give me ~30 seconds to recharge 🔥",
          "Still here! Just need a moment to catch my breath ✨",
        ];
        const fallbackText = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
        const fallbackMsg: Message = {
          id: (Date.now() + 1).toString(),
          text: fallbackText,
          sender: 'other',
          time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
        };
        setMessages(prev => ({
          ...prev,
          [activeContact]: [...(prev[activeContact] || []), fallbackMsg],
        }));
      } finally {
        setIsTyping(false);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="messages-app">
      {/* Sidebar */}
      <div className="messages-sidebar">
        <div className="messages-sidebar-header">
          <div className="window-drag-area" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 28 }} />
          <div className="messages-sidebar-header-actions">
            <div className="messages-search-bar">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="7" cy="7" r="5"/><path d="M14 14l-3.5-3.5"/>
              </svg>
              <input type="text" placeholder="Search" />
            </div>
            <button className="messages-new-msg-btn">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l2 2-9 9H3v-2l9-9z"/></svg>
            </button>
          </div>
        </div>

        <div className="messages-contact-list">
          {CONTACTS.map(c => (
            <button
              key={c.id}
              className={`messages-contact ${activeContact === c.id ? 'active' : ''}`}
              onClick={() => setActiveContact(c.id)}
            >
              <span className="messages-contact-avatar">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" opacity="0.6"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>
              </span>
              <div className="messages-contact-info">
                <div className="messages-contact-top">
                  <span className="messages-contact-name">{c.name}</span>
                  <span className="messages-contact-time">{c.time}</span>
                </div>
                <span className="messages-contact-preview">{renderWithAppleEmojis(c.lastMessage)}</span>
              </div>
              {c.unread && <span className="messages-unread-badge">{c.unread}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="messages-chat">
        <div className="messages-chat-header">
          <div className="messages-chat-header-title">
            <span className="messages-to-label">To:</span> {contact.name}
          </div>
          <div className="messages-chat-header-actions">
            <button className="messages-header-detail-btn">Details</button>
          </div>
        </div>

        <div className="messages-chat-body">
          <div className="messages-chat-info">
            Ryuk Message with {contact.name}<br/>
            <span>Today, 10:00 AM</span>
          </div>
          <AnimatePresence initial={false}>
            {currentMessages.map((msg, index) => {
              const isLastMe = msg.sender === 'me' && (index === currentMessages.length - 1 || currentMessages[index + 1].sender !== 'me');
              return (
                <motion.div
                  key={msg.id}
                  className={`messages-bubble-wrapper ${msg.sender}`}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                  <div className={`messages-bubble apple-emoji ${msg.sender} ${msg.image ? 'has-image' : ''}`}>
                    {msg.image ? (
                      <img src={msg.image} alt="Attachment" className="messages-attachment" />
                    ) : (
                      renderWithAppleEmojis(msg.text || '')
                    )}
                  </div>
                  {isLastMe && <span className="messages-delivered">Delivered</span>}
                </motion.div>
              );
            })}
          </AnimatePresence>
          {isTyping && (
            <motion.div
              className={`messages-bubble-wrapper other`}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
            >
              <div className="messages-bubble other" style={{ display: 'flex', gap: '4px', alignItems: 'center', height: '36px' }}>
                <motion.div animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} style={{ width: 6, height: 6, background: 'rgba(255,255,255,0.5)', borderRadius: '50%' }} />
                <motion.div animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} style={{ width: 6, height: 6, background: 'rgba(255,255,255,0.5)', borderRadius: '50%' }} />
                <motion.div animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} style={{ width: 6, height: 6, background: 'rgba(255,255,255,0.5)', borderRadius: '50%' }} />
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="messages-compose">
          <div className="messages-input-wrapper">
            <input
              ref={inputRef}
              type="text"
              className="messages-input"
              placeholder="Ryuk Message"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <div className="messages-input-actions">
              <button className="messages-icon-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/></svg>
              </button>
              <button className="messages-icon-btn" onClick={handleSend} style={{ color: input.trim() ? '#007aff' : 'inherit' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
