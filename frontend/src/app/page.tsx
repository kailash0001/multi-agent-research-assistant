"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  Sparkles, Search, ShieldAlert, BarChart3, 
  FileText, ArrowRight, Bot, Zap, Globe, GitFork, Network
} from 'lucide-react';

export default function LandingPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsLoggedIn(!!localStorage.getItem("token"));
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Decorative Blur Background Glimmers */}
      <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-primary-950/20 via-transparent to-transparent pointer-events-none" />
      <div className="absolute top-[20%] left-[10%] w-[400px] h-[400px] rounded-full bg-primary-600/5 blur-[120px] pointer-events-none" />
      <div className="absolute top-[30%] right-[10%] w-[500px] h-[500px] rounded-full bg-accent-violet/5 blur-[150px] pointer-events-none" />

      {/* Grid Pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Header/Navbar */}
      <header className="relative z-10 border-b border-white/5 bg-slate-950/40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary-600 to-accent-violet flex items-center justify-center border border-indigo-400/20">
              <Network className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold tracking-tight text-sm text-white">NexusSwarm AI</span>
          </div>

          <nav className="flex items-center gap-4">
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                className="bg-primary-600 hover:bg-primary-500 text-white font-medium py-1.5 px-4 rounded-lg text-xs transition-colors flex items-center gap-1"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-slate-400 hover:text-white font-medium text-xs transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/login"
                  className="bg-slate-900 hover:bg-slate-800 border border-white/5 text-slate-100 font-medium py-1.5 px-4 rounded-lg text-xs transition-all"
                >
                  Sign Up
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-6 max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-950/40 border border-primary-500/20 text-primary-400 text-xs font-semibold">
            <Bot className="w-3.5 h-3.5" />
            <span>Multi-Agent Swarm Orchestrator</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Autonomous Research by <br />
            <span className="bg-gradient-to-r from-primary-400 via-primary-500 to-accent-violet bg-clip-text text-transparent">
              Collaborative AI Agent Swarms
            </span>
          </h1>

          <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed font-normal">
            Deploy specialized AI agents that query Tavily Search, scrape sources, evaluate credibility scores, verify claims, generate structured Recharts, and compile publication-ready PDF reports automatically.
          </p>

          <div className="pt-4 flex justify-center gap-3">
            <Link
              href={isLoggedIn ? "/dashboard" : "/login"}
              className="bg-primary-600 hover:bg-primary-500 text-white font-medium py-3 px-6 rounded-xl text-sm transition-colors shadow-lg shadow-primary-950/30 flex items-center gap-2 active:scale-[0.98] transition-transform"
            >
              <span>Launch Research Suite</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#features"
              className="bg-slate-900 hover:bg-slate-850 border border-white/5 text-slate-300 font-medium py-3 px-6 rounded-xl text-sm transition-all"
            >
              How it works
            </a>
          </div>
        </motion.div>
      </section>

      {/* Agents Flow Overview / Visual representation */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 py-8">
        <div className="glass rounded-2xl border border-white/10 p-6 md:p-8 bg-slate-950/50 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary-500/30 to-transparent" />
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center mb-6">
            Autonomous Pipeline Stage Graph
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
            {/* Stage 1 */}
            <div className="p-4 rounded-xl border border-white/5 bg-slate-900/50 flex flex-col items-center text-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary-950 border border-primary-500/20 text-primary-400 flex items-center justify-center">
                <Search className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-semibold text-slate-200">1. Research</h3>
              <p className="text-[10px] text-slate-500">Tavily queries and scrapes online sources</p>
            </div>
            
            {/* Stage 2 */}
            <div className="p-4 rounded-xl border border-white/5 bg-slate-900/50 flex flex-col items-center text-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-accent-violet/10 border border-accent-violet/20 text-accent-violet flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-semibold text-slate-200">2. Summarizer</h3>
              <p className="text-[10px] text-slate-500">GPT-4o extracts key facts and metrics</p>
            </div>

            {/* Stage 3 */}
            <div className="p-4 rounded-xl border border-white/5 bg-slate-900/50 flex flex-col items-center text-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-accent-rose/10 border border-accent-rose/20 text-accent-rose flex items-center justify-center">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-semibold text-slate-200">3. Fact Checker</h3>
              <p className="text-[10px] text-slate-500">Validates claims against scraped citations</p>
            </div>

            {/* Stage 4 */}
            <div className="p-4 rounded-xl border border-white/5 bg-slate-900/50 flex flex-col items-center text-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-accent-emerald/10 border border-accent-emerald/20 text-accent-emerald flex items-center justify-center">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-semibold text-slate-200">4. Visualizer</h3>
              <p className="text-[10px] text-slate-500">Serializes charts & Recharts datasets</p>
            </div>

            {/* Stage 5 */}
            <div className="p-4 rounded-xl border border-white/5 bg-slate-900/50 flex flex-col items-center text-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary-950 border border-primary-500/20 text-primary-400 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-semibold text-slate-200">5. Report</h3>
              <p className="text-[10px] text-slate-500">Compiles PDF report and markdown</p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-white/5 mt-16">
        <div className="text-center space-y-3 mb-16">
          <h2 className="text-2xl font-bold tracking-tight text-white">Full-Stack SaaS Architecture</h2>
          <p className="text-slate-400 text-xs max-w-lg mx-auto">
            A production-ready infrastructure built with modern technologies for maximum performance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/20 space-y-3">
            <Zap className="w-5 h-5 text-primary-400" />
            <h3 className="text-sm font-bold text-slate-200">LangGraph Orchestration</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-normal">
              Stateful multi-agent system executing sequentially. Features recovery checkpoints, async background queues, and WebSocket events.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/20 space-y-3">
            <Globe className="w-5 h-5 text-accent-violet" />
            <h3 className="text-sm font-bold text-slate-200">Scraping & Credibility</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-normal">
              Domain intelligence evaluation scoring citations using custom heuristics, saving bibliography references in APA standard format.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/20 space-y-3">
            <GitFork className="w-5 h-5 text-accent-emerald" />
            <h3 className="text-sm font-bold text-slate-200">Secure JWT Authentication</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-normal">
              Protected endpoints, password hashing using bcrypt via passlib, database persistence mapping PostgreSQL/SQLite nodes.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
