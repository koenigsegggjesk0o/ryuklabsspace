'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { playSystemSound } from '@/hooks/useSound';
import './NotificationCenter.css';

interface Notification {
  id: number;
  app: string;
  iconType: 'framer' | 'uidesign' | 'sales' | 'ryuk' | 'mail' | 'terminal';
  iconSrc?: string;
  title: string;
  body: string;
  time: string;
  actionLabel: string;
}

const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 1,
    app: 'Telegram',
    iconType: 'framer',
    iconSrc: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Telegram_logo.svg/512px-Telegram_logo.svg.png',
    title: 'Telegram',
    body: 'You have a new message from Ryuk Labs 🚀',
    time: 'now',
    actionLabel: 'Reply',
  },
  {
    id: 2,
    app: 'Instagram',
    iconType: 'uidesign',
    iconSrc: 'https://framerusercontent.com/images/tTf5teiqblA16ZzKhyr1C99u9kI.png?width=1200&height=1200',
    title: 'Instagram',
    body: 'Someone has liked your post',
    time: '4 min',
    actionLabel: 'View',
  },
  {
    id: 3,
    app: 'Messages',
    iconType: 'sales',
    title: 'Messages',
    body: 'We need to talk',
    time: '19 min',
    actionLabel: 'Reply',
  },
  {
    id: 4,
    app: 'Mail',
    iconType: 'mail',
    iconSrc: '/icons/mail.png',
    title: 'Mail',
    body: 'You have 3 unread emails in your inbox.',
    time: '25 min',
    actionLabel: 'Read',
  },
];

const RemindersIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <rect width="24" height="24" rx="5.5" fill="#FF9500" />
    <circle cx="7" cy="7" r="1.75" fill="white" />
    <circle cx="7" cy="12" r="1.75" fill="white" />
    <circle cx="7" cy="17" r="1.75" fill="white" />
    <line x1="11" y1="7" x2="19" y2="7" stroke="white" strokeWidth="2" strokeLinecap="round" />
    <line x1="11" y1="12" x2="19" y2="12" stroke="white" strokeWidth="2" strokeLinecap="round" />
    <line x1="11" y1="17" x2="19" y2="17" stroke="white" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const BellIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.4 }}>
    <path d="M12 22C13.1 22 14 21.1 14 20H10C10 21.1 10.9 22 12 22ZM18 16V11C18 7.93 16.37 5.36 13.5 4.68V4C13.5 3.17 12.83 2.5 12 2.5C11.17 2.5 10.5 3.17 10.5 4V4.68C7.64 5.36 6 7.92 6 11V16L4 18V19H20V18L18 16Z" fill="currentColor" />
  </svg>
);

export default function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [reminders, setReminders] = useState([
    { id: 1, text: 'Check out portfolio projects', done: false },
    { id: 2, text: 'Boot up Ryuk OS', done: true },
  ]);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const toggle = () => {
      setIsOpen(prev => {
        if (!prev) playSystemSound('open');
        return !prev;
      });
    };
    window.addEventListener('toggle-notification-center', toggle);
    return () => window.removeEventListener('toggle-notification-center', toggle);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        const clockEl = document.querySelector('.menubar-clock');
        if (clockEl && clockEl.contains(e.target as Node)) return;
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isOpen]);

  const dismissNotification = (id: number) => {
    playSystemSound('click');
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAll = async () => {
    playSystemSound('click');
    const idsToClear = [...notifications];
    for (let i = 0; i < idsToClear.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 80));
      setNotifications(prev => prev.filter(n => n.id !== idsToClear[i].id));
    }
  };

  const toggleReminder = (id: number) => {
    playSystemSound('click');
    setReminders(prev =>
      prev.map(rem => (rem.id === id ? { ...rem, done: !rem.done } : rem))
    );
  };

  const now = new Date();
  const dateFormatted = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const renderNotifIcon = (notif: Notification) => {
    if (notif.iconSrc) {
      return (
        <img
          src={notif.iconSrc}
          alt={notif.title}
          className="framer-notif-icon-img"
        />
      );
    }
    if (notif.iconType === 'sales') {
      return (
        <div className="framer-notif-icon-sales">
          <svg width="24" height="24" viewBox="0 0 30 30" fill="none">
            <path
              d="M15 4C8.5 4 3 8.5 3 15C3 17.5 4 19.8 5.5 21.5L3.5 26.5L8.5 24.5C10.2 25.5 12.5 26 15 26C21.5 26 27 21.5 27 15C27 8.5 21.5 4 15 4Z"
              fill="white"
            />
          </svg>
        </div>
      );
    }
    return (
      <div className="framer-notif-icon-sales" style={{ background: '#007aff' }}>
        <BellIcon />
      </div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={panelRef}
          className="notification-center"
          initial={{ x: '100%', opacity: 0.5 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0.5 }}
          transition={{ type: 'spring', stiffness: 350, damping: 35, mass: 0.8 }}
        >
          {/* Date Header */}
          <div className="nc-date-header">
            <div className="nc-date-text">{dateFormatted}</div>
          </div>

          {/* Authentic macOS Calendar Widget */}
          <div className="nc-widget-card calendar-widget-authentic">
            <div className="calendar-widget-top">
              <span className="calendar-widget-day-name">
                {now.toLocaleDateString('en-US', { weekday: 'long' })}
              </span>
            </div>
            <div className="calendar-widget-date">{now.getDate()}</div>
            <div className="calendar-widget-events">
              <div className="calendar-widget-event-line"></div>
              <span className="calendar-widget-event-text">No Events Today</span>
            </div>
          </div>

          {/* Reminders Widget */}
          <div className="nc-widget-card reminders-widget">
            <div className="nc-widget-header">
              <RemindersIcon />
              <div className="nc-widget-meta-header">
                <span className="nc-widget-title">REMINDERS</span>
                <span className="nc-widget-subtitle">Tasks</span>
              </div>
            </div>
            <div className="nc-reminders-list">
              {reminders.map(rem => (
                <div key={rem.id} className="nc-reminder-row">
                  <div
                    className={`nc-reminder-checkbox ${rem.done ? 'checked' : ''}`}
                    onClick={() => toggleReminder(rem.id)}
                  />
                  <span className={`nc-reminder-text ${rem.done ? 'checked' : ''}`}>
                    {rem.text}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Notifications Section */}
          <div className="nc-section-header">
            <span>Notifications</span>
            {notifications.length > 0 && (
              <button className="nc-clear-btn" onClick={clearAll}>
                Clear All
              </button>
            )}
          </div>

          <div className="nc-notifications-container">
            <AnimatePresence>
              {notifications.length === 0 ? (
                <motion.div
                  className="nc-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <BellIcon />
                  <span>No New Notifications</span>
                </motion.div>
              ) : (
                notifications.map(notif => (
                  <motion.div
                    key={notif.id}
                    className="framer-notif-card-wrapper"
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 280, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                  >
                    {/* Action reveal background layer ("Open", "View", "Reply", "Read") */}
                    <div
                      className="framer-notif-action-bg"
                      onClick={() => dismissNotification(notif.id)}
                    >
                      <span>{notif.actionLabel}</span>
                    </div>

                    {/* Sliding main notification card */}
                    <div className="framer-notif-front-card">
                      <div className="framer-notif-icon-box">
                        {renderNotifIcon(notif)}
                      </div>
                      <div className="framer-notif-content">
                        <div className="framer-notif-title">{notif.title}</div>
                        <div className="framer-notif-body">{notif.body}</div>
                      </div>
                      <div className="framer-notif-time">{notif.time}</div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
