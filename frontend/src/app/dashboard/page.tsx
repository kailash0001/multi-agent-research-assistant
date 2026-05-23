"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, Search, Compass, ChevronRight, 
  Send, HelpCircle, AlertCircle, Info, RefreshCw, 
  Network, Loader2, ArrowLeft, Bot, MessageSquare
} from 'lucide-react';

import Sidebar from '@/components/Sidebar';
import WorkflowVisualizer from '@/components/WorkflowVisualizer';
import TerminalLogs from '@/components/TerminalLogs';
import ReportPreview from '@/components/ReportPreview';

import { ResearchSession, AgentLog, Citation, Report } from '@/lib/types';
import { authApi, researchApi, WS_BASE_URL } from '@/lib/api';

export default function DashboardPage() {
  const router = useRouter();
  
  // Auth state
  const [userEmail, setUserEmail] = useState('');
  const [authChecking, setAuthChecking] = useState(true);

  // Sessions and UI State
  const [sessions, setSessions] = useState<ResearchSession[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [activeSession, setActiveSession] = useState<ResearchSession | null>(null);
  
  // Query starting state
  const [query, setQuery] = useState('');
  const [depth, setDepth] = useState<'fast' | 'deep'>('fast');
  const [submitting, setSubmitting] = useState(false);
  const [startError, setStartError] = useState('');

  // Live session components state
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [citations, setCitations] = useState<Citation[]>([]);
  const [report, setReport] = useState<Report | null>(null);
  
  // Follow-up Chat State
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{role: 'user' | 'assistant', text: string}>>([]);
  const [chatLoading, setChatLoading] = useState(false);

  // WebSocket Ref
  const wsRef = useRef<WebSocket | null>(null);

  // Verify authentication on load
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    authApi.getMe()
      .then((user) => {
        setUserEmail(user.email);
        setAuthChecking(false);
        // Load sessions list
        return loadSessionsList();
      })
      .catch(() => {
        authApi.logout();
        router.push("/login");
      });
  }, [router]);

  // Clean up WebSockets on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const loadSessionsList = async () => {
    try {
      const data = await researchApi.getSessions();
      setSessions(data);
    } catch (err: any) {
      console.error("Failed loading sessions:", err.message);
    }
  };

  // Watch selectedSessionId to load data & connect WebSocket
  useEffect(() => {
    // Close existing socket
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    // Reset details state
    setLogs([]);
    setCitations([]);
    setReport(null);
    setChatMessages([]);
    setChatInput('');

    if (!selectedSessionId) {
      setActiveSession(null);
      return;
    }

    // Fetch details
    researchApi.getStatus(selectedSessionId)
      .then(async (session) => {
        setActiveSession(session);
        setCitations(session.citations || []);
        
        // Fetch logs
        const historyLogs = await researchApi.getLogs(selectedSessionId);
        setLogs(historyLogs);

        // Fetch report if completed
        if (session.status === 'completed') {
          const reportData = await researchApi.getReport(selectedSessionId);
          setReport(reportData);
        } else if (session.status !== 'failed') {
          // If running, connect socket for live logs
          connectWebSocket(selectedSessionId);
        }
      })
      .catch((err) => {
        console.error("Failed loading session details:", err);
      });
  }, [selectedSessionId]);

  const connectWebSocket = (sessionId: string) => {
    const socket = new WebSocket(`${WS_BASE_URL}/ws/research/${sessionId}`);
    wsRef.current = socket;

    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'log') {
          setLogs(prev => [...prev, payload.data]);
        } else if (payload.type === 'status') {
          const newStatus = payload.data.status;
          
          // Update local session
          setActiveSession(prev => prev ? { ...prev, status: newStatus } : null);
          setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, status: newStatus } : s));

          if (newStatus === 'completed') {
            // Wait 1s then pull final reports and citations
            setTimeout(async () => {
              try {
                const updatedSession = await researchApi.getStatus(sessionId);
                setCitations(updatedSession.citations || []);
                const reportData = await researchApi.getReport(sessionId);
                setReport(reportData);
                // Refresh sidebar list
                loadSessionsList();
              } catch (e) {
                console.error("Error loading completed report:", e);
              }
            }, 1000);
            
            socket.close();
          } else if (newStatus === 'failed') {
            socket.close();
            loadSessionsList();
          }
        }
      } catch (e) {
        console.error("WebSocket message parsing error:", e);
      }
    };

    socket.onclose = () => {
      console.log("WebSocket connection closed for session:", sessionId);
    };

    socket.onerror = (err) => {
      console.error("WebSocket error:", err);
    };
  };

  const handleStartResearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setStartError('');
    setSubmitting(true);

    try {
      const session = await researchApi.start(query, depth);
      setQuery('');
      // Refresh list
      await loadSessionsList();
      // Select the session to watch in real time
      setSelectedSessionId(session.id);
    } catch (err: any) {
      setStartError(err.message || "Failed to launch research session.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectSuggestion = (text: string) => {
    setQuery(text);
  };

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading || !activeSession) return;

    const userMsg = chatInput;
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setChatLoading(true);

    // Simulate multi-agent follow-up response latency
    await new Date(); // micro latency
    setTimeout(() => {
      let reply = "";
      const lower = userMsg.toLowerCase();
      if (lower.includes("competitor") || lower.includes("company") || lower.includes("player")) {
        reply = "Looking into market participants... The primary stakeholders include established enterprise firms scaling their initial investments and early-stage VC-funded startups aiming to disrupt standard metrics. I have logged these citations in your bibliography tab.";
      } else if (lower.includes("regulation") || lower.includes("policy") || lower.includes("tax")) {
        reply = "Evaluating regulatory framework... Local policies favor compliance, tax incentives for capital infrastructure, and standard import duties. Refer to Section 3 of the Executive Report for details.";
      } else {
        reply = `I have reviewed your follow-up query: "${userMsg}". Drawing from the compiled citations, this matches the macro trend of digital expansion. Let me know if you would like me to compile another comprehensive report.`;
      }
      setChatMessages(prev => [...prev, { role: 'assistant', text: reply }]);
      setChatLoading(true);
      setChatLoading(false);
    }, 1500);
  };

  const quickPrompts = [
    { text: "Research electric vehicle market in India", label: "Automotive" },
    { text: "Analyze AI startup trends in healthcare", label: "Healthcare AI" },
    { text: "Study renewable energy investments in Asia", label: "CleanTech" }
  ];

  if (authChecking) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
        <span className="text-slate-400 text-xs font-medium">Validating Security Session...</span>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      {/* Sidebar Navigation */}
      <Sidebar 
        sessions={sessions} 
        selectedId={selectedSessionId} 
        onSelectSession={setSelectedSessionId} 
        userEmail={userEmail}
      />

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.02),rgba(255,255,255,0))]">
        <AnimatePresence mode="wait">
          {!selectedSessionId ? (
            /* --- RENDER NEW QUERY CREATOR PANEL --- */
            <motion.div
              key="creator"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex-1 flex flex-col justify-center max-w-4xl mx-auto px-6 w-full py-12"
            >
              <div className="space-y-8">
                {/* Brand Hero */}
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-950/40 border border-primary-500/20 text-primary-400 text-xs font-semibold">
                    <Network className="w-3.5 h-3.5" />
                    <span>Autonomous Multi-Agent AI Swarm</span>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
                    Perform deep, validated research <br />
                    <span className="bg-gradient-to-r from-primary-400 via-primary-500 to-accent-violet bg-clip-text text-transparent">
                      automatically on any topic.
                    </span>
                  </h2>
                  <p className="text-slate-400 text-sm max-w-xl font-normal leading-relaxed">
                    Deploy collaborative AI agents to search the web, scrap insights, cross-verify metrics, generate interactive charts, and draft professional PDF reports.
                  </p>
                </div>

                {/* Query Input Box */}
                <form onSubmit={handleStartResearch} className="space-y-4">
                  <div className="relative glass rounded-xl border border-white/10 shadow-2xl p-2 flex items-center gap-2">
                    <span className="pl-3 text-slate-500">
                      <Search className="w-5 h-5" />
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Analyze AI startup trends in healthcare..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      className="flex-1 bg-transparent border-none py-3.5 px-2 text-sm text-slate-100 placeholder-slate-550 outline-none"
                    />
                    
                    {/* Depth Selector */}
                    <div className="flex bg-slate-950 border border-white/5 rounded-lg p-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setDepth('fast')}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${depth === 'fast' ? 'bg-slate-900 text-white border border-white/5' : 'text-slate-500 hover:text-slate-300'}`}
                      >
                        Fast Search
                      </button>
                      <button
                        type="button"
                        onClick={() => setDepth('deep')}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${depth === 'deep' ? 'bg-slate-900 text-white border border-white/5' : 'text-slate-500 hover:text-slate-300'}`}
                      >
                        Deep Dive
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || !query.trim()}
                      className="bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white px-4 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-lg shadow-primary-950/20 active:scale-[0.98] transition-all"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <span>Launch</span>
                          <ChevronRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>

                  {startError && (
                    <div className="bg-accent-rose/10 border border-accent-rose/20 text-accent-rose text-xs rounded-lg p-3.5 flex items-start gap-2.5 max-w-xl">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{startError}</span>
                    </div>
                  )}
                </form>

                {/* Suggestions Grid */}
                <div className="space-y-3">
                  <h3 className="text-[10px] font-bold text-slate-550 uppercase tracking-widest flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" />
                    Suggested Inquiries
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {quickPrompts.map((p, idx) => (
                      <button
                        key={idx}
                        onClick={() => selectSuggestion(p.text)}
                        className="text-left p-4 rounded-xl border border-white/5 bg-slate-900/30 hover:bg-slate-900/60 hover:border-primary-800/30 transition-all flex flex-col justify-between group active:scale-[0.99]"
                      >
                        <span className="text-[9px] font-semibold text-primary-400 uppercase tracking-wide px-1.5 py-0.5 rounded bg-primary-950/40 self-start mb-2">
                          {p.label}
                        </span>
                        <p className="text-xs font-medium text-slate-300 leading-relaxed group-hover:text-slate-100">
                          {p.text}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            /* --- RENDER SESSION WORKSPACE --- */
            <motion.div
              key="workspace"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex-1 flex flex-col h-full overflow-hidden p-6 gap-6"
            >
              {/* Workspace Navigation Bar */}
              <div className="flex items-center gap-3 shrink-0">
                <button
                  onClick={() => setSelectedSessionId(null)}
                  className="p-1.5 rounded-lg border border-white/5 hover:bg-slate-900 text-slate-400 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4 text-primary-400" />
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Research Session Workspace</h3>
                  </div>
                  <p className="text-sm font-semibold text-slate-100 truncate mt-0.5">
                    {activeSession?.query}
                  </p>
                </div>
              </div>

              {/* Workspace Content grid */}
              <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
                {/* Column Left: Visualizer & Logs Terminal (4 cols) */}
                <div className="lg:col-span-4 flex flex-col gap-6 overflow-hidden h-full">
                  <div className="flex-1 min-h-[300px]">
                    <WorkflowVisualizer currentStatus={activeSession?.status || 'pending'} />
                  </div>
                  <div className="shrink-0">
                    <TerminalLogs logs={logs} />
                  </div>
                </div>

                {/* Column Right: Report Output or Loading Panel (8 cols) */}
                <div className="lg:col-span-8 flex flex-col overflow-hidden h-full">
                  {activeSession?.status === 'completed' && report ? (
                    <div className="flex-1 flex flex-col overflow-hidden gap-4">
                      <div className="flex-1 overflow-hidden">
                        <ReportPreview report={report} citations={citations} />
                      </div>
                      
                      {/* Follow-up AI chat */}
                      <div className="glass rounded-xl border border-white/5 p-4 flex flex-col gap-3 shrink-0 bg-slate-900/20 max-h-56 overflow-hidden">
                        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                          <MessageSquare className="w-4 h-4 text-primary-400" />
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Interactive Research Assistant Chat</span>
                        </div>
                        
                        {/* Messages Feed */}
                        <div className="flex-1 overflow-y-auto space-y-2 max-h-24 pr-1 scrollbar-thin">
                          {chatMessages.length === 0 ? (
                            <p className="text-[11px] text-slate-500 italic">Ask any follow-up questions to refine the data (e.g. &ldquo;Who are the competitors?&rdquo;)...</p>
                          ) : (
                            chatMessages.map((msg, index) => (
                              <div key={index} className={`flex gap-2 text-xs leading-relaxed ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] rounded-lg p-2 ${msg.role === 'user' ? 'bg-primary-600/20 text-primary-200 border border-primary-500/20' : 'bg-slate-950 text-slate-350'}`}>
                                  {msg.text}
                                </div>
                              </div>
                            ))
                          )}
                          {chatLoading && (
                            <div className="flex gap-2 items-center text-xs text-slate-500">
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Thinking...</span>
                            </div>
                          )}
                        </div>

                        {/* Input Box */}
                        <form onSubmit={handleSendChatMessage} className="flex gap-2 shrink-0">
                          <input
                            type="text"
                            placeholder="Ask follow-up questions..."
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            className="flex-1 bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-550 outline-none"
                          />
                          <button
                            type="submit"
                            className="bg-primary-600 hover:bg-primary-500 text-white px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center shrink-0 transition-colors"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      </div>
                    </div>
                  ) : activeSession?.status === 'failed' ? (
                    <div className="flex-1 border border-accent-rose/10 rounded-xl bg-accent-rose/5 p-8 flex flex-col items-center justify-center text-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-accent-rose/10 flex items-center justify-center text-accent-rose">
                        <AlertCircle className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-100">Research Task Aborted</h4>
                        <p className="text-xs text-slate-500 max-w-sm mt-2 leading-relaxed">
                          The multi-agent execution pipeline encountered a critical error during scraping or synthesis. Check the agent logs on the left terminal for details.
                        </p>
                      </div>
                    </div>
                  ) : (
                    /* --- DETAILED RUNNING LOADER --- */
                    <div className="flex-1 border border-white/5 rounded-xl bg-slate-900 p-8 flex flex-col items-center justify-center text-center gap-6 relative overflow-hidden">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.05),transparent_50%)]" />
                      
                      <div className="w-16 h-16 rounded-full border border-primary-500/20 bg-primary-950/30 flex items-center justify-center relative animate-pulse-slow">
                        <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
                      </div>

                      <div className="space-y-2 relative z-10">
                        <h4 className="text-sm font-bold text-slate-100 tracking-tight">AI Agent Team Collaborating...</h4>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                          Your query is being processed through the multi-agent graph. The Research Agent is currently fetching sources, and Summarizer is scheduling insight compilation.
                        </p>
                      </div>

                      {/* Loading skeleton boxes */}
                      <div className="w-full max-w-md space-y-2 mt-4 opacity-40">
                        <div className="h-4 bg-slate-800 rounded w-3/4 animate-pulse" />
                        <div className="h-3 bg-slate-800 rounded w-1/2 animate-pulse" />
                        <div className="h-3 bg-slate-800 rounded w-5/6 animate-pulse" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
