"use client";

import React from 'react';
import { Search, BrainCircuit, ShieldAlert, BarChart3, FileText, ArrowDown, CheckCircle2, Loader2 } from 'lucide-react';

interface WorkflowVisualizerProps {
  currentStatus: string;
}

interface AgentNode {
  id: string;
  name: string;
  role: string;
  icon: React.ReactNode;
  triggerStatuses: string[];
  completedStatuses: string[];
}

export default function WorkflowVisualizer({ currentStatus }: WorkflowVisualizerProps) {
  
  const nodes: AgentNode[] = [
    {
      id: "research",
      name: "Research Agent",
      role: "Web Scraper & Sources Collector",
      icon: <Search className="w-5 h-5" />,
      triggerStatuses: ["researching"],
      completedStatuses: ["summarizing", "verifying", "visualizing", "generating_report", "completed"]
    },
    {
      id: "summarizer",
      name: "Summarizer Agent",
      role: "Schedules Fact & CAGR Synthesis",
      icon: <BrainCircuit className="w-5 h-5" />,
      triggerStatuses: ["summarizing"],
      completedStatuses: ["verifying", "visualizing", "generating_report", "completed"]
    },
    {
      id: "fact_checker",
      name: "Fact Checker Agent",
      role: "Claims & Conflict Validator",
      icon: <ShieldAlert className="w-5 h-5" />,
      triggerStatuses: ["verifying"],
      completedStatuses: ["visualizing", "generating_report", "completed"]
    },
    {
      id: "visualization",
      name: "Visualization Agent",
      role: "Format JSON Chart Datasets",
      icon: <BarChart3 className="w-5 h-5" />,
      triggerStatuses: ["visualizing"],
      completedStatuses: ["generating_report", "completed"]
    },
    {
      id: "report_generator",
      name: "Report Generator Agent",
      role: "Aggregates PDF & Markdown",
      icon: <FileText className="w-5 h-5" />,
      triggerStatuses: ["generating_report"],
      completedStatuses: ["completed"]
    }
  ];

  const getNodeState = (node: AgentNode) => {
    if (currentStatus === "failed") return "failed";
    if (node.triggerStatuses.includes(currentStatus)) return "active";
    if (node.completedStatuses.includes(currentStatus)) return "completed";
    return "idle";
  };

  return (
    <div className="flex flex-col gap-3 p-4 glass rounded-xl border border-white/5 h-full overflow-y-auto">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-2">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Multi-Agent Workflow Flowchart
        </h2>
        <span className="text-[10px] bg-slate-800 text-slate-300 font-semibold px-2 py-0.5 rounded capitalize">
          {currentStatus.replace('_', ' ')}
        </span>
      </div>

      <div className="flex flex-col items-center py-2 space-y-2">
        {nodes.map((node, index) => {
          const state = getNodeState(node);
          
          let cardStyle = "border-white/5 bg-slate-900/50 text-slate-500 opacity-60";
          let iconStyle = "bg-slate-800 text-slate-500";
          let borderGlow = "";

          if (state === "active") {
            cardStyle = "border-primary-500 bg-slate-900 text-slate-100 shadow-lg shadow-primary-950/20 scale-[1.02] border-t-2";
            iconStyle = "bg-primary-950 text-primary-400 border border-primary-500/50";
            borderGlow = "absolute inset-0 rounded-xl bg-primary-500/5 blur-md -z-10 animate-pulse";
          } else if (state === "completed") {
            cardStyle = "border-accent-emerald/30 bg-slate-900/40 text-slate-300";
            iconStyle = "bg-accent-emerald/10 text-accent-emerald border border-accent-emerald/20";
          } else if (state === "failed") {
            cardStyle = "border-accent-rose/30 bg-slate-900/40 text-slate-500";
            iconStyle = "bg-accent-rose/10 text-accent-rose";
          }

          return (
            <React.Fragment key={node.id}>
              {/* Connector Arrow */}
              {index > 0 && (
                <div className="flex flex-col items-center text-slate-700 py-1">
                  <ArrowDown className={`w-4 h-4 ${getNodeState(nodes[index - 1]) === "completed" && state === "active" ? "text-primary-500 animate-bounce" : "text-slate-700"}`} />
                </div>
              )}

              {/* Node Card */}
              <div className={`w-full max-w-sm relative p-4 border rounded-xl flex items-center gap-4 transition-all duration-300 ${cardStyle}`}>
                {borderGlow && <div className={borderGlow} />}
                
                {/* Node Icon */}
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${iconStyle}`}>
                  {node.icon}
                </div>

                {/* Node Details */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-semibold text-slate-200 truncate">{node.name}</h3>
                  <p className="text-[10px] text-slate-500 truncate mt-0.5">{node.role}</p>
                </div>

                {/* Node Status Indicator */}
                <div className="shrink-0">
                  {state === "active" && (
                    <Loader2 className="w-4 h-4 text-primary-400 animate-spin" />
                  )}
                  {state === "completed" && (
                    <CheckCircle2 className="w-4 h-4 text-accent-emerald" />
                  )}
                  {state === "idle" && (
                    <div className="w-4 h-4 rounded-full border border-slate-700 bg-slate-800" />
                  )}
                  {state === "failed" && (
                    <div className="w-4 h-4 rounded-full bg-accent-rose/20 text-accent-rose flex items-center justify-center text-[10px] font-bold">!</div>
                  )}
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
