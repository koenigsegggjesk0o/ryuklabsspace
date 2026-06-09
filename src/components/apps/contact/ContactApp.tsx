'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Mail, ArrowUpRight, Clock, MapPin, CheckCircle2, Calendar } from 'lucide-react';

export default function ContactApp() {
  const localTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' });

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#090d16', color: '#f8fafc', padding: '32px', position: 'relative', overflow: 'hidden', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      
      {/* Cyber Grid Background */}
      <div className="cyber-grid" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.7, pointerEvents: 'none' }} />

      {/* Decorative Glow elements */}
      <div style={{ position: 'absolute', width: '220px', height: '220px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(14,165,233,0.1) 0%, transparent 70%)', filter: 'blur(40px)', top: '10%', left: '15%', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', width: '220px', height: '220px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)', filter: 'blur(40px)', bottom: '10%', right: '15%', pointerEvents: 'none' }} />

      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        style={{ 
          background: 'rgba(15, 23, 42, 0.45)', 
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '40px', 
          borderRadius: '24px', 
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5), 0 0 40px rgba(14, 165, 233, 0.05)', 
          textAlign: 'center', 
          maxWidth: '440px', 
          width: '100%',
          zIndex: 10
        }}
      >
        {/* Pulsing Header Logo */}
        <div className="radar-glow" style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'rgba(14,165,233,0.1)', border: '1px solid rgba(14,165,233,0.3)', color: '#38bdf8', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto' }}>
          <Mail size={24} />
        </div>

        <h1 style={{ margin: '0 0 6px 0', fontSize: '24px', fontWeight: 800, letterSpacing: '-0.5px', background: 'linear-gradient(to right, #38bdf8, #c084fc)', WebkitBackgroundClip: 'text', color: 'transparent' }}>
          Let's Build Together
        </h1>
        <p style={{ margin: '0 0 28px 0', color: '#94a3b8', fontSize: '14px', lineHeight: 1.5 }}>
          Ready to scale your business operations with premium automated systems? Reach out directly.
        </p>
        
        {/* Interactive Action Links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '28px' }}>
          
          {/* Email Button */}
          <motion.a 
            href="mailto:auliamalikc@gmail.com?subject=Automation Inquiry from Ryuk OS"
            whileHover={{ scale: 1.02, borderColor: 'rgba(14, 165, 233, 0.4)' }}
            whileTap={{ scale: 0.98 }}
            style={{ 
              display: 'flex', 
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 20px', 
              backgroundColor: 'rgba(255,255,255,0.02)', 
              border: '1px solid rgba(255,255,255,0.06)',
              color: '#fff', 
              textDecoration: 'none', 
              borderRadius: '14px', 
              fontWeight: 600, 
              fontSize: '14px',
              transition: 'background-color 0.2s, box-shadow 0.2s'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = 'rgba(14,165,233,0.08)';
              e.currentTarget.style.boxShadow = '0 0 20px rgba(14,165,233,0.1)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ color: '#38bdf8' }}><Mail size={18} /></div>
              <span>Send an Email</span>
            </div>
            <ArrowUpRight size={16} color="#64748b" />
          </motion.a>

          {/* LinkedIn Button */}
          <motion.a 
            href="https://www.linkedin.com/in/aulia-malik-cahyadi-503b22392" 
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.02, borderColor: 'rgba(168, 85, 247, 0.4)' }}
            whileTap={{ scale: 0.98 }}
            style={{ 
              display: 'flex', 
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 20px', 
              backgroundColor: 'rgba(255,255,255,0.02)', 
              border: '1px solid rgba(255,255,255,0.06)',
              color: '#fff', 
              textDecoration: 'none', 
              borderRadius: '14px', 
              fontWeight: 600, 
              fontSize: '14px',
              transition: 'background-color 0.2s, box-shadow 0.2s'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = 'rgba(168,85,247,0.08)';
              e.currentTarget.style.boxShadow = '0 0 20px rgba(168,85,247,0.1)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ color: '#c084fc' }}><LinkedinIcon size={18} /></div>
              <span>Connect on LinkedIn</span>
            </div>
            <ArrowUpRight size={16} color="#64748b" />
          </motion.a>
        </div>

        {/* Availability and Stats Console */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', textAlign: 'left' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={14} color="#64748b" />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Location</span>
              <span style={{ fontSize: '12px', color: '#cbd5e1', fontWeight: 500 }}>GMT+7 (Jakarta)</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={14} color="#64748b" />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Local Time</span>
              <span style={{ fontSize: '12px', color: '#cbd5e1', fontWeight: 500 }}>{localTime}</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
            <CheckCircle2 size={14} color="#10b981" />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Status</span>
              <span style={{ fontSize: '12px', color: '#a7f3d0', fontWeight: 500 }}>Accepting Leads</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
            <Calendar size={14} color="#0ea5e9" />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Response Time</span>
              <span style={{ fontSize: '12px', color: '#38bdf8', fontWeight: 500 }}>&lt; 2 Hours</span>
            </div>
          </div>

        </div>

      </motion.div>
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
