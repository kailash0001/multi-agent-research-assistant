export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface Citation {
  id: string;
  title?: string;
  url: string;
  credibility_score: number;
  snippet?: string;
  author?: string;
  published_date?: string;
  created_at: string;
}

export interface AgentLog {
  id: string;
  agent_name: string;
  message: string;
  level: 'info' | 'warning' | 'error';
  created_at: string;
}

export interface Report {
  id: string;
  session_id: string;
  title: string;
  executive_summary?: string;
  markdown_content?: string;
  pdf_path?: string;
  charts_data?: string; // JSON string representation of Chart[]
  created_at: string;
}

export interface ResearchSession {
  id: string;
  query: string;
  depth: 'fast' | 'deep';
  status: 'pending' | 'researching' | 'summarizing' | 'verifying' | 'visualizing' | 'generating_report' | 'completed' | 'failed';
  created_at: string;
  report?: Report;
  citations?: Citation[];
  logs?: AgentLog[];
}

export interface ChartDataset {
  type: 'line' | 'bar' | 'pie';
  title: string;
  description: string;
  xAxisKey: string;
  yAxisKey: string;
  data: any[];
}
