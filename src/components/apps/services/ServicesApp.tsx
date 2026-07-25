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
  const [hoveredMilestone, setHoveredMilestone] = useState<number | null>(null);
  const [selectedNode, setSelectedNode] = useState<'trigger' | 'ai' | 'crm' | 'notify'>('trigger');
  const [chartPeriod, setChartPeriod] = useState<'weekly' | 'monthly' | 'annual'>('monthly');
  const [showPeriodDropdown, setShowPeriodDropdown] = useState(false);
  const svgChartRef = useRef<SVGSVGElement>(null);
  
  const logContainerRef = useRef<HTMLDivElement>(null);

  // ── Chart period data configs ──────────────────────────────────────────────
  const chartConfigs = {
    weekly: {
      labels: ['W1','W2','W3','W4','W5','W6','W7','W8','W9','W10','W11','W12'],
      fullLabels: ['Week 1','Week 2','Week 3','Week 4','Week 5','Week 6','Week 7','Week 8','Week 9','Week 10','Week 11','Week 12'],
      values: [18000, 26000, 31000, 45000, 52000, 68000, 74000, 89000, 105000, 130000, 158000, 195000],
      yAxis: [{ label: '$0', y: 190 }, { label: '$50k', y: 140.76 }, { label: '$100k', y: 91.52 }, { label: '$150k', y: 42.28 }, { label: '$200k', y: 10 }],
    },
    monthly: {
      labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
      fullLabels: ['Jan 2025','Feb 2025','Mar 2025','Apr 2025','May 2025','Jun 2025','Jul 2025','Aug 2025','Sep 2025','Oct 2025','Nov 2025','Dec 2025'],
      values: [62000, 89000, 112000, 145000, 188000, 225000, 271000, 320000, 415000, 680000, 980000, 1250000],
      yAxis: [{ label: '$0', y: 190 }, { label: '$310k', y: 140.76 }, { label: '$625k', y: 91.52 }, { label: '$940k', y: 42.28 }, { label: '$1.25M', y: 10 }],
    },
    annual: {
      labels: ['2020','2021','2022','2023','2024','2025'],
      fullLabels: ['FY 2020','FY 2021','FY 2022','FY 2023','FY 2024','FY 2025'],
      values: [28000, 95000, 210000, 490000, 820000, 1250000],
      yAxis: [{ label: '$0', y: 190 }, { label: '$310k', y: 140.76 }, { label: '$625k', y: 91.52 }, { label: '$940k', y: 42.28 }, { label: '$1.25M', y: 10 }],
    },
  };

  const activeCfg = chartConfigs[chartPeriod];
  const n = activeCfg.values.length;
  const xStart = 40, xEnd = 532;
  const xStep = (xEnd - xStart) / (n - 1);
  const xPos = Array.from({ length: n }, (_, i) => xStart + i * xStep);
  const maxVal = Math.max(...activeCfg.values);
  const yTop = 10, yBot = 190;
  const yPos = activeCfg.values.map(v => yBot - ((v / maxVal) * (yBot - yTop)));

  // Build smooth bezier path from data points
  const buildPath = (xs: number[], ys: number[], close = false) => {
    if (xs.length < 2) return '';
    let d = `M ${xs[0]} ${ys[0]}`;
    for (let i = 1; i < xs.length; i++) {
      const cpX = (xs[i - 1] + xs[i]) / 2;
      d += ` C ${cpX} ${ys[i - 1]}, ${cpX} ${ys[i]}, ${xs[i]} ${ys[i]}`;
    }
    if (close) d += ` L ${xs[xs.length - 1]} ${yBot} L ${xs[0]} ${yBot} Z`;
    return d;
  };

  const exportCSV = () => {
    const cfg = chartConfigs[chartPeriod];
    const rows = ['Period,Revenue (USD)', ...cfg.fullLabels.map((l, i) => `${l},${cfg.values[i]}`)];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ryuklabs-revenue-${chartPeriod}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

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

            {/* PORTFOLIO TAB — Framer Metric Flow Chart (exact from user source) */}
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

                {/* ── Framer Metric Flow Chart ── */}
                <div className="services-inset-box" style={{ padding: '24px', background: 'rgb(248, 250, 251)' }}>

                  {/* Header Row */}
                  <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: '16px', marginBottom: '8px' }}>
                    <div style={{ flex: 1, minWidth: '260px' }}>
                      <div style={{ fontFamily: 'var(--font-system)', fontSize: '16px', fontWeight: 500, color: 'rgb(34, 34, 34)', marginBottom: '4px', letterSpacing: '-0.01em' }}>
                        Revenue Pipeline Performance
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '9px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline' }}>
                          <span style={{ fontFamily: 'var(--font-system)', fontSize: '34px', fontWeight: 700, color: 'rgb(34, 34, 34)', letterSpacing: '-0.01em', lineHeight: '1.29em' }}>$1,250,000</span>
                          <span style={{ fontFamily: 'var(--font-system)', fontSize: '28px', fontWeight: 400, color: 'rgb(190, 193, 202)', letterSpacing: '-0.01em' }}>+</span>
                        </div>
                        <span style={{ fontFamily: 'var(--font-system)', fontSize: '14px', fontWeight: 600, letterSpacing: '-0.01em', padding: '2.5px 11px', borderRadius: '7px', background: 'rgb(214, 243, 234)', color: 'rgb(20, 148, 107)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <svg width="12" height="12" viewBox="0 0 14 14"><path d="M7 3l4 6H3z" fill="rgb(20, 148, 107)" /></svg>
                          +420% YoY
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', position: 'relative', zIndex: 15 }}>
                      {/* Period Dropdown */}
                      <div style={{ position: 'relative' }}>
                        <button
                          onClick={() => setShowPeriodDropdown(v => !v)}
                          style={{ appearance: 'none', background: '#fff', color: 'rgb(34,34,34)', border: '1px solid #e5e5e5', borderRadius: '8px', padding: '0 12px', height: '36px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-system)', fontSize: '13px', fontWeight: 500 }}
                        >
                          {chartPeriod === 'weekly' ? 'Weekly' : chartPeriod === 'monthly' ? 'Monthly' : 'Annual'}
                          <svg width="8" height="5" viewBox="0 0 10 6" fill="none" style={{ opacity: 0.5, transition: 'transform 0.2s', transform: showPeriodDropdown ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                            <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>
                        {showPeriodDropdown && (
                          <div style={{ position: 'absolute', top: '42px', right: 0, background: 'white', border: '1px solid #e5e5e5', borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', overflow: 'hidden', minWidth: '120px', zIndex: 50 }}>
                            {(['weekly', 'monthly', 'annual'] as const).map(p => (
                              <button key={p} onClick={() => { setChartPeriod(p); setShowPeriodDropdown(false); setHoveredMilestone(null); }}
                                style={{ display: 'block', width: '100%', padding: '9px 16px', textAlign: 'left', background: chartPeriod === p ? 'rgba(17,145,247,0.07)' : 'transparent', color: chartPeriod === p ? 'rgb(17,145,247)' : 'rgb(34,34,34)', fontFamily: 'var(--font-system)', fontSize: '13px', fontWeight: chartPeriod === p ? 600 : 400, border: 'none', cursor: 'pointer' }}>
                                {p === 'weekly' ? 'Weekly' : p === 'monthly' ? 'Monthly' : 'Annual'}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Export / Save Button */}
                      <button
                        onClick={exportCSV}
                        title="Export as CSV"
                        style={{ appearance: 'none', background: '#fff', color: 'rgb(34,34,34)', border: '1px solid #e5e5e5', borderRadius: '8px', padding: '0 12px', height: '36px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </button>
                    </div>
                  </div>

                  {/* SVG Chart */}
                  <div style={{ width: '100%', height: '257px', marginTop: '10px', position: 'relative' }} onClick={() => setShowPeriodDropdown(false)}>
                    <svg
                      ref={svgChartRef}
                      width="100%" height="235"
                      viewBox="0 0 572 235"
                      style={{ display: 'block', overflow: 'visible', cursor: 'pointer' }}
                      onMouseMove={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const mouseX = ((e.clientX - rect.left) / rect.width) * 572;
                        let closest = 0, minD = Infinity;
                        xPos.forEach((x, i) => { const d = Math.abs(x - mouseX); if (d < minD) { minD = d; closest = i; } });
                        setHoveredMilestone(closest);
                      }}
                      onMouseLeave={() => setHoveredMilestone(null)}
                    >
                      <defs>
                        <linearGradient id="gradient-monthly-svc" x1="0" y1="0" x2="0" y2="190" gradientUnits="userSpaceOnUse">
                          <stop offset="10%" stopColor="rgb(17, 145, 247)" stopOpacity="0.24" />
                          <stop offset="100%" stopColor="rgb(255, 255, 255)" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>

                      {/* Gridlines & Y-axis labels */}
                      {activeCfg.yAxis.map((tick, i) => (
                        <g key={i}>
                          <line x1="40" x2="532" y1={tick.y} y2={tick.y} stroke="rgb(238, 240, 248)" strokeWidth={i === 0 ? 2 : 1.5} />
                          <text x="32" y={tick.y} fontSize="11" fill="rgb(34,34,34)" textAnchor="end" alignmentBaseline="middle"
                            style={{ fontFamily: 'var(--font-system)', opacity: 0.6 }}>{tick.label}</text>
                        </g>
                      ))}

                      {/* Area Fill */}
                      <path d={buildPath(xPos, yPos, true)} fill="url(#gradient-monthly-svc)" />

                      {/* Main Line */}
                      <path d={buildPath(xPos, yPos, false)} stroke="rgb(17, 145, 247)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />

                      {/* Hover Dot + Guideline */}
                      {hoveredMilestone !== null && (() => {
                        const px = xPos[hoveredMilestone], py = yPos[hoveredMilestone];
                        return (
                          <g>
                            <line x1={px} y1={py} x2={px} y2="190" stroke="rgb(17,145,247)" strokeWidth="1.5" strokeDasharray="3 3" />
                            <circle cx={px} cy={py} r="6.5" fill="rgb(17,145,247)" stroke="white" strokeWidth="2.5" />
                          </g>
                        );
                      })()}

                      {/* X-Axis Labels */}
                      {activeCfg.labels.map((lbl, i) => (
                        <g key={i}>
                          <rect x={xPos[i] - 22} y="198" width="44" height="28" rx="8"
                            fill={hoveredMilestone === i ? 'rgba(17,145,247,0.08)' : 'transparent'} />
                          <text x={xPos[i]} y="212" fontSize="12" textAnchor="middle" alignmentBaseline="central"
                            fill={hoveredMilestone === i ? 'rgb(17,145,247)' : 'rgb(34,34,34)'}
                            fontWeight={hoveredMilestone === i ? '700' : '500'}
                            opacity={hoveredMilestone === i ? 1 : 0.7}
                            style={{ fontFamily: 'var(--font-system)', pointerEvents: 'none' }}>
                            {lbl}
                          </text>
                        </g>
                      ))}
                    </svg>

                    {/* Floating Tooltip */}
                    {hoveredMilestone !== null && (() => {
                      const px = xPos[hoveredMilestone], py = yPos[hoveredMilestone];
                      const val = activeCfg.values[hoveredMilestone];
                      const lbl = activeCfg.fullLabels[hoveredMilestone];
                      return (
                        <div style={{ position: 'absolute', left: `${(px / 572) * 100}%`, top: `${(py / 235) * 100}%`, transform: 'translate(-50%, -120%)', pointerEvents: 'none', zIndex: 20 }}>
                          <div style={{ background: 'white', borderRadius: '14px', padding: '8px 14px', minWidth: '130px', textAlign: 'center', boxShadow: '0 8px 30px rgba(0,0,0,0.12)', border: '1px solid rgba(229,229,229,0.8)' }}>
                            <span style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#94a3b8', marginBottom: '2px', fontFamily: 'var(--font-system)' }}>{lbl}</span>
                            <span style={{ display: 'block', fontSize: '15px', fontWeight: 700, color: 'rgb(34,34,34)', fontFamily: 'var(--font-system)' }}>
                              ${val.toLocaleString('en-US')}
                            </span>
                          </div>
                        </div>
                      );
                    })()}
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
