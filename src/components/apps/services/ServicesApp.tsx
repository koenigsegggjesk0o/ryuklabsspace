'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ServicesApp() {
  const [activeTab, setActiveTab] = useState<'overview' | 'n8n' | 'portfolio'>('overview');

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#0f172a', color: '#f8fafc', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '24px 32px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 700, letterSpacing: '-0.5px', background: 'linear-gradient(to right, #38bdf8, #818cf8)', WebkitBackgroundClip: 'text', color: 'transparent' }}>Ryuk Labs</h1>
          <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '14px' }}>Premium n8n Automation Services</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '6px', borderRadius: '12px' }}>
          {(['overview', 'n8n', 'portfolio'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                background: activeTab === tab ? 'rgba(255,255,255,0.1)' : 'transparent',
                color: activeTab === tab ? '#fff' : '#94a3b8',
                border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer',
                fontWeight: 500, transition: 'all 0.2s', textTransform: 'capitalize'
              }}
            >
              {tab === 'n8n' ? 'n8n Services' : tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              <h2 style={{ fontSize: '32px', marginBottom: '16px' }}>Elevate Your Workflow</h2>
              <p style={{ fontSize: '18px', color: '#cbd5e1', lineHeight: 1.6, maxWidth: '600px' }}>
                We engineer state-of-the-art automation ecosystems using n8n to connect your disjointed applications, scale your operations, and multiply your revenue—without increasing headcount.
              </p>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', marginTop: '40px' }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '24px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: '28px', marginBottom: '16px' }}>⚡</div>
                  <h3 style={{ margin: '0 0 8px 0' }}>Bespoke Automations</h3>
                  <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px', lineHeight: 1.6 }}>Custom-built n8n workflows tailored precisely to your business logic and data flows.</p>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '24px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: '28px', marginBottom: '16px' }}>🧠</div>
                  <h3 style={{ margin: '0 0 8px 0' }}>AI Integration</h3>
                  <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px', lineHeight: 1.6 }}>Infuse your processes with advanced AI agents and LLMs seamlessly connected via n8n.</p>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '24px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: '28px', marginBottom: '16px' }}>📈</div>
                  <h3 style={{ margin: '0 0 8px 0' }}>Scale Limitlessly</h3>
                  <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px', lineHeight: 1.6 }}>Infrastructure designed to process millions of tasks efficiently and reliably.</p>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'n8n' && (
            <motion.div key="n8n" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
               <h2 style={{ fontSize: '28px', marginBottom: '24px' }}>Why n8n Automation?</h2>
               <div style={{ background: 'linear-gradient(145deg, rgba(56,189,248,0.1), rgba(129,140,248,0.1))', padding: '32px', borderRadius: '24px', border: '1px solid rgba(129,140,248,0.2)' }}>
                 <p style={{ margin: '0 0 20px 0', fontSize: '16px', color: '#e2e8f0', lineHeight: 1.7 }}>
                   Unlike standard Zapier or Make setups, n8n provides infinite flexibility, deep technical integration, and self-hosting capabilities without vendor lock-in. It is the ultimate tool for engineering complex, high-throughput business logic.
                 </p>
                 <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', lineHeight: 1.8, fontSize: '15px' }}>
                   <li>Complex branching and multi-stage logic handling</li>
                   <li>Custom HTTP requests and webhook catchers</li>
                   <li>Enterprise-grade data transformation & sanitization</li>
                   <li>Cost-effective scaling for processing millions of tasks</li>
                 </ul>
               </div>
            </motion.div>
          )}

          {activeTab === 'portfolio' && (
            <motion.div key="portfolio" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '32px', padding: '24px', background: 'rgba(16,185,129,0.05)', borderRadius: '20px', border: '1px solid rgba(16,185,129,0.2)' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 'bold', boxShadow: '0 10px 20px rgba(16,185,129,0.3)', flexShrink: 0 }}>$1M+</div>
                <div>
                  <h2 style={{ margin: '0 0 8px 0', fontSize: '28px' }}>The $1M Milestone</h2>
                  <p style={{ margin: 0, color: '#94a3b8', fontSize: '16px' }}>A proven track record of exponential value creation and scaling.</p>
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '32px', borderRadius: '16px', borderLeft: '4px solid #10b981' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '20px' }}>Case Study: Scaling to $1 Million Revenue</h3>
                <p style={{ color: '#cbd5e1', lineHeight: 1.7, margin: '0 0 16px 0', fontSize: '15px' }}>
                  By engineering a massive, fully automated data pipeline and customer acquisition system using n8n and AI, I successfully eliminated 90% of manual operational bottlenecks for the business ecosystem.
                </p>
                <p style={{ color: '#cbd5e1', lineHeight: 1.7, margin: 0, fontSize: '15px' }}>
                  This allowed the core operations to scale relentlessly, handling thousands of transactions per day, ultimately pushing the total revenue generated through the automated architecture past the <strong>$1,000,000</strong> mark.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
