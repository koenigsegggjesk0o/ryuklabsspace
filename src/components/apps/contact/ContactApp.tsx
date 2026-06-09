'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Clock, CheckCircle2, Calendar, ChevronRight } from 'lucide-react';
import { useWindowManager } from '@/contexts/WindowManager';
import './ContactApp.css';

export default function ContactApp() {
  const { openWindow } = useWindowManager();

  const localTime = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  });

  return (
    <div className="contact">
      <div className="contact-content">
        <motion.div
          className="contact-section"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          {/* Profile Card */}
          <div className="contact-profile-card">
            <div className="contact-avatar">A</div>
            <h1 className="contact-profile-name">Aulia Malik Cahyadi</h1>
            <p className="contact-profile-subtitle">Automation Engineer &amp; Developer</p>
            <p className="contact-profile-bio">
              Building premium automated systems that scale business operations.
            </p>
          </div>

          {/* Contact Actions */}
          <div className="contact-form-group">
            <div className="contact-form-label">Contact</div>
            <div className="contact-inset-box">
              <div
                onClick={() => openWindow('mail')}
                className="contact-row contact-row-link"
              >
                <div className="contact-row-left">
                  <img
                    src="/icons/mail.png"
                    alt="Mail"
                    style={{ width: '24px', height: '24px', objectFit: 'contain', flexShrink: 0 }}
                  />
                  <span className="contact-row-label">Send Email</span>
                </div>
                <div className="contact-row-right">
                  <ChevronRight size={16} className="contact-chevron" />
                </div>
              </div>
              <a
                href="https://www.linkedin.com/in/aulia-malik-cahyadi-503b22392"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-row contact-row-link"
              >
                <div className="contact-row-left">
                  <span className="contact-row-icon" style={{ background: '#0077b5' }}>
                    <LinkedinIcon size={14} />
                  </span>
                  <span className="contact-row-label">Connect on LinkedIn</span>
                </div>
                <div className="contact-row-right">
                  <ChevronRight size={16} className="contact-chevron" />
                </div>
              </a>
            </div>
          </div>

          {/* Info Grid */}
          <div className="contact-form-group">
            <div className="contact-form-label">Info</div>
            <div className="contact-inset-box">
              <div className="contact-row">
                <div className="contact-row-left">
                  <span className="contact-row-icon" style={{ background: '#ff9f0a' }}>
                    <MapPin size={14} />
                  </span>
                  <span className="contact-row-label">Location</span>
                </div>
                <div className="contact-row-right">
                  <span className="contact-row-value">GMT+7 (Jakarta)</span>
                </div>
              </div>
              <div className="contact-row">
                <div className="contact-row-left">
                  <span className="contact-row-icon" style={{ background: '#8e8e93' }}>
                    <Clock size={14} />
                  </span>
                  <span className="contact-row-label">Local Time</span>
                </div>
                <div className="contact-row-right">
                  <span className="contact-row-value">{localTime}</span>
                </div>
              </div>
              <div className="contact-row">
                <div className="contact-row-left">
                  <span className="contact-row-icon" style={{ background: '#34c759' }}>
                    <CheckCircle2 size={14} />
                  </span>
                  <span className="contact-row-label">Status</span>
                </div>
                <div className="contact-row-right">
                  <span className="contact-row-value-green">Accepting Leads</span>
                </div>
              </div>
              <div className="contact-row">
                <div className="contact-row-left">
                  <span className="contact-row-icon" style={{ background: '#5e5ce6' }}>
                    <Calendar size={14} />
                  </span>
                  <span className="contact-row-label">Response Time</span>
                </div>
                <div className="contact-row-right">
                  <span className="contact-row-value-accent">&lt; 2 Hours</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function LinkedinIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.95v5.66H9.37V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z"/>
    </svg>
  );
}
