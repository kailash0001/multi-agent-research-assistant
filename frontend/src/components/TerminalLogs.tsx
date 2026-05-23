"use client";

import React, { useEffect, useRef } from 'react';
import { AgentLog } from '@/lib/types';
import { Terminal, ShieldAlert } from 'lucide-react';

interface TerminalLogsProps {
  logs: AgentLog[];
}

export default function TerminalLogs({ logs }: TerminalLogsProps) {
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll terminal to bottom when new logs arrive
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getLogLevelStyle = (level: string) => {
    switch (level) {
      case 'error':
        return 'text-accent-rose font-semibold';
      case 'warning':
        return 'text-amber-400 font-medium';
      case 'info':
      default:
        return 'text-accent-emerald';
    }
  };

  return (
    <div className="flex flex-col p-4 bg-slate-900 border border-white/5 rounded-xl font-mono text-xs h-80 shadow-inner overflow-hidden">
      {/* Console Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3 shrink-0">
        <div className="flex items-center gap-2 text-slate-400">
          <Terminal className="w-4 h-4 text-primary-450" />
          <span className="font-semibold tracking-wider text-[10px] uppercase">Agent Logs Activity Terminal</span>
        </div>
        <div className="flex gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-accent-rose/40" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/40" />
          <span className="w-2.5 h-2.5 rounded-full bg-accent-emerald/40" />
        </div>
      </div>

      {/* Terminal Output */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 select-text">
        {logs.length === 0 ? (
          <div className="text-slate-650 italic text-[11px] animate-pulse">
            &gt; Waiting for agent execution thread signals...
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="leading-5 border-l-2 border-slate-800 pl-3 py-0.5 hover:bg-slate-950/40 rounded transition-colors">
              <span className="text-[10px] text-slate-550 mr-2">
                [{new Date(log.created_at).toLocaleTimeString()}]
              </span>
              <span className="text-primary-400 font-semibold mr-1">
                [{log.agent_name}]
              </span>
              <span className={getLogLevelStyle(log.level)}>
                {log.level === 'error' ? '✗ ' : (log.level === 'warning' ? '⚠ ' : '✔ ')}
              </span>
              <span className="text-slate-350">{log.message}</span>
            </div>
          ))
        )}
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
}
