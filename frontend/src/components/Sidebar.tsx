"use client";

import React from 'react';
import { ResearchSession } from '@/lib/types';
import { Plus, Search, LogOut, CheckCircle, AlertCircle, Loader, Calendar, Sparkles, Network } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useRouter } from 'next/navigation';

interface SidebarProps {
  sessions: ResearchSession[];
  selectedId: string | null;
  onSelectSession: (id: string | null) => void;
  userEmail: string;
}

export default function Sidebar({ sessions, selectedId, onSelectSession, userEmail }: SidebarProps) {
  const router = useRouter();

  const handleLogout = () => {
    authApi.logout();
    router.push("/login");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-accent-emerald shrink-0" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-accent-rose shrink-0" />;
      case 'pending':
      default:
        return <Loader className="w-4 h-4 text-primary-400 animate-spin shrink-0" />;
    }
  };

  return (
    <aside className="w-80 border-r border-white/5 bg-slate-950 flex flex-col h-screen shrink-0 overflow-hidden">
      {/* Brand */}
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary-600 to-accent-violet flex items-center justify-center border border-indigo-400/20">
            <Network className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-white tracking-tight leading-none">NexusSwarm AI</h1>
            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-widest mt-1 block">Orchestrator v1</span>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="p-4">
        <button
          onClick={() => onSelectSession(null)}
          className="w-full bg-slate-900 hover:bg-slate-850 hover:border-primary-500/30 text-slate-100 border border-white/5 py-2 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Research Task</span>
        </button>
      </div>

      {/* Sessions list */}
      <div className="flex-1 overflow-y-auto px-3 space-y-1">
        <div className="text-[10px] font-bold text-slate-600 uppercase tracking-wider px-3 mb-2 mt-2">
          Research History
        </div>

        {sessions.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-600">
            No previous reports.
          </div>
        ) : (
          sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => onSelectSession(session.id)}
              className={`w-full text-left p-3 rounded-lg flex items-center gap-3 transition-colors ${
                selectedId === session.id
                  ? 'bg-primary-950/30 border border-primary-800/30 text-slate-100'
                  : 'hover:bg-slate-900/50 text-slate-400 border border-transparent'
              }`}
            >
              {getStatusIcon(session.status)}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate text-slate-200">
                  {session.query}
                </p>
                <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-500">
                  <Calendar className="w-3 h-3" />
                  <span>{new Date(session.created_at).toLocaleDateString()}</span>
                  <span className="capitalize px-1 rounded bg-slate-800 text-[8px]">{session.depth}</span>
                </div>
              </div>
            </button>
          ))
        )}
      </div>

      {/* Footer / Profile */}
      <div className="p-4 border-t border-white/5 bg-slate-950 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-primary-900/50 border border-primary-500/20 flex items-center justify-center text-xs font-bold text-primary-300 capitalize">
            {userEmail.substring(0, 2)}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-300 truncate leading-none">{userEmail}</p>
            <span className="text-[9px] text-slate-500 mt-1 block">Pro Analyst</span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="p-1.5 rounded-md hover:bg-slate-900 text-slate-500 hover:text-accent-rose transition-colors"
          title="Sign Out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
