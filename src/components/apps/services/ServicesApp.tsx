'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, Cpu, Layers, BarChart3, Calendar, ArrowRight, Play, Terminal, 
  CheckCircle2, ArrowUpRight, Database, MessageSquare, ShieldCheck, HelpCircle, Sparkles
} from 'lucide-react';
import './ServicesApp.css';

type TabType = 'overview' | 'capabilities' | 'portfolio' | 'booking';

interface LogMessage {
  time: string;
  text: string;
  type: 'info' | 'success' | 'warning' | 'ai';
}

export default function ServicesApp() {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [simState, setSimState] = useState<'idle' | 'trigger' | 'ai-process' | 'crm-sync' | 'notify' | 'done'>('idle');
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [selectedTools, setSelectedTools] = useState<string[]>(['n8n', 'openai']);
  const [hoveredMilestone, setHoveredMilestone] = useState<number | null>(null);
  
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
    addLog('🚀 Trigger node activated: Webhook listener received new Lead payload.', 'info', 0)
      .then(() => addLog('🔍 Parsing payload: name="Alex Rivera", budget="$50k+", source="LinkedIn"', 'info', 800))
      .then(() => {
        setSimState('ai-process');
        return addLog('🧠 Routing to AI node: Processing lead query with OpenAI GPT-4o Agent.', 'ai', 1000);
      })
      .then(() => addLog('🤖 AI analysis complete: Intent identified as "Enterprise Automation Integration". Sentiment high.', 'success', 1200))
      .then(() => addLog('💡 Suggested solution compiled: Custom self-healing n8n nodes for inventory sync.', 'ai', 800))
      .then(() => {
        setSimState('crm-sync');
        return addLog('⚙️ Executing CRM update node: Patching Salesforce & HubSpot records.', 'info', 1000);
      })
      .then(() => addLog('📁 Hubspot database updated: ID=849302, contact status mapped to "VIP Priority Lead".', 'success', 800))
      .then(() => {
        setSimState('notify');
        return addLog('💬 Dispatching notifications: Sending Slack alert and draft Gmail response.', 'info', 1000);
      })
      .then(() => addLog('📨 Draft auto-reply email prepared in inbox: Gmail node executed.', 'success', 600))
      .then(() => addLog('🔔 Slack notification broadcast to #sales-leads (Priority Ping).', 'success', 400))
      .then(() => {
        setSimState('done');
        return addLog('🏁 Pipeline run finished with Exit Code 0. Total execution time: 5.6s. Savings: 20 mins manual ops.', 'success', 1000);
      });
  };

  const resetSimulation = () => {
    setSimState('idle');
    setLogs([]);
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
    if (score <= 4) return { label: 'Optimized Workflow', color: '#10b981', desc: 'Standard automation pipeline, highly stable, rapid deployment.' };
    if (score <= 8) return { label: 'Advanced Integration', color: '#0ea5e9', desc: 'Complex logic branching, database state mapping & AI integrations.' };
    return { label: 'Enterprise Ecosystem', color: '#a855f7', desc: 'Agentic workflows, self-healing retries, multiple state-syncs.' };
  };

  const complexityRating = calculateTotalComplexity();

  // Milestone points data
  const milestones = [
    { month: 'Start', revenue: 50, details: 'Initial bootstrap. Hand-crafting workflows for local agencies.' },
    { month: 'M3', revenue: 150, details: 'Implemented multi-tenant n8n clusters. Automated outreach for SaaS startups.' },
    { month: 'M6', revenue: 380, details: 'Integrated AI agents into pipelines, achieving 90% manual workload reduction.' },
    { month: 'M9', revenue: 720, details: 'Scaled production servers to process 250k+ daily events across CRM and finance integrations.' },
    { month: 'M12', revenue: 1248, details: 'Surpassed the $1.2M Milestone in automated revenue generated for active client portfolios.' },
  ];

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', backgroundColor: '#090d16', color: '#f8fafc', overflow: 'hidden', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      
      {/* Sleek Sidebar */}
      <div style={{ width: '220px', borderRight: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(20px)', flexShrink: 0 }}>
        
        {/* Brand */}
        <div style={{ padding: '24px 20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #0ea5e9, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 15px rgba(14, 165, 233, 0.4)' }}>
            <Zap size={18} color="#fff" />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 700, letterSpacing: '-0.3px', background: 'linear-gradient(to right, #38bdf8, #c084fc)', WebkitBackgroundClip: 'text', color: 'transparent' }}>Ryuk Labs</h2>
            <p style={{ margin: 0, color: 'rgba(255,255,255,0.4)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Automation Hub</p>
          </div>
        </div>

        {/* Nav list */}
        <div style={{ flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {[
            { id: 'overview', label: 'Ecosystem Simulation', icon: <Cpu size={16} /> },
            { id: 'capabilities', label: 'n8n & AI Capabilities', icon: <Layers size={16} /> },
            { id: 'portfolio', label: 'The $1.2M Metric', icon: <BarChart3 size={16} /> },
            { id: 'booking', label: 'Launch Pipeline', icon: <Calendar size={16} /> },
          ].map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  padding: '12px 16px',
                  background: isActive ? 'rgba(14, 165, 233, 0.12)' : 'transparent',
                  color: isActive ? '#38bdf8' : '#94a3b8',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: '13px',
                  fontWeight: isActive ? 600 : 500,
                  transition: 'all 0.2s ease',
                  outline: 'none',
                  borderLeft: isActive ? '3px solid #0ea5e9' : '3px solid transparent',
                  paddingLeft: isActive ? '13px' : '16px'
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.color = '#fff';
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.03)';
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.color = '#94a3b8';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Footer info in sidebar */}
        <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.15)', borderRadius: '10px' }}>
            <div className="radar-glow" style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} />
            <span style={{ fontSize: '11px', color: '#a7f3d0', fontWeight: 500 }}>System Active</span>
          </div>
        </div>
      </div>

      {/* Main Dynamic Viewport */}
      <div className="cyber-grid" style={{ flex: 1, padding: '32px', overflowY: 'auto', display: 'flex', flexDirection: 'column', position: 'relative' }}>
        
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '20px' }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span style={{ padding: '4px 8px', backgroundColor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', borderRadius: '6px', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Live Sandbox</span>
                  <Sparkles size={14} color="#f59e0b" />
                </div>
                <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 800, letterSpacing: '-0.5px' }}>Ecosystem Orchestrator</h1>
                <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '14px' }}>Click Simulate below to watch n8n and AI cooperate in real time.</p>
              </div>

              {/* Node Sandbox Canvas */}
              <div style={{ height: '260px', borderRadius: '16px', background: 'rgba(10, 15, 30, 0.7)', border: '1px solid rgba(255,255,255,0.06)', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '0 20px' }}>
                
                {/* Background glow highlights */}
                <div style={{ position: 'absolute', width: '200px', height: '200px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(14,165,233,0.08) 0%, transparent 70%)', filter: 'blur(30px)', top: '-50px', left: '10%' }} />
                <div style={{ position: 'absolute', width: '200px', height: '200px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.08) 0%, transparent 70%)', filter: 'blur(30px)', bottom: '-50px', right: '10%' }} />

                {/* SVG Connecting Flow Lines */}
                <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1 }}>
                  {/* Line 1 (Trigger to AI Parser) */}
                  <path 
                    d="M 170 130 Q 250 130 330 130" 
                    fill="none" 
                    stroke={simState !== 'idle' ? '#0ea5e9' : 'rgba(255,255,255,0.1)'} 
                    strokeWidth="2" 
                    className={simState !== 'idle' ? 'flow-line' : ''}
                    style={{ transition: 'stroke 0.4s' }}
                  />
                  {/* Line 2 (AI Parser to CRM) */}
                  <path 
                    d="M 430 130 Q 510 130 590 130" 
                    fill="none" 
                    stroke={['crm-sync', 'notify', 'done'].includes(simState) ? '#a855f7' : 'rgba(255,255,255,0.1)'} 
                    strokeWidth="2" 
                    className={['crm-sync', 'notify', 'done'].includes(simState) ? 'flow-line' : ''}
                    style={{ transition: 'stroke 0.4s' }}
                  />
                  {/* Line 3 (CRM to Slack) */}
                  <path 
                    d="M 690 130 Q 770 130 850 130" 
                    fill="none" 
                    stroke={['notify', 'done'].includes(simState) ? '#10b981' : 'rgba(255,255,255,0.1)'} 
                    strokeWidth="2" 
                    className={['notify', 'done'].includes(simState) ? 'flow-line' : ''}
                    style={{ transition: 'stroke 0.4s' }}
                  />
                </svg>

                {/* Node 1: Webhook Trigger */}
                <div className={simState === 'trigger' ? 'glow-node-blue' : ''} style={{ zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', transition: 'all 0.3s' }}>
                  <div style={{
                    width: '60px', height: '60px', borderRadius: '50%',
                    background: simState === 'trigger' ? 'radial-gradient(circle, rgba(14,165,233,0.3) 0%, rgba(14,165,233,0.7) 100%)' : 'rgba(30, 41, 59, 0.6)',
                    border: simState === 'trigger' ? '2px solid #38bdf8' : '1px solid rgba(255,255,255,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: simState === 'trigger' ? '#fff' : '#94a3b8',
                    transition: 'all 0.3s'
                  }}>
                    <Zap size={22} className={simState === 'trigger' ? 'bouncing' : ''} />
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 600, color: simState === 'trigger' ? '#38bdf8' : '#64748b' }}>Webhook Trigger</span>
                </div>

                {/* Node 2: OpenAI Agent */}
                <div className={simState === 'ai-process' ? 'glow-node-purple' : ''} style={{ zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', transition: 'all 0.3s' }}>
                  <div style={{
                    width: '60px', height: '60px', borderRadius: '50%',
                    background: simState === 'ai-process' ? 'radial-gradient(circle, rgba(168,85,247,0.3) 0%, rgba(168,85,247,0.7) 100%)' : 'rgba(30, 41, 59, 0.6)',
                    border: simState === 'ai-process' ? '2px solid #c084fc' : '1px solid rgba(255,255,255,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: simState === 'ai-process' ? '#fff' : '#94a3b8',
                    transition: 'all 0.3s'
                  }}>
                    <Cpu size={22} />
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 600, color: simState === 'ai-process' ? '#c084fc' : '#64748b' }}>AI Router Node</span>
                </div>

                {/* Node 3: HubSpot/Db Sync */}
                <div className={simState === 'crm-sync' ? 'glow-node-purple' : ''} style={{ zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', transition: 'all 0.3s' }}>
                  <div style={{
                    width: '60px', height: '60px', borderRadius: '50%',
                    background: simState === 'crm-sync' ? 'radial-gradient(circle, rgba(168,85,247,0.3) 0%, rgba(168,85,247,0.7) 100%)' : 'rgba(30, 41, 59, 0.6)',
                    border: simState === 'crm-sync' ? '2px solid #c084fc' : '1px solid rgba(255,255,255,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: simState === 'crm-sync' ? '#fff' : '#94a3b8',
                    transition: 'all 0.3s'
                  }}>
                    <Database size={22} />
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 600, color: simState === 'crm-sync' ? '#c084fc' : '#64748b' }}>Data Sync (CRM)</span>
                </div>

                {/* Node 4: Slack & Mail Outbox */}
                <div className={simState === 'notify' ? 'glow-node-green' : ''} style={{ zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', transition: 'all 0.3s' }}>
                  <div style={{
                    width: '60px', height: '60px', borderRadius: '50%',
                    background: simState === 'notify' ? 'radial-gradient(circle, rgba(16,185,129,0.3) 0%, rgba(16,185,129,0.7) 100%)' : 'rgba(30, 41, 59, 0.6)',
                    border: simState === 'notify' ? '2px solid #34d399' : '1px solid rgba(255,255,255,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: simState === 'notify' ? '#fff' : '#94a3b8',
                    transition: 'all 0.3s'
                  }}>
                    <MessageSquare size={22} />
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 600, color: simState === 'notify' ? '#34d399' : '#64748b' }}>Notification Hub</span>
                </div>

              </div>

              {/* Terminal Logs & Controller */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#070a13', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', overflow: 'hidden' }}>
                
                {/* Panel Header */}
                <div style={{ padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Terminal size={14} color="#94a3b8" />
                    <span style={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8', fontFamily: 'monospace' }}>sandbox_console.log</span>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {simState !== 'idle' && (
                      <button 
                        onClick={resetSimulation}
                        style={{ border: 'none', background: 'rgba(255,255,255,0.05)', color: '#cbd5e1', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', fontWeight: 600 }}
                      >
                        Reset Pipeline
                      </button>
                    )}
                    <button 
                      onClick={startSimulation}
                      disabled={simState !== 'idle'}
                      style={{
                        border: 'none',
                        background: simState !== 'idle' ? 'rgba(255,255,255,0.03)' : 'linear-gradient(to right, #0ea5e9, #8b5cf6)',
                        color: simState !== 'idle' ? '#64748b' : '#fff',
                        padding: '6px 14px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        cursor: simState !== 'idle' ? 'default' : 'pointer',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: simState !== 'idle' ? 'none' : '0 4px 10px rgba(14, 165, 233, 0.3)'
                      }}
                    >
                      <Play size={12} fill="currentColor" />
                      {simState === 'idle' ? 'Run Simulation' : 'Pipeline Running...'}
                    </button>
                  </div>
                </div>

                {/* Log Terminal Window */}
                <div 
                  ref={logContainerRef} 
                  className="custom-scroll" 
                  style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', minHeight: '140px', fontFamily: 'monospace', fontSize: '12px' }}
                >
                  {logs.length === 0 ? (
                    <div style={{ color: '#475569', textAlign: 'center', margin: 'auto' }}>
                      Console ready. Click "Run Simulation" to start lead-routing workflow logs.
                    </div>
                  ) : (
                    logs.map((log, index) => {
                      let color = '#cbd5e1';
                      if (log.type === 'success') color = '#34d399';
                      if (log.type === 'ai') color = '#c084fc';
                      return (
                        <div key={index} style={{ display: 'flex', gap: '12px', lineHeight: 1.5 }}>
                          <span style={{ color: '#475569', flexShrink: 0 }}>[{log.time}]</span>
                          <span style={{ color }}>{log.text}</span>
                        </div>
                      );
                    })
                  )}
                </div>

              </div>
            </motion.div>
          )}

          {activeTab === 'capabilities' && (
            <motion.div
              key="capabilities"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}
            >
              <div>
                <span style={{ padding: '4px 8px', backgroundColor: 'rgba(168, 85, 247, 0.1)', color: '#c084fc', borderRadius: '6px', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Production Engines</span>
                <h1 style={{ margin: '8px 0 0 0', fontSize: '28px', fontWeight: 800, letterSpacing: '-0.5px' }}>Technical Capabilities</h1>
                <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '14px' }}>Custom integrations and intelligent automation schemas deployed securely.</p>
              </div>

              {/* Two Column Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                
                {/* Cap 1: n8n Core */}
                <div className="glass-card" style={{ padding: '24px', borderRadius: '16px' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(14, 165, 233, 0.1)', border: '1px solid rgba(14, 165, 233, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                    <Zap size={20} color="#38bdf8" />
                  </div>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 700 }}>Bespoke n8n Integrations</h3>
                  <p style={{ color: '#94a3b8', fontSize: '13px', lineHeight: 1.6, marginBottom: '20px' }}>
                    High-throughput, event-driven webhooks and API routers. We specialize in mapping intricate business pipelines without vendor lock-in.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {[
                      'Complex nested logic & dynamic data merging',
                      'Self-healing automation with auto-retry on API failure',
                      'Secure webhook validation and secure credential stores',
                      'High scalability handling 1,000,000+ operations/mo',
                    ].map((feat, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12px', color: '#cbd5e1' }}>
                        <CheckCircle2 size={14} color="#0ea5e9" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cap 2: AI & Agents */}
                <div className="glass-card" style={{ padding: '24px', borderRadius: '16px' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                    <Cpu size={20} color="#c084fc" />
                  </div>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 700 }}>Agentic AI Execution</h3>
                  <p style={{ color: '#94a3b8', fontSize: '13px', lineHeight: 1.6, marginBottom: '20px' }}>
                    Seamless ingestion of unstructured data. We inject Large Language Models directly into your nodes to automate decision-making routes.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {[
                      'Contextual lead enrichment using AI agents',
                      'Vector database syncing (Pinecone/PGVector)',
                      'Intelligent semantic routing & sentiment scoring',
                      'Human-in-the-loop validation gates for review',
                    ].map((feat, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12px', color: '#cbd5e1' }}>
                        <CheckCircle2 size={14} color="#a855f7" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Secure Infrastructure banner */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 20px', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '12px' }}>
                <ShieldCheck size={20} color="#10b981" style={{ flexShrink: 0 }} />
                <div>
                  <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 600 }}>Enterprise-Grade Security</h4>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Workflows are hosted inside custom VPC clusters, using AES-256 encryption for api keys and access tokens.</p>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'portfolio' && (
            <motion.div
              key="portfolio"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}
            >
              <div>
                <span style={{ padding: '4px 8px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#34d399', borderRadius: '6px', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Financial Metric</span>
                <h1 style={{ margin: '8px 0 0 0', fontSize: '28px', fontWeight: 800, letterSpacing: '-0.5px' }}>The $1.2M+ Revenue Pipeline</h1>
                <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '14px' }}>Proven architectural scale showing growth generated through automation systems.</p>
              </div>

              {/* Metric Callout Card */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px', padding: '24px', background: 'linear-gradient(135deg, rgba(16,185,129,0.08) 0%, rgba(14,165,233,0.04) 100%)', borderRadius: '16px', border: '1px solid rgba(16,185,129,0.2)' }}>
                <div style={{
                  width: '90px', height: '90px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, #10b981, #0ea5e9)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '22px', fontWeight: 'bold', boxShadow: '0 10px 25px rgba(16, 185, 129, 0.25)', flexShrink: 0
                }}>$1.2M+</div>
                <div>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '18px' }}>Case Study: System Growth</h3>
                  <p style={{ margin: 0, color: '#94a3b8', fontSize: '13px', lineHeight: 1.6 }}>
                    By implementing automated customer pipelines, webhook state syncing, and AI parsing, we successfully scaled customer throughput without adding operational personnel overhead.
                  </p>
                </div>
              </div>

              {/* Dynamic Interactive SVG Chart */}
              <div style={{ background: 'rgba(10, 15, 30, 0.6)', border: '1px solid rgba(255,255,255,0.06)', padding: '20px', borderRadius: '16px', position: 'relative' }}>
                <h4 style={{ margin: '0 0 16px 0', fontSize: '13px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Cumulative Revenue Growth (USD in thousands)</h4>
                
                {/* SVG Chart */}
                <div style={{ position: 'relative', height: '160px', width: '100%' }}>
                  <svg viewBox="0 0 500 120" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                    {/* Grid lines */}
                    <line x1="0" y1="20" x2="500" y2="20" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                    <line x1="0" y1="60" x2="500" y2="60" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                    <line x1="0" y1="100" x2="500" y2="100" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                    
                    {/* Line Chart path */}
                    <path 
                      d="M 20 110 L 120 95 L 240 70 L 360 45 L 480 15" 
                      fill="none" 
                      stroke="url(#chart-gradient)" 
                      strokeWidth="3.5" 
                      strokeLinecap="round"
                    />

                    {/* Gradient under line */}
                    <path 
                      d="M 20 110 L 120 95 L 240 70 L 360 45 L 480 15 L 480 120 L 20 120 Z" 
                      fill="url(#chart-area-gradient)"
                    />

                    {/* Gradient Definitions */}
                    <defs>
                      <linearGradient id="chart-gradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#0ea5e9" />
                      </linearGradient>
                      <linearGradient id="chart-area-gradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgba(16, 185, 129, 0.15)" />
                        <stop offset="100%" stopColor="rgba(16, 185, 129, 0.0)" />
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
                      <g 
                        key={idx} 
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={() => setHoveredMilestone(idx)}
                        onMouseLeave={() => setHoveredMilestone(null)}
                      >
                        <circle 
                          cx={pt.cx} 
                          cy={pt.cy} 
                          r={hoveredMilestone === idx ? 8 : 5} 
                          fill={hoveredMilestone === idx ? '#38bdf8' : '#10b981'} 
                          stroke="#090d16" 
                          strokeWidth="2" 
                          style={{ transition: 'all 0.2s ease' }} 
                        />
                      </g>
                    ))}
                  </svg>
                </div>

                {/* X Axis Labels */}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px 0 10px', fontSize: '11px', color: '#475569', fontWeight: 600 }}>
                  <span>Start (0)</span>
                  <span>Month 3</span>
                  <span>Month 6</span>
                  <span>Month 9</span>
                  <span>Month 12</span>
                </div>

                {/* Interactive Tooltip box */}
                <div style={{ minHeight: '60px', marginTop: '16px', padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  {hoveredMilestone === null ? (
                    <div style={{ color: '#475569', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <HelpCircle size={14} /> Hover over points on the revenue chart above to see milestone achievements.
                    </div>
                  ) : (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: '#0ea5e9' }}>{milestones[hoveredMilestone].month} Milestone</span>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: '#10b981' }}>${milestones[hoveredMilestone].revenue}k generated</span>
                      </div>
                      <p style={{ margin: 0, fontSize: '12px', color: '#cbd5e1', lineHeight: 1.4 }}>{milestones[hoveredMilestone].details}</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'booking' && (
            <motion.div
              key="booking"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}
            >
              <div>
                <span style={{ padding: '4px 8px', backgroundColor: 'rgba(14, 165, 233, 0.1)', color: '#38bdf8', borderRadius: '6px', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Custom Config</span>
                <h1 style={{ margin: '8px 0 0 0', fontSize: '28px', fontWeight: 800, letterSpacing: '-0.5px' }}>Launch Your Integration</h1>
                <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '14px' }}>Configure your custom automated pipeline modules to estimate complexity.</p>
              </div>

              {/* Interactive Tool Selector */}
              <div className="glass-card" style={{ padding: '24px', borderRadius: '16px' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 700 }}>Choose Pipeline Services:</h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px', marginBottom: '24px' }}>
                  {tools.map(tool => {
                    const isSelected = selectedTools.includes(tool.id);
                    return (
                      <div 
                        key={tool.id} 
                        onClick={() => toggleTool(tool.id)}
                        style={{
                          padding: '12px 16px',
                          borderRadius: '10px',
                          border: isSelected ? '1px solid #0ea5e9' : '1px solid rgba(255,255,255,0.06)',
                          background: isSelected ? 'rgba(14, 165, 233, 0.08)' : 'rgba(255,255,255,0.01)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <span style={{ fontSize: '12px', fontWeight: 500, color: isSelected ? '#fff' : '#94a3b8' }}>{tool.name}</span>
                        <div style={{ 
                          width: '14px', height: '14px', borderRadius: '4px', 
                          border: '1px solid', borderColor: isSelected ? '#0ea5e9' : 'rgba(255,255,255,0.2)',
                          background: isSelected ? '#0ea5e9' : 'transparent',
                          display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                          {isSelected && <span style={{ color: '#fff', fontSize: '10px', fontWeight: 'bold' }}>✓</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Estimate Result Panel */}
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>COMPLEXITY CATEGORY:</span>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: complexityRating.color, padding: '4px 10px', background: `${complexityRating.color}15`, borderRadius: '6px', border: `1px solid ${complexityRating.color}30` }}>
                      {complexityRating.label}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1', lineHeight: 1.5 }}>{complexityRating.desc}</p>
                </div>
              </div>

              {/* Call to Actions */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <a 
                  href="mailto:auliamalikc@gmail.com?subject=Automation Inquiry from Ryuk OS"
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                    padding: '16px', background: 'linear-gradient(to right, #0ea5e9, #0284c7)', color: '#fff',
                    textDecoration: 'none', borderRadius: '12px', fontWeight: 600, fontSize: '14px',
                    transition: 'all 0.2s', boxShadow: '0 4px 15px rgba(14, 165, 233, 0.25)'
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  Initiate Project via Email
                  <ArrowUpRight size={16} />
                </a>

                <a 
                  href="https://www.linkedin.com/in/aulia-malik-cahyadi-503b22392"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                    padding: '16px', background: 'rgba(255,255,255,0.05)', color: '#fff',
                    border: '1px solid rgba(255,255,255,0.1)', textDecoration: 'none', borderRadius: '12px',
                    fontWeight: 600, fontSize: '14px', transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  Connect on LinkedIn
                  <ArrowRight size={16} />
                </a>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
