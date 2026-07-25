'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, Cpu, BarChart3, Calendar, Play, Terminal, CheckCircle2, 
  ArrowUpRight, Database, MessageSquare, ShieldCheck, HelpCircle, ArrowRight,
  Activity, Sparkles, TrendingUp, Layers, RefreshCw, Check, Lock, Server, Clock, DollarSign, FileText, Sliders
} from 'lucide-react';
import { useWindowManager } from '@/contexts/WindowManager';
import './ServicesApp.css';

type TabType = 'overview' | 'capabilities' | 'portfolio' | 'booking';

interface LogMessage {
  time: string;
  node: string;
  text: string;
  type: 'info' | 'success' | 'warning' | 'ai';
}

interface WorkflowNode {
  id: string;
  name: string;
  type: string;
  icon: React.ReactNode;
  status: 'idle' | 'running' | 'success';
  detail: string;
  latency: string;
}

export default function ServicesApp() {
  const { openWindow } = useWindowManager();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [simState, setSimState] = useState<'idle' | 'trigger' | 'ai-process' | 'crm-sync' | 'notify' | 'done'>('idle');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('webhook');
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [selectedTools, setSelectedTools] = useState<string[]>(['n8n', 'openai', 'hubspot']);
  const [activeMilestoneIndex, setActiveMilestoneIndex] = useState<number>(4);
  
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
    const addLog = (node: string, text: string, type: LogMessage['type'] = 'info', delay = 0) => {
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          const now = new Date();
          const timeStr = now.toTimeString().split(' ')[0] + '.' + String(now.getMilliseconds()).padStart(3, '0');
          setLogs(prev => [...prev, { time: timeStr, node, text, type }]);
          resolve();
        }, delay);
      });
    };

    setSimState('trigger');
    setSelectedNodeId('webhook');
    addLog('Webhook Trigger', '⚡ Payload received: POST /api/v1/lead-ingest from LinkedIn Webhook', 'info', 0)
      .then(() => addLog('Webhook Trigger', '🔍 Validated OAuth2 signature. Raw payload parsed: { lead: "Alex Rivera", budget: "$50k+", company: "SaaS Systems" }', 'info', 700))
      .then(() => {
        setSimState('ai-process');
        setSelectedNodeId('ai-agent');
        return addLog('AI Agent Node', '🧠 Routing to OpenAI GPT-4o Vision Agent with System Prompt #849.', 'ai', 900);
      })
      .then(() => addLog('AI Agent Node', '🤖 Intent classified: "Enterprise Automation Custom Cluster". Priority Score: 98/100 (High-Intent VIP).', 'success', 1100))
      .then(() => addLog('AI Agent Node', '💡 Compiled dynamic proposal brief & vector DB contextual recommendations.', 'ai', 800))
      .then(() => {
        setSimState('crm-sync');
        setSelectedNodeId('crm-node');
        return addLog('CRM & DB Sync', '⚙️ Dispatching mutation to PostgreSQL Cluster & HubSpot CRM API.', 'info', 900);
      })
      .then(() => addLog('CRM & DB Sync', '📁 Database row inserted (ID #849302). HubSpot Deal updated: Stage -> "Qualified VIP".', 'success', 800))
      .then(() => {
        setSimState('notify');
        setSelectedNodeId('slack-notify');
        return addLog('Slack & Gmail Node', '💬 Building Slack Block Kit card & Gmail draft template.', 'info', 800);
      })
      .then(() => addLog('Slack & Gmail Node', '📨 Draft personalized response inserted in Gmail inbox.', 'success', 600))
      .then(() => addLog('Slack & Gmail Node', '🔔 Priority Slack notification broadcast to #sales-vip-leads.', 'success', 500))
      .then(() => {
        setSimState('done');
        setSelectedNodeId('webhook');
        return addLog('Execution Summary', '🏁 Workflow Run #94021 completed successfully in 3.42s (0 retries). Estimated manual time saved: 25 mins.', 'success', 900);
      });
  };

  const resetSimulation = () => {
    setSimState('idle');
    setLogs([]);
    setSelectedNodeId('webhook');
  };

  // Node details mapping for inspector
  const nodesInfo: Record<string, WorkflowNode> = {
    'webhook': {
      id: 'webhook',
      name: 'n8n Webhook Trigger',
      type: 'Trigger Node',
      icon: <Zap size={18} />,
      status: simState === 'trigger' ? 'running' : simState !== 'idle' ? 'success' : 'idle',
      detail: 'HTTP POST listener listening for incoming webhook events from web apps, forms, or API gateways with SSL validation.',
      latency: '12ms'
    },
    'ai-agent': {
      id: 'ai-agent',
      name: 'OpenAI GPT-4o Agent',
      type: 'AI Processing Node',
      icon: <Cpu size={18} />,
      status: simState === 'ai-process' ? 'running' : ['crm-sync', 'notify', 'done'].includes(simState) ? 'success' : 'idle',
      detail: 'Semantic lead scoring, automatic intent extraction, and contextual RAG search against internal knowledge base.',
      latency: '1,240ms'
    },
    'crm-node': {
      id: 'crm-node',
      name: 'HubSpot & Postgres Sync',
      type: 'Database & CRM Node',
      icon: <Database size={18} />,
      status: simState === 'crm-sync' ? 'running' : ['notify', 'done'].includes(simState) ? 'success' : 'idle',
      detail: 'Self-healing upsert query updating customer records, deal pipeline stages, and custom PostgreSQL database tables.',
      latency: '180ms'
    },
    'slack-notify': {
      id: 'slack-notify',
      name: 'Slack & Email Dispatcher',
      type: 'Notification Node',
      icon: <MessageSquare size={18} />,
      status: simState === 'notify' ? 'running' : simState === 'done' ? 'success' : 'idle',
      detail: 'Sends real-time formatted Slack Block Kit cards to executive channels & creates auto-draft emails in Gmail.',
      latency: '95ms'
    }
  };

  // Tool selector list
  const tools = [
    { id: 'n8n', name: 'n8n Workflow Engine', icon: '⚡', complexity: 2 },
    { id: 'openai', name: 'AI & LLM (OpenAI/Claude)', icon: '🤖', complexity: 3 },
    { id: 'databases', name: 'Postgres / Supabase DB', icon: '🗄️', complexity: 2 },
    { id: 'stripe', name: 'Stripe & Billing Webhooks', icon: '💳', complexity: 3 },
    { id: 'hubspot', name: 'HubSpot & Salesforce CRM', icon: '🎯', complexity: 2 },
    { id: 'slack', name: 'Slack & Discord Bots', icon: '💬', complexity: 1 },
    { id: 'pinecone', name: 'Vector DB RAG Search', icon: '🧠', complexity: 3 },
    { id: 'redis', name: 'Redis Queue & Rate Limiter', icon: '🚀', complexity: 2 }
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
    if (score <= 5) return { label: 'High-Speed Workflow', color: '#10b981', desc: 'Streamlined automation pipeline, ultra-fast deployment within 3-5 days.' };
    if (score <= 9) return { label: 'Advanced AI Architecture', color: '#3b82f6', desc: 'Multi-branch workflow logic, database state sync & autonomous AI routing.' };
    return { label: 'Enterprise Agentic Ecosystem', color: '#8b5cf6', desc: 'Self-healing n8n clusters, vector embeddings, human-in-the-loop validation & high throughput.' };
  };

  const complexityRating = calculateTotalComplexity();

  // Milestone points data for portfolio
  const milestones = [
    { month: 'Phase 1', revenue: '$120,000+', title: 'Agency Bootstrap & Core n8n Setup', details: 'Built first 15 custom n8n workflows for marketing & sales teams. Replaced 3 manual data entry roles with automated webhooks.' },
    { month: 'Phase 2', revenue: '$380,000+', title: 'Multi-Tenant n8n Clusters', details: 'Deployed containerized n8n instances handling 250,000+ monthly executions across e-commerce and B2B SaaS setups.' },
    { month: 'Phase 3', revenue: '$750,000+', title: 'Autonomous AI Agent Integration', details: 'Embedded OpenAI GPT-4o and Pinecone RAG pipelines directly into n8n workflows, reducing lead response times from hours to 8 seconds.' },
    { month: 'Phase 4', revenue: '$1,250,000+', title: '$1.25M+ Cumulative Client Revenue', details: 'Surpassed over $1.25M in verified client pipeline revenue generated and processed through custom Ryuk Labs automation architectures.' },
  ];

  const activeMilestone = milestones[activeMilestoneIndex] || milestones[3];

  return (
    <div className="services-container">
      {/* High-Tech Sidebar */}
      <div className="services-sidebar">
        {/* Brand */}
        <div className="services-sidebar-brand">
          <div className="services-brand-badge">
            <Zap size={16} color="#fff" />
          </div>
          <div>
            <h2 className="services-brand-title">Ryuk Labs</h2>
            <p className="services-brand-sub">n8n Automation Hub</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="services-nav">
          {[
            { id: 'overview', label: 'Workflow Engine', icon: <Zap size={14} />, color: '#3b82f6' },
            { id: 'capabilities', label: 'Tech Stack', icon: <Cpu size={14} />, color: '#8b5cf6' },
            { id: 'portfolio', label: 'Impact & Revenue', icon: <TrendingUp size={14} />, color: '#10b981' },
            { id: 'booking', label: 'Build Estimator', icon: <Sliders size={14} />, color: '#f59e0b' },
          ].map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as TabType)}
                className={`services-nav-btn ${isActive ? 'active' : ''}`}
              >
                <span className="services-nav-icon" style={{ background: isActive ? item.color : 'rgba(255,255,255,0.06)' }}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
                {isActive && <motion.div layoutId="services-nav-active" className="services-nav-glow" style={{ background: item.color }} />}
              </button>
            );
          })}
        </div>

        {/* System Status Footbar */}
        <div className="services-sidebar-footer">
          <div className="services-status-card">
            <div className="services-status-indicator">
              <span className="status-ping" />
              <span className="status-dot" />
            </div>
            <div>
              <p className="services-status-label">n8n Cluster Active</p>
              <p className="services-status-sub">48 Workflows • 99.9% Uptime</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Glassmorphic Canvas Viewport */}
      <div className="services-viewport">
        <AnimatePresence mode="wait">
          {/* TAB 1: OVERVIEW & LIVE CANVAS */}
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="services-tab-content"
            >
              {/* Header Banner */}
              <div className="services-header-hero">
                <div>
                  <div className="services-pill-badge">
                    <Sparkles size={12} className="badge-sparkle" />
                    <span>Self-Healing n8n Architectures</span>
                  </div>
                  <h1 className="services-hero-title">Automate High-Volume Workflows</h1>
                  <p className="services-hero-sub">
                    We architect enterprise-grade n8n pipelines that connect apps, databases, and AI models to eliminate manual labor and scale your business throughput.
                  </p>
                </div>
              </div>

              {/* Quick Metrics Strip */}
              <div className="services-metrics-strip">
                <div className="services-metric-pill">
                  <Activity size={14} className="metric-icon blue" />
                  <div>
                    <span className="metric-val">1,250,000+</span>
                    <span className="metric-lbl">Events Synced</span>
                  </div>
                </div>
                <div className="services-metric-pill">
                  <Clock size={14} className="metric-icon purple" />
                  <div>
                    <span className="metric-val">18ms</span>
                    <span className="metric-lbl">Avg Latency</span>
                  </div>
                </div>
                <div className="services-metric-pill">
                  <ShieldCheck size={14} className="metric-icon green" />
                  <div>
                    <span className="metric-val">99.98%</span>
                    <span className="metric-lbl">Success Rate</span>
                  </div>
                </div>
                <div className="services-metric-pill">
                  <Cpu size={14} className="metric-icon amber" />
                  <div>
                    <span className="metric-val">AI Agentic</span>
                    <span className="metric-lbl">Autonomous Routing</span>
                  </div>
                </div>
              </div>

              {/* Interactive n8n Editor Canvas Mockup */}
              <div className="services-canvas-card">
                <div className="services-canvas-topbar">
                  <div className="canvas-title-group">
                    <span className="canvas-status-tag">LIVE DEMO</span>
                    <span className="canvas-workflow-title">Lead_Intake_&_AI_Scoring_Pipeline.json</span>
                  </div>
                  <div className="canvas-actions">
                    {simState !== 'idle' && (
                      <button onClick={resetSimulation} className="canvas-btn secondary">
                        <RefreshCw size={12} /> Reset
                      </button>
                    )}
                    <button 
                      onClick={startSimulation} 
                      disabled={simState !== 'idle'} 
                      className={`canvas-btn primary ${simState !== 'idle' ? 'running' : ''}`}
                    >
                      <Play size={12} fill={simState === 'idle' ? 'currentColor' : 'none'} />
                      {simState === 'idle' ? 'Run Live Simulation' : 'Pipeline Executing...'}
                    </button>
                  </div>
                </div>

                {/* Nodes Canvas Grid */}
                <div className="services-n8n-grid">
                  {/* Flow Connection Wires SVG */}
                  <svg className="services-canvas-wires">
                    {/* Connection Wire 1: Webhook to AI Agent */}
                    <path 
                      d="M 120 70 C 180 70, 180 70, 240 70" 
                      className={`n8n-wire ${['trigger', 'ai-process', 'crm-sync', 'notify', 'done'].includes(simState) ? 'active-wire-blue' : ''}`} 
                    />
                    {/* Connection Wire 2: AI Agent to CRM */}
                    <path 
                      d="M 330 70 C 390 70, 390 70, 450 70" 
                      className={`n8n-wire ${['crm-sync', 'notify', 'done'].includes(simState) ? 'active-wire-purple' : ''}`} 
                    />
                    {/* Connection Wire 3: CRM to Slack */}
                    <path 
                      d="M 540 70 C 600 70, 600 70, 660 70" 
                      className={`n8n-wire ${['notify', 'done'].includes(simState) ? 'active-wire-green' : ''}`} 
                    />
                  </svg>

                  {/* Node 1: Webhook Trigger */}
                  <div 
                    onClick={() => setSelectedNodeId('webhook')}
                    className={`n8n-node-card ${selectedNodeId === 'webhook' ? 'selected' : ''} ${simState === 'trigger' ? 'executing-blue' : ''}`}
                    style={{ left: '30px', top: '25px' }}
                  >
                    <div className="n8n-node-header blue">
                      <Zap size={14} />
                      <span>Webhook</span>
                    </div>
                    <div className="n8n-node-body">
                      <span className="node-sub-text">POST Listener</span>
                      <span className="node-badge-ok">200 OK</span>
                    </div>
                  </div>

                  {/* Node 2: OpenAI Agent */}
                  <div 
                    onClick={() => setSelectedNodeId('ai-agent')}
                    className={`n8n-node-card ${selectedNodeId === 'ai-agent' ? 'selected' : ''} ${simState === 'ai-process' ? 'executing-purple' : ''}`}
                    style={{ left: '240px', top: '25px' }}
                  >
                    <div className="n8n-node-header purple">
                      <Cpu size={14} />
                      <span>AI GPT-4o</span>
                    </div>
                    <div className="n8n-node-body">
                      <span className="node-sub-text">Lead Scorer</span>
                      <span className="node-badge-ai">Agentic</span>
                    </div>
                  </div>

                  {/* Node 3: HubSpot / Postgres */}
                  <div 
                    onClick={() => setSelectedNodeId('crm-node')}
                    className={`n8n-node-card ${selectedNodeId === 'crm-node' ? 'selected' : ''} ${simState === 'crm-sync' ? 'executing-amber' : ''}`}
                    style={{ left: '450px', top: '25px' }}
                  >
                    <div className="n8n-node-header amber">
                      <Database size={14} />
                      <span>CRM & DB Sync</span>
                    </div>
                    <div className="n8n-node-body">
                      <span className="node-sub-text">Postgres & HubSpot</span>
                      <span className="node-badge-db">Upsert</span>
                    </div>
                  </div>

                  {/* Node 4: Slack Dispatcher */}
                  <div 
                    onClick={() => setSelectedNodeId('slack-notify')}
                    className={`n8n-node-card ${selectedNodeId === 'slack-notify' ? 'selected' : ''} ${simState === 'notify' ? 'executing-green' : ''}`}
                    style={{ left: '660px', top: '25px' }}
                  >
                    <div className="n8n-node-header green">
                      <MessageSquare size={14} />
                      <span>Slack Dispatch</span>
                    </div>
                    <div className="n8n-node-body">
                      <span className="node-sub-text">#sales-vip-leads</span>
                      <span className="node-badge-ok">Ping</span>
                    </div>
                  </div>
                </div>

                {/* Node Inspector Panel */}
                <div className="services-node-inspector">
                  <div className="inspector-title">
                    <span className="inspector-icon">{nodesInfo[selectedNodeId]?.icon}</span>
                    <div>
                      <h4>{nodesInfo[selectedNodeId]?.name}</h4>
                      <p>{nodesInfo[selectedNodeId]?.type} • Latency: {nodesInfo[selectedNodeId]?.latency}</p>
                    </div>
                  </div>
                  <p className="inspector-desc">{nodesInfo[selectedNodeId]?.detail}</p>
                </div>
              </div>

              {/* Terminal Logs Window */}
              <div className="services-terminal-card">
                <div className="terminal-header">
                  <div className="terminal-dots">
                    <span className="dot red" />
                    <span className="dot yellow" />
                    <span className="dot green" />
                  </div>
                  <span className="terminal-filename">
                    <Terminal size={12} /> n8n_worker_execution.log
                  </span>
                  <span className="terminal-status-pill">
                    {simState === 'idle' ? 'READY' : simState === 'done' ? 'EXIT CODE 0' : 'RUNNING...'}
                  </span>
                </div>

                <div ref={logContainerRef} className="terminal-body">
                  {logs.length === 0 ? (
                    <div className="terminal-placeholder">
                      <span>▶ Terminal ready. Click <strong>"Run Live Simulation"</strong> above to watch real-time workflow execution logs.</span>
                    </div>
                  ) : (
                    logs.map((log, index) => (
                      <div key={index} className="terminal-line">
                        <span className="term-time">[{log.time}]</span>
                        <span className="term-node">[{log.node}]</span>
                        <span className={`term-msg ${log.type}`}>{log.text}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: TECH STACK & CAPABILITIES */}
          {activeTab === 'capabilities' && (
            <motion.div
              key="capabilities"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="services-tab-content"
            >
              <div className="services-header-hero">
                <h1 className="services-hero-title">Technical Architecture & Stack</h1>
                <p className="services-hero-sub">
                  We don't just drag-and-drop nodes — we construct enterprise self-healing clusters with automated failovers, vector RAG databases, and secure API vaults.
                </p>
              </div>

              {/* Capabilities 2x2 Grid */}
              <div className="services-stack-grid">
                <div className="services-stack-card">
                  <div className="stack-card-icon blue">
                    <Zap size={20} />
                  </div>
                  <h3>n8n Core Workflows</h3>
                  <ul className="stack-card-list">
                    <li><CheckCircle2 size={14} className="check-icon" /> Self-healing error handlers & automatic API retry policies</li>
                    <li><CheckCircle2 size={14} className="check-icon" /> Sub-workflow modularization & dynamic JSON schema validation</li>
                    <li><CheckCircle2 size={14} className="check-icon" /> High-volume webhooks processing 1,000,000+ requests/mo</li>
                  </ul>
                </div>

                <div className="services-stack-card">
                  <div className="stack-card-icon purple">
                    <Cpu size={20} />
                  </div>
                  <h3>AI Agents & Vector RAG</h3>
                  <ul className="stack-card-list">
                    <li><CheckCircle2 size={14} className="check-icon" /> Autonomous LLM Routing with OpenAI GPT-4o & Claude 3.5 Sonnet</li>
                    <li><CheckCircle2 size={14} className="check-icon" /> Pinecone & PgVector semantic document search integrations</li>
                    <li><CheckCircle2 size={14} className="check-icon" /> Human-in-the-loop approval gates for critical business actions</li>
                  </ul>
                </div>

                <div className="services-stack-card">
                  <div className="stack-card-icon green">
                    <Database size={20} />
                  </div>
                  <h3>Databases & Cloud Sync</h3>
                  <ul className="stack-card-list">
                    <li><CheckCircle2 size={14} className="check-icon" /> Real-time state syncing across PostgreSQL, MySQL & Supabase</li>
                    <li><CheckCircle2 size={14} className="check-icon" /> Bi-directional CRM syncs (HubSpot, Salesforce, Pipedrive)</li>
                    <li><CheckCircle2 size={14} className="check-icon" /> Redis caching & rate-limiting for third-party API quotas</li>
                  </ul>
                </div>

                <div className="services-stack-card">
                  <div className="stack-card-icon amber">
                    <Lock size={20} />
                  </div>
                  <h3>Security & Infrastructure</h3>
                  <ul className="stack-card-list">
                    <li><CheckCircle2 size={14} className="check-icon" /> Dedicated self-hosted Docker n8n instances inside VPC</li>
                    <li><CheckCircle2 size={14} className="check-icon" /> AES-256 encrypted credential vaults & OAuth2 token refreshers</li>
                    <li><CheckCircle2 size={14} className="check-icon" /> Full audit logging & SOC2 compliant data retention</li>
                  </ul>
                </div>
              </div>

              {/* Infrastructure Banner */}
              <div className="services-infra-card">
                <Server size={24} className="infra-icon" />
                <div>
                  <h4>Self-Hosted & Scalable Infrastructure</h4>
                  <p>All client workflows run on isolated Kubernetes/Docker nodes with zero vendor lock-in and 100% data privacy control.</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: PORTFOLIO & IMPACT ($1.25M+ REVENUE) */}
          {activeTab === 'portfolio' && (
            <motion.div
              key="portfolio"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="services-tab-content"
            >
              {/* BRAND NEW REVENUE HERO BANNER (REPLACING THE OLD UGLY BLUE CIRCLE) */}
              <div className="services-revenue-hero-card">
                <div className="revenue-hero-glow" />
                <div className="revenue-hero-top">
                  <span className="revenue-badge">CUMULATIVE CLIENT IMPACT</span>
                  <span className="revenue-verified">✓ Verified Pipeline Data</span>
                </div>

                <div className="revenue-main-display">
                  <h1 className="revenue-big-stat">$1,250,000+</h1>
                  <div className="revenue-hero-text">
                    <h2>Pipeline Revenue Generated & Synced</h2>
                    <p>Our custom n8n workflow architectures have processed, scored, and automated over <strong>$1.25M+ in pipeline transactions</strong> for scaling startups, agencies, and enterprises.</p>
                  </div>
                </div>

                {/* 4 KPI Cards */}
                <div className="revenue-kpi-grid">
                  <div className="kpi-card">
                    <span className="kpi-val">$1.25M+</span>
                    <span className="kpi-lbl">Revenue Processed</span>
                  </div>
                  <div className="kpi-card">
                    <span className="kpi-val">14,200+ hrs</span>
                    <span className="kpi-lbl">Manual Labor Saved</span>
                  </div>
                  <div className="kpi-card">
                    <span className="kpi-val">99.98%</span>
                    <span className="kpi-lbl">Execution Accuracy</span>
                  </div>
                  <div className="kpi-card">
                    <span className="kpi-val">45+</span>
                    <span className="kpi-lbl">Live Enterprise Pipelines</span>
                  </div>
                </div>
              </div>

              {/* Interactive Revenue Growth Chart & Milestones */}
              <div className="services-chart-card">
                <div className="chart-card-header">
                  <div>
                    <h3>Client Pipeline Revenue Scaling</h3>
                    <p>Growth progression over 12 months across active client automation deployments</p>
                  </div>
                  <span className="chart-legend"><TrendingUp size={14} /> +420% Growth YoY</span>
                </div>

                {/* SVG Area Chart */}
                <div className="services-svg-chart-container">
                  <svg viewBox="0 0 600 140" className="revenue-chart-svg">
                    <defs>
                      <linearGradient id="chart-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="50%" stopColor="#8b5cf6" />
                        <stop offset="100%" stopColor="#10b981" />
                      </linearGradient>
                      <linearGradient id="chart-area" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="rgba(16, 185, 129, 0.25)" />
                        <stop offset="100%" stopColor="rgba(16, 185, 129, 0.0)" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal Gridlines */}
                    <line x1="0" y1="30" x2="600" y2="30" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
                    <line x1="0" y1="70" x2="600" y2="70" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
                    <line x1="0" y1="110" x2="600" y2="110" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />

                    {/* Area fill */}
                    <path 
                      d="M 30 120 L 180 95 L 360 55 L 570 15 L 570 140 L 30 140 Z" 
                      fill="url(#chart-area)" 
                    />

                    {/* Glowing Stroke Line */}
                    <path 
                      d="M 30 120 L 180 95 L 360 55 L 570 15" 
                      fill="none" 
                      stroke="url(#chart-stroke)" 
                      strokeWidth="4" 
                      strokeLinecap="round" 
                    />

                    {/* Interactive Milestone Nodes */}
                    {[
                      { cx: 30, cy: 120, idx: 0 },
                      { cx: 180, cy: 95, idx: 1 },
                      { cx: 360, cy: 55, idx: 2 },
                      { cx: 570, cy: 15, idx: 3 },
                    ].map((pt) => {
                      const isSelected = activeMilestoneIndex === pt.idx;
                      return (
                        <g key={pt.idx} onClick={() => setActiveMilestoneIndex(pt.idx)} style={{ cursor: 'pointer' }}>
                          {isSelected && <circle cx={pt.cx} cy={pt.cy} r={12} fill="rgba(16, 185, 129, 0.3)" />}
                          <circle 
                            cx={pt.cx} 
                            cy={pt.cy} 
                            r={isSelected ? 6 : 4} 
                            fill={isSelected ? '#10b981' : '#3b82f6'} 
                            stroke="#fff" 
                            strokeWidth={2} 
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Milestone Detail Card */}
                <div className="milestone-details-box">
                  <div className="milestone-tabs">
                    {milestones.map((m, i) => (
                      <button 
                        key={i} 
                        onClick={() => setActiveMilestoneIndex(i)}
                        className={`milestone-tab-btn ${activeMilestoneIndex === i ? 'active' : ''}`}
                      >
                        {m.month}
                      </button>
                    ))}
                  </div>

                  <div className="milestone-body">
                    <div className="milestone-header">
                      <h4>{activeMilestone.title}</h4>
                      <span className="milestone-rev-tag">{activeMilestone.revenue} Revenue</span>
                    </div>
                    <p>{activeMilestone.details}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: BUILD ESTIMATOR & GET STARTED */}
          {activeTab === 'booking' && (
            <motion.div
              key="booking"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="services-tab-content"
            >
              <div className="services-header-hero">
                <h1 className="services-hero-title">Custom Workflow Estimator</h1>
                <p className="services-hero-sub">
                  Select the core stack requirements for your business to calculate complexity rating and recommended deployment timeline.
                </p>
              </div>

              {/* Tool Selector Grid */}
              <div className="services-estimator-card">
                <h3>Select Stack Integrations:</h3>
                <div className="estimator-tools-grid">
                  {tools.map(tool => {
                    const isSelected = selectedTools.includes(tool.id);
                    return (
                      <div 
                        key={tool.id} 
                        onClick={() => toggleTool(tool.id)}
                        className={`estimator-tool-btn ${isSelected ? 'selected' : ''}`}
                      >
                        <span className="tool-icon">{tool.icon}</span>
                        <span className="tool-name">{tool.name}</span>
                        <div className={`tool-check ${isSelected ? 'checked' : ''}`}>
                          {isSelected && <Check size={10} strokeWidth={3} />}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Rating Banner */}
                <div className="estimator-result-banner">
                  <div className="result-header">
                    <span className="result-lbl">ARCHITECTURE CLASSIFICATION:</span>
                    <span className="result-badge" style={{ color: complexityRating.color, borderColor: complexityRating.color, background: `${complexityRating.color}15` }}>
                      {complexityRating.label}
                    </span>
                  </div>
                  <p className="result-desc">{complexityRating.desc}</p>
                </div>
              </div>

              {/* CTAs */}
              <div className="services-cta-row">
                <button 
                  onClick={() => openWindow('mail')}
                  className="cta-btn primary"
                >
                  <FileText size={16} />
                  Initiate Project Inquiry via Email
                </button>

                <a 
                  href="https://www.linkedin.com/in/aulia-malik-cahyadi-503b22392"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-btn secondary"
                >
                  <ArrowUpRight size={16} />
                  Connect on LinkedIn
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
