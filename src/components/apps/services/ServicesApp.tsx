'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, Cpu, BarChart3, Calendar, Play, Terminal, CheckCircle2, 
  ArrowUpRight, Database, MessageSquare, ShieldCheck, HelpCircle, ArrowRight,
  TrendingUp, Clock, Activity, RefreshCw, Check
} from 'lucide-react';
import { useWindowManager } from '@/contexts/WindowManager';
import './ServicesApp.css';

type TabType = 'overview' | 'capabilities' | 'portfolio' | 'booking';

interface LogMessage {
  time: string;
  text: string;
  type: 'info' | 'success' | 'warning' | 'ai';
}

export default function ServicesApp() {
  const { openWindow } = useWindowManager();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [simState, setSimState] = useState<'idle' | 'trigger' | 'ai-process' | 'crm-sync' | 'notify' | 'done'>('idle');
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [selectedTools, setSelectedTools] = useState<string[]>(['n8n', 'openai', 'hubspot']);
  const [hoveredMilestone, setHoveredMilestone] = useState<number | null>(4);
  const [selectedNode, setSelectedNode] = useState<'trigger' | 'ai' | 'crm' | 'notify'>('trigger');
  
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Simulation runner
  const startSimulation = () => {
    if (simState !== 'idle') return;
    
    setLogs([]);
    const addLog = (text: string, type: LogMessage['type'] = 'info', delay = 0) => {
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          const now = new Date();
          const timeStr = now.toTimeString().split(' ')[0] + '.' + String(now.getMilliseconds()).padStart(3, '0');
          setLogs(prev => [...prev, { time: timeStr, text, type }]);
          resolve();
        }, delay);
      });
    };

    setSimState('trigger');
    setSelectedNode('trigger');
    addLog('🚀 Webhook trigger received: Lead payload POST /api/v1/lead-ingest', 'info', 0)
      .then(() => addLog('🔍 Signature validated. Payload: { lead: "Alex Rivera", budget: "$50k+", source: "LinkedIn" }', 'info', 700))
      .then(() => {
        setSimState('ai-process');
        setSelectedNode('ai');
        return addLog('🧠 OpenAI GPT-4o Agent: Analyzing lead intent & semantic score...', 'ai', 900);
      })
      .then(() => addLog('🤖 AI Result: Priority VIP Lead (Score: 98/100). Routing strategy generated.', 'success', 1100))
      .then(() => {
        setSimState('crm-sync');
        setSelectedNode('crm');
        return addLog('⚙️ Executing database mutation: Syncing PostgreSQL & HubSpot CRM records.', 'info', 900);
      })
      .then(() => addLog('📁 HubSpot record updated: ID=849302 mapped to "VIP Priority Pipeline".', 'success', 800))
      .then(() => {
        setSimState('notify');
        setSelectedNode('notify');
        return addLog('💬 Dispatching notifications: Building Slack Block Kit & Gmail draft auto-reply.', 'info', 800);
      })
      .then(() => addLog('📨 Draft response inserted into Gmail inbox.', 'success', 600))
      .then(() => addLog('🔔 Priority Slack notification sent to #sales-leads.', 'success', 500))
      .then(() => {
        setSimState('done');
        setSelectedNode('trigger');
        return addLog('🏁 Pipeline run finished successfully in 3.4s (0 retries). Saved 25 mins manual work.', 'success', 900);
      });
  };

  const resetSimulation = () => {
    setSimState('idle');
    setLogs([]);
    setSelectedNode('trigger');
  };

  // Pipeline Cost & Complexity Estimator
  const tools = [
    { id: 'n8n', name: 'n8n Core Workflows', complexity: 2 },
    { id: 'openai', name: 'AI Lead Routing (OpenAI)', complexity: 3 },
    { id: 'databases', name: 'Databases (Postgres, Mongo)', complexity: 2 },
    { id: 'stripe', name: 'Payment/Billing (Stripe)', complexity: 3 },
    { id: 'hubspot', name: 'CRM Integration (HubSpot)', complexity: 2 },
    { id: 'slack', name: 'Notifications (Slack/Discord)', complexity: 1 },
  ];

  const toggleTool = (id: string) => {
    if (selectedTools.includes(id)) {
      if (selectedTools.length > 1) {
        setSelectedTools(selectedTools.filter(t => t !== id));
      }
    } else {
      setSelectedTools([...selectedTools, id]);
    }
  };

  const calculateTotalComplexity = () => {
    let score = selectedTools.reduce((acc, t) => acc + (tools.find(tool => tool.id === t)?.complexity || 0), 0);
    if (score <= 4) return { label: 'Optimized Workflow', color: '#34c759', desc: 'Standard automation pipeline, highly stable, rapid deployment.' };
    if (score <= 8) return { label: 'Advanced Integration', color: '#0a84ff', desc: 'Complex logic branching, database state mapping & AI integrations.' };
    return { label: 'Enterprise Ecosystem', color: '#5e5ce6', desc: 'Agentic workflows, self-healing retries, multiple state-syncs.' };
  };

  const complexityRating = calculateTotalComplexity();

  // Milestone points data for portfolio
  const milestones = [
    { month: 'Start', revenue: 50, label: 'Bootstrap Phase', details: 'Initial setup. Hand-crafted 15 custom n8n workflows for marketing & sales teams.' },
    { month: 'M3', revenue: 150, label: 'Cluster Deployment', details: 'Deployed multi-tenant n8n clusters handling 250,000+ monthly events for SaaS startups.' },
    { month: 'M6', revenue: 380, label: 'AI Agent Integration', details: 'Integrated OpenAI GPT-4o and Vector DB RAG pipelines directly into n8n workflows.' },
    { month: 'M9', revenue: 720, label: 'High-Throughput Scaling', details: 'Scaled production servers to process high-volume webhooks with 99.98% reliability.' },
    { month: 'M12', revenue: 1250, label: '$1.25M+ Milestone', details: 'Surpassed over $1.25M in cumulative client pipeline revenue generated & processed.' },
  ];

  return (
    <div className="services">
      {/* Sleek macOS System Settings Sidebar */}
      <div className="services-sidebar">
        {/* Brand */}
        <div className="services-sidebar-header">
          <div className="services-sidebar-brand-icon" style={{ background: 'linear-gradient(135deg, #0a84ff, #5e5ce6)' }}>
            <Zap size={14} color="#fff" />
          </div>
          <div className="services-sidebar-brand-text">
            <h2>Ryuk Labs</h2>
            <p>Automation Hub</p>
          </div>
        </div>

        {/* Nav list */}
        <div className="services-sidebar-nav">
          {[
            { id: 'overview', label: 'Overview', icon: <Zap size={12} />, iconBg: '#0a84ff' },
            { id: 'capabilities', label: 'Capabilities', icon: <Cpu size={12} />, iconBg: '#5e5ce6' },
            { id: 'portfolio', label: 'Portfolio', icon: <BarChart3 size={12} />, iconBg: '#34c759' },
            { id: 'booking', label: 'Get Started', icon: <Calendar size={12} />, iconBg: '#ff9f0a' },
          ].map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as TabType)}
                className={`services-sidebar-item ${isActive ? 'active' : ''}`}
              >
                <span className="services-sidebar-icon" style={{ background: item.iconBg }}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Footer info in sidebar */}
        <div className="services-sidebar-footer">
          <div className="services-sidebar-status">
            <div className="services-sidebar-status-dot" />
            <span>System Active</span>
          </div>
        </div>
      </div>

      {/* Main Dynamic Viewport */}
      <div className="services-content">
        <div className="services-section">
          <AnimatePresence mode="wait">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="services-body"
              >
                <h1 className="services-header-title">Automation Services</h1>
                
                <div className="services-inset-box">
                  <p className="services-description">
                    Powering operations with enterprise n8n workflow design. We build self-healing pipelines that bridge apps, databases, and AI models to automate high-volume manual tasks.
                  </p>
                </div>

                {/* Workflow Engine Canvas Box */}
                <div className="services-inset-box">
                  <div className="services-engine-header">
                    <span className="services-engine-tag">N8N WORKFLOW CANVAS</span>
                    <span className="services-engine-sub">Click node to inspect • Interactive live demo</span>
                  </div>

                  <div className="services-pipeline">
                    {/* SVG Connecting Flow Lines */}
                    <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1 }}>
                      <path 
                        d="M 90 60 H 220" 
                        fill="none" 
                        stroke={simState !== 'idle' ? '#0a84ff' : 'var(--border-color)'} 
                        strokeWidth="2.5" 
                        className={`services-flow-line ${simState !== 'idle' ? 'active' : ''}`}
                      />
                      <path 
                        d="M 270 60 H 400" 
                        fill="none" 
                        stroke={['crm-sync', 'notify', 'done'].includes(simState) ? '#5e5ce6' : 'var(--border-color)'} 
                        strokeWidth="2.5" 
                        className={`services-flow-line ${['crm-sync', 'notify', 'done'].includes(simState) ? 'active' : ''}`}
                      />
                      <path 
                        d="M 450 60 H 580" 
                        fill="none" 
                        stroke={['notify', 'done'].includes(simState) ? '#34c759' : 'var(--border-color)'} 
                        strokeWidth="2.5" 
                        className={`services-flow-line ${['notify', 'done'].includes(simState) ? 'active' : ''}`}
                      />
                    </svg>

                    {/* Node 1: Webhook Trigger */}
                    <div 
                      onClick={() => setSelectedNode('trigger')}
                      className={`services-pipeline-node ${selectedNode === 'trigger' ? 'selected' : ''}`}
                    >
                      <div className={`services-pipeline-node-circle ${simState === 'trigger' ? 'active-blue' : ''}`}>
                        <Zap size={18} />
                      </div>
                      <span className={`services-pipeline-node-label ${simState === 'trigger' ? 'active-blue' : ''}`}>Webhook</span>
                    </div>

                    {/* Node 2: OpenAI Agent */}
                    <div 
                      onClick={() => setSelectedNode('ai')}
                      className={`services-pipeline-node ${selectedNode === 'ai' ? 'selected' : ''}`}
                    >
                      <div className={`services-pipeline-node-circle ${simState === 'ai-process' ? 'active-purple' : ''}`}>
                        <Cpu size={18} />
                      </div>
                      <span className={`services-pipeline-node-label ${simState === 'ai-process' ? 'active-purple' : ''}`}>AI Agent</span>
                    </div>

                    {/* Node 3: HubSpot/Db Sync */}
                    <div 
                      onClick={() => setSelectedNode('crm')}
                      className={`services-pipeline-node ${selectedNode === 'crm' ? 'selected' : ''}`}
                    >
                      <div className={`services-pipeline-node-circle ${simState === 'crm-sync' ? 'active-purple' : ''}`}>
                        <Database size={18} />
                      </div>
                      <span className={`services-pipeline-node-label ${simState === 'crm-sync' ? 'active-purple' : ''}`}>CRM Sync</span>
                    </div>

                    {/* Node 4: Slack & Mail Outbox */}
                    <div 
                      onClick={() => setSelectedNode('notify')}
                      className={`services-pipeline-node ${selectedNode === 'notify' ? 'selected' : ''}`}
                    >
                      <div className={`services-pipeline-node-circle ${simState === 'notify' ? 'active-green' : ''}`}>
                        <MessageSquare size={18} />
                      </div>
                      <span className={`services-pipeline-node-label ${simState === 'notify' ? 'active-green' : ''}`}>Slack/Notify</span>
                    </div>
                  </div>

                  {/* Node Inspect Footer */}
                  <div className="services-node-inspect-bar">
                    {selectedNode === 'trigger' && <p>⚡ <strong>Webhook Node</strong>: Listens for incoming HTTP POST payloads with OAuth2 signature validation (Latency: ~12ms).</p>}
                    {selectedNode === 'ai' && <p>🧠 <strong>OpenAI GPT-4o Agent</strong>: Autonomous intent scoring, sentiment analysis & vector RAG lookup (Latency: ~1,240ms).</p>}
                    {selectedNode === 'crm' && <p>⚙️ <strong>CRM & Database Sync</strong>: Self-healing upsert query patching HubSpot deals and PostgreSQL tables (Latency: ~180ms).</p>}
                    {selectedNode === 'notify' && <p>💬 <strong>Slack & Email Dispatcher</strong>: Sends Slack Block Kit alerts to sales team and generates draft emails (Latency: ~95ms).</p>}
                  </div>
                </div>

                {/* Terminal Logs & Controller */}
                <div className="services-inset-box services-terminal">
                  {/* Panel Header */}
                  <div className="services-terminal-header">
                    <div className="services-terminal-title">
                      <Terminal size={12} />
                      <span>pipeline_runner.log</span>
                    </div>
                    
                    <div className="services-terminal-actions">
                      {simState !== 'idle' && (
                        <button 
                          onClick={resetSimulation}
                          className="services-btn services-btn-secondary"
                        >
                          <RefreshCw size={11} /> Reset
                        </button>
                      )}
                      <button 
                        onClick={startSimulation}
                        disabled={simState !== 'idle'}
                        className="services-btn services-btn-primary"
                      >
                        <Play size={11} fill={simState === 'idle' ? 'currentColor' : 'none'} />
                        {simState === 'idle' ? 'Run Demo' : 'Running...'}
                      </button>
                    </div>
                  </div>

                  {/* Log Terminal Window */}
                  <div ref={logContainerRef} className="services-terminal-body">
                    {logs.length === 0 ? (
                      <div className="services-terminal-empty">
                        Terminal ready. Click "Run Demo" to start live workflow execution simulation.
                      </div>
                    ) : (
                      logs.map((log, index) => (
                        <div key={index} className="services-log-line">
                          <span className="services-log-time">[{log.time}]</span>
                          <span className={`services-log-text ${log.type}`}>
                            {log.text}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* CAPABILITIES TAB */}
            {activeTab === 'capabilities' && (
              <motion.div
                key="capabilities"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="services-body"
              >
                <h1 className="services-header-title">Technical Capabilities</h1>
                
                <div className="services-grid-2">
                  <div className="services-inset-box">
                    <h3 className="services-card-title">n8n Integrations</h3>
                    <div className="services-feature-list">
                      {[
                        'Complex nested logic & dynamic data merging',
                        'Self-healing automation with auto-retry on API failure',
                        'Secure webhook validation and secure credential stores',
                        'High scalability handling 1,000,000+ operations/mo',
                      ].map((feat, i) => (
                        <div key={i} className="services-feature-item">
                          <CheckCircle2 size={13} className="services-feature-icon" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="services-inset-box">
                    <h3 className="services-card-title">AI & Agents</h3>
                    <div className="services-feature-list">
                      {[
                        'Contextual lead enrichment using AI agents',
                        'Vector database syncing (Pinecone/PGVector)',
                        'Intelligent semantic routing & sentiment scoring',
                        'Human-in-the-loop validation gates for review',
                      ].map((feat, i) => (
                        <div key={i} className="services-feature-item">
                          <CheckCircle2 size={13} className="services-feature-icon" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="services-inset-box">
                  <div className="services-security-row">
                    <ShieldCheck size={20} style={{ color: '#34c759', flexShrink: 0 }} />
                    <div>
                      <h4>Enterprise Security</h4>
                      <p>Workflows are hosted inside custom VPC clusters, using AES-256 encryption for api keys and access tokens.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* PORTFOLIO TAB — REVISED WITH MACOS SYSTEM SETTINGS DESIGN */}
            {activeTab === 'portfolio' && (
              <motion.div
                key="portfolio"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="services-body"
              >
                <h1 className="services-header-title">Revenue Pipeline</h1>
                
                {/* REVISED MACOS HERO METRIC SECTION (REPLACING THE OLD PLAIN CIRCLE) */}
                <div className="services-inset-box services-mac-hero-card">
                  <div className="mac-hero-top">
                    <span className="mac-hero-badge">CUMULATIVE CLIENT IMPACT</span>
                    <span className="mac-hero-status"><Check size={12} /> Verified Pipeline Data</span>
                  </div>

                  <div className="mac-hero-body">
                    <div className="mac-hero-big-text">$1,250,000+</div>
                    <div className="mac-hero-info">
                      <h3>Pipeline Revenue Generated & Synced</h3>
                      <p>Our automation architectures have processed, scored, and synced over <strong>$1.25M+ in verified pipeline revenue</strong> across startup and enterprise CRM setups.</p>
                    </div>
                  </div>

                  {/* 4 macOS Pill Stats */}
                  <div className="mac-stats-grid">
                    <div className="mac-stat-item">
                      <span className="mac-stat-val">$1.25M+</span>
                      <span className="mac-stat-lbl">Revenue Processed</span>
                    </div>
                    <div className="mac-stat-item">
                      <span className="mac-stat-val">14,200+ hrs</span>
                      <span className="mac-stat-lbl">Manual Time Saved</span>
                    </div>
                    <div className="mac-stat-item">
                      <span className="mac-stat-val">99.98%</span>
                      <span className="mac-stat-lbl">Execution Accuracy</span>
                    </div>
                    <div className="mac-stat-item">
                      <span className="mac-stat-val">45+</span>
                      <span className="mac-stat-lbl">Live Enterprise Pipelines</span>
                    </div>
                  </div>
                </div>

                {/* Interactive SVG Chart */}
                <div className="services-inset-box services-chart-box">
                  <div className="services-chart-header">
                    <h4 className="services-chart-title">Revenue Generated (USD in thousands)</h4>
                    <span className="services-chart-growth"><TrendingUp size={13} /> +420% Growth YoY</span>
                  </div>
                  
                  <div className="services-chart-area">
                    <svg viewBox="0 0 500 120">
                      <line x1="0" y1="20" x2="500" y2="20" className="services-chart-grid-line" />
                      <line x1="0" y1="60" x2="500" y2="60" className="services-chart-grid-line" />
                      <line x1="0" y1="100" x2="500" y2="100" className="services-chart-grid-line" />
                      
                      {/* Line Chart path */}
                      <path 
                        d="M 20 110 L 120 95 L 240 70 L 360 45 L 480 15" 
                        fill="none" 
                        stroke="url(#services-chart-gradient)" 
                        strokeWidth="3.5" 
                        strokeLinecap="round"
                      />

                      {/* Gradient under line */}
                      <path 
                        d="M 20 110 L 120 95 L 240 70 L 360 45 L 480 15 L 480 120 L 20 120 Z" 
                        fill="url(#services-chart-area-gradient)"
                      />

                      <defs>
                        <linearGradient id="services-chart-gradient" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#0a84ff" />
                          <stop offset="100%" stopColor="#34c759" />
                        </linearGradient>
                        <linearGradient id="services-chart-area-gradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="rgba(52, 199, 89, 0.2)" />
                          <stop offset="100%" stopColor="rgba(52, 199, 89, 0.0)" />
                        </linearGradient>
                      </defs>

                      {/* Interactive dots */}
                      {[
                        { cx: 20, cy: 110 },
                        { cx: 120, cy: 95 },
                        { cx: 240, cy: 70 },
                        { cx: 360, cy: 45 },
                        { cx: 480, cy: 15 }
                      ].map((pt, idx) => (
                        <circle 
                          key={idx} 
                          cx={pt.cx} 
                          cy={pt.cy} 
                          r={hoveredMilestone === idx ? 7 : 4.5} 
                          fill={hoveredMilestone === idx ? 'var(--accent)' : '#34c759'} 
                          stroke="var(--bg-primary)" 
                          strokeWidth="1.5"
                          className="services-chart-dot"
                          onClick={() => setHoveredMilestone(idx)}
                          onMouseEnter={() => setHoveredMilestone(idx)}
                        />
                      ))}
                    </svg>
                  </div>

                  {/* X Axis Labels */}
                  <div className="services-chart-labels">
                    <span onClick={() => setHoveredMilestone(0)} style={{ cursor: 'pointer' }}>Start</span>
                    <span onClick={() => setHoveredMilestone(1)} style={{ cursor: 'pointer' }}>M3</span>
                    <span onClick={() => setHoveredMilestone(2)} style={{ cursor: 'pointer' }}>M6</span>
                    <span onClick={() => setHoveredMilestone(3)} style={{ cursor: 'pointer' }}>M9</span>
                    <span onClick={() => setHoveredMilestone(4)} style={{ cursor: 'pointer' }}>M12</span>
                  </div>

                  {/* Interactive Tooltip box */}
                  <div className="services-chart-tooltip">
                    {hoveredMilestone === null ? (
                      <div className="services-chart-tooltip-hint">
                        <HelpCircle size={14} /> Hover or click points on the revenue chart above to see milestone achievements.
                      </div>
                    ) : (
                      <div>
                        <div className="services-chart-tooltip-header">
                          <span className="services-chart-tooltip-month">{milestones[hoveredMilestone].month} • {milestones[hoveredMilestone].label}</span>
                          <span className="services-chart-tooltip-revenue">${milestones[hoveredMilestone].revenue}k generated</span>
                        </div>
                        <p className="services-chart-tooltip-detail">{milestones[hoveredMilestone].details}</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* GET STARTED TAB */}
            {activeTab === 'booking' && (
              <motion.div
                key="booking"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="services-body"
              >
                <h1 className="services-header-title">Launch Your Integration</h1>
                
                <div className="services-inset-box">
                  <div className="services-tool-grid">
                    {tools.map(tool => {
                      const isSelected = selectedTools.includes(tool.id);
                      return (
                        <div 
                          key={tool.id} 
                          onClick={() => toggleTool(tool.id)}
                          className={`services-tool-item ${isSelected ? 'selected' : ''}`}
                        >
                          <span className="services-tool-name">{tool.name}</span>
                          <div className={`services-tool-checkbox ${isSelected ? 'checked' : ''}`}>
                            {isSelected && <span className="services-tool-checkmark">✓</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="services-complexity-divider">
                    <div className="services-complexity-header">
                      <span className="services-complexity-label">COMPLEXITY CATEGORY:</span>
                      <span 
                        className="services-complexity-badge"
                        style={{ 
                          color: complexityRating.color, 
                          background: `${complexityRating.color}15`, 
                          border: `1.5px solid ${complexityRating.color}30` 
                        }}
                      >
                        {complexityRating.label}
                      </span>
                    </div>
                    <p className="services-complexity-desc">{complexityRating.desc}</p>
                  </div>
                </div>

                <div className="services-cta-grid">
                  <button 
                    onClick={() => openWindow('mail')}
                    className="services-cta-btn services-cta-primary"
                    style={{ cursor: 'pointer' }}
                  >
                    Initiate Project via Email
                    <ArrowUpRight size={14} />
                  </button>

                  <a 
                    href="https://www.linkedin.com/in/aulia-malik-cahyadi-503b22392"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="services-cta-btn services-cta-secondary"
                  >
                    Connect on LinkedIn
                    <ArrowRight size={14} />
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
