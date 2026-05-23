"use client";

import React, { useState, useEffect } from 'react';
import { Report, Citation, ChartDataset } from '@/lib/types';
import { researchApi } from '@/lib/api';
import { 
  FileDown, FileText, CheckCircle2, AlertTriangle, 
  HelpCircle, Link2, Download, Copy, Share2, 
  BookOpen, BarChart4, AlertCircle 
} from 'lucide-react';
import dynamic from 'next/dynamic';

// Dynamically import Recharts to avoid SSR hydration mismatch issues in Next.js
const ResponsiveContainer = dynamic(() => import('recharts').then(m => m.ResponsiveContainer), { ssr: false });
const LineChart = dynamic(() => import('recharts').then(m => m.LineChart), { ssr: false });
const Line = dynamic(() => import('recharts').then(m => m.Line), { ssr: false });
const BarChart = dynamic(() => import('recharts').then(m => m.BarChart), { ssr: false });
const Bar = dynamic(() => import('recharts').then(m => m.Bar), { ssr: false });
const PieChart = dynamic(() => import('recharts').then(m => m.PieChart), { ssr: false });
const Pie = dynamic(() => import('recharts').then(m => m.Pie), { ssr: false });
const Cell = dynamic(() => import('recharts').then(m => m.Cell), { ssr: false });
const XAxis = dynamic(() => import('recharts').then(m => m.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then(m => m.YAxis), { ssr: false });
const CartesianGrid = dynamic(() => import('recharts').then(m => m.CartesianGrid), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then(m => m.Tooltip), { ssr: false });
const Legend = dynamic(() => import('recharts').then(m => m.Legend), { ssr: false });

interface ReportPreviewProps {
  report: Report;
  citations: Citation[];
}

export default function ReportPreview({ report, citations }: ReportPreviewProps) {
  const [activeTab, setActiveTab] = useState<'report' | 'charts' | 'sources'>('report');
  const [charts, setCharts] = useState<ChartDataset[]>([]);
  const [isCopied, setIsCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (report.charts_data) {
      try {
        setCharts(JSON.parse(report.charts_data));
      } catch (e) {
        console.error("Failed parsing charts data:", e);
      }
    }
  }, [report]);

  const handleExportPDF = () => {
    const url = researchApi.getExportPdfUrl(report.session_id);
    window.open(url, "_blank");
  };

  const handleExportMarkdown = () => {
    if (!report.markdown_content) return;
    const blob = new Blob([report.markdown_content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.title.toLowerCase().replace(/[^a-z0-5]+/g, '_')}_report.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyCitations = () => {
    if (citations.length === 0) return;
    const apaList = citations.map((cite, index) => {
      const domain = cite.url.split("//")[-1]?.split("/")[0] || "web";
      const author = cite.author || domain.replace("www.", "");
      const year = cite.published_date || "2026";
      return `[${index + 1}] ${author}. (${year}). ${cite.title || "Online Resource"}. Retrieved from ${cite.url}`;
    }).join("\n\n");

    navigator.clipboard.writeText(apaList);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const getCredibilityColor = (score: number) => {
    if (score >= 0.9) return 'bg-accent-emerald/10 text-accent-emerald border-accent-emerald/20';
    if (score >= 0.8) return 'bg-primary-950/40 text-primary-400 border-primary-500/20';
    return 'bg-amber-400/10 text-amber-400 border-amber-400/20';
  };

  const COLORS = ['#6366f1', '#8b5cf6', '#10b981', '#f43f5e', '#eab308'];

  if (!mounted) return null;

  return (
    <div className="flex flex-col h-full bg-slate-900 border border-white/5 rounded-xl shadow-2xl overflow-hidden">
      {/* Workspace Header */}
      <div className="p-4 border-b border-white/5 bg-slate-950 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
        <div>
          <h2 className="text-sm font-bold text-white tracking-tight">{report.title}</h2>
          <span className="text-[10px] text-slate-500 mt-1 block">Compiled Autonomous Research Insight</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-500 text-white font-medium py-1.5 px-3 rounded-lg text-xs transition-colors"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>
          <button
            onClick={handleExportMarkdown}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-white/5 text-slate-200 font-medium py-1.5 px-3 rounded-lg text-xs transition-all"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Markdown</span>
          </button>
          <button
            onClick={handleCopyCitations}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-white/5 text-slate-200 font-medium py-1.5 px-3 rounded-lg text-xs transition-all"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{isCopied ? 'Copied!' : 'Copy Citations'}</span>
          </button>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-slate-800 bg-slate-950/40 px-4 shrink-0">
        <button
          onClick={() => setActiveTab('report')}
          className={`py-3 px-4 font-semibold text-xs transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'report' ? 'text-primary-400 border-primary-500' : 'text-slate-500 border-transparent hover:text-slate-350'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Executive Report
        </button>
        <button
          onClick={() => setActiveTab('charts')}
          className={`py-3 px-4 font-semibold text-xs transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'charts' ? 'text-primary-400 border-primary-500' : 'text-slate-500 border-transparent hover:text-slate-350'
          }`}
        >
          <BarChart4 className="w-4 h-4" />
          Data Visualizations ({charts.length})
        </button>
        <button
          onClick={() => setActiveTab('sources')}
          className={`py-3 px-4 font-semibold text-xs transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'sources' ? 'text-primary-400 border-primary-500' : 'text-slate-500 border-transparent hover:text-slate-350'
          }`}
        >
          <Link2 className="w-4 h-4" />
          Verified Sources ({citations.length})
        </button>
      </div>

      {/* Tab panel contents */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Tab 1: Executive Report */}
        {activeTab === 'report' && (
          <div className="space-y-6 max-w-3xl">
            {/* Executive Summary */}
            <div>
              <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-2 mb-3">1. Executive Summary</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-normal">{report.executive_summary}</p>
            </div>

            {/* Findings list */}
            {report.markdown_content && (
              <div>
                <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-2 mb-3">2. Structured Key Findings</h3>
                <ul className="space-y-2.5">
                  {/* We parse findings dynamically from markdown contents */}
                  {report.markdown_content.split('## 2. Key Findings')[1]?.split('## 3. Fact Checking')[0]
                    ?.split('\n')
                    .filter(line => line.trim().startsWith('-'))
                    .map((item, index) => (
                      <li key={index} className="text-xs text-slate-400 flex items-start gap-2 leading-relaxed">
                        <span className="text-primary-500 font-bold shrink-0 mt-0.5">•</span>
                        <span>{item.trim().substring(2)}</span>
                      </li>
                    ))}
                </ul>
              </div>
            )}

            {/* Fact checks */}
            <div>
              <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-2 mb-3">3. Claims Verification</h3>
              <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                The Fact-Checking agent verified individual claims and data points against scraped source material:
              </p>

              <div className="border border-white/5 rounded-lg overflow-hidden bg-slate-950/20">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-950/50 text-slate-400 border-b border-slate-800 font-semibold">
                      <th className="p-3">Claim / Metric</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Domain Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {/* Parse verified claims table rows */}
                    {report.markdown_content?.split('## 3. Fact Checking and Claims Verification')[1]
                      ?.split('### Detected Discrepancies')[0]
                      ?.split('\n')
                      .filter(line => line.includes('|') && !line.includes('Claim / Metric') && !line.includes(':---'))
                      .map((row, index) => {
                        const cols = row.split('|').map(c => c.trim()).filter(Boolean);
                        if (cols.length < 3) return null;
                        
                        const claim = cols[0];
                        const status = cols[1];
                        const cred = cols[3] || "70%";

                        let statusColor = "text-accent-rose bg-accent-rose/10";
                        if (status.includes("Verified")) statusColor = "text-accent-emerald bg-accent-emerald/10";
                        else if (status.includes("Partially")) statusColor = "text-amber-400 bg-amber-400/10";

                        return (
                          <tr key={index} className="hover:bg-slate-900/30 text-slate-400">
                            <td className="p-3 leading-relaxed">{claim}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide uppercase ${statusColor}`}>
                                {status.replace(/[✓⚠✗\s]+/g, '')}
                              </span>
                            </td>
                            <td className="p-3 text-right text-slate-300 font-semibold">{cred}</td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Discrepancies */}
            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Identified Discrepancies & Contradictions
              </h4>
              <div className="bg-amber-400/5 border border-amber-400/15 rounded-lg p-4 space-y-2">
                {report.markdown_content?.split('### Detected Discrepancies and Inconsistencies')[1]
                  ?.split('## 4. Market')[0]
                  ?.split('\n')
                  .filter(line => line.trim().startsWith('-'))
                  .map((item, index) => (
                    <div key={index} className="flex gap-2 text-xs leading-relaxed text-amber-200/90 font-normal">
                      <AlertCircle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                      <span>{item.trim().substring(2)}</span>
                    </div>
                  )) || (
                    <div className="text-slate-500 text-xs italic">
                      No inconsistencies detected in source materials.
                    </div>
                  )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Visualizations */}
        {activeTab === 'charts' && (
          <div className="space-y-8 max-w-4xl">
            {charts.length === 0 ? (
              <div className="text-center py-12 text-slate-550 text-xs italic">
                No visualization data present in this report.
              </div>
            ) : (
              charts.map((chart, index) => (
                <div key={index} className="p-6 border border-white/5 rounded-xl bg-slate-950/20 space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">{chart.title}</h4>
                    <p className="text-[11px] text-slate-550 mt-1">{chart.description}</p>
                  </div>

                  <div className="h-72 w-full pr-4 select-none">
                    <ResponsiveContainer width="100%" height="100%">
                      {chart.type === 'line' ? (
                        <LineChart data={chart.data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                          <XAxis dataKey={chart.xAxisKey} stroke="rgba(255,255,255,0.3)" style={{ fontSize: 10 }} />
                          <YAxis stroke="rgba(255,255,255,0.3)" style={{ fontSize: 10 }} />
                          <Tooltip 
                            contentStyle={{ background: '#020617', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} 
                            labelStyle={{ fontSize: 10, color: '#94a3b8' }}
                            itemStyle={{ fontSize: 11, color: '#f8fafc' }}
                          />
                          <Line type="monotone" dataKey={chart.yAxisKey} stroke="#6366f1" strokeWidth={2} activeDot={{ r: 6 }} />
                        </LineChart>
                      ) : chart.type === 'bar' ? (
                        <BarChart data={chart.data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                          <XAxis dataKey={chart.xAxisKey} stroke="rgba(255,255,255,0.3)" style={{ fontSize: 10 }} />
                          <YAxis stroke="rgba(255,255,255,0.3)" style={{ fontSize: 10 }} />
                          <Tooltip 
                            contentStyle={{ background: '#020617', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} 
                            labelStyle={{ fontSize: 10, color: '#94a3b8' }}
                            itemStyle={{ fontSize: 11, color: '#f8fafc' }}
                          />
                          {/* Supports single key or multi key for EV segment bars */}
                          {Object.keys(chart.data[0] || {})
                            .filter(k => k !== chart.xAxisKey)
                            .map((key, kIndex) => (
                              <Bar key={key} dataKey={key} fill={COLORS[kIndex % COLORS.length]} radius={[4, 4, 0, 0]} />
                            ))
                          }
                        </BarChart>
                      ) : (
                        <PieChart>
                          <Pie
                            data={chart.data}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey={chart.yAxisKey}
                            nameKey={chart.xAxisKey}
                          >
                            {chart.data.map((entry, entryIdx) => (
                              <Cell key={`cell-${entryIdx}`} fill={COLORS[entryIdx % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ background: '#020617', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                            itemStyle={{ fontSize: 11, color: '#f8fafc' }}
                          />
                        </PieChart>
                      )}
                    </ResponsiveContainer>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Sources / Citations */}
        {activeTab === 'sources' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl">
            {citations.length === 0 ? (
              <div className="col-span-2 text-center py-12 text-slate-550 text-xs italic">
                No cited references found.
              </div>
            ) : (
              citations.map((cite, index) => (
                <div key={cite.id} className="p-4 border border-white/5 rounded-xl bg-slate-950/20 flex flex-col justify-between hover:border-slate-850 transition-colors">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[10px] text-slate-550 font-bold font-mono">[{index + 1}]</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] border font-bold ${getCredibilityColor(cite.credibility_score)}`}>
                        Credibility: {Math.round(cite.credibility_score * 100)}%
                      </span>
                    </div>

                    <h4 className="text-xs font-semibold text-slate-200 leading-snug">{cite.title || "Scraped Online Article"}</h4>
                    <p className="text-[10px] text-slate-500 leading-normal line-clamp-3 italic">
                      &ldquo;{cite.snippet}&rdquo;
                    </p>
                  </div>

                  <a
                    href={cite.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 text-[10px] text-primary-400 hover:text-primary-350 hover:underline flex items-center gap-1.5 font-medium self-start"
                  >
                    <Link2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate max-w-[240px]">{cite.url}</span>
                  </a>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
