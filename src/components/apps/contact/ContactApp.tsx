'use client';

import React from 'react';
import { motion } from 'framer-motion';

export default function ContactApp() {
  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#fafafa', color: '#171717', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 20 }}
        style={{ background: '#fff', padding: '48px', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.05)', textAlign: 'center', maxWidth: '400px', width: '100%' }}
      >
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#000', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px auto' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
        </div>
        <h1 style={{ margin: '0 0 8px 0', fontSize: '24px', fontWeight: 600 }}>Let's Build Together</h1>
        <p style={{ margin: '0 0 32px 0', color: '#737373', fontSize: '15px' }}>Ready to scale your business with premium n8n automations?</p>
        
        <a 
          href="mailto:auliamalikc@gmail.com" 
          style={{ display: 'block', width: '100%', padding: '16px', backgroundColor: '#000', color: '#fff', textDecoration: 'none', borderRadius: '12px', fontWeight: 500, marginBottom: '12px', transition: 'transform 0.1s' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          Send an Email
        </a>
        <a 
          href="https://www.linkedin.com/in/aulia-malik-cahyadi-503b22392" 
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'block', width: '100%', padding: '16px', backgroundColor: '#0a66c2', color: '#fff', textDecoration: 'none', borderRadius: '12px', fontWeight: 500, transition: 'transform 0.1s' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          Connect on LinkedIn
        </a>
      </motion.div>
    </div>
  );
}
