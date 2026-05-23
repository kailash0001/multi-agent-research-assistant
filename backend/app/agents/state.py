from typing import TypedDict, List, Dict, Any, Optional

class AgentState(TypedDict):
    session_id: str
    query: str
    depth: str  # "fast" or "deep"
    
    # Scraped resources and raw data
    scraped_results: List[Dict[str, Any]]
    
    # AI Summaries and insights
    summary: str
    key_findings: List[str]
    
    # Fact checker validations
    fact_check_results: Dict[str, Any]
    
    # Chart configurations (JSON strings/structures)
    charts: List[Dict[str, Any]]
    
    # Final Output Report
    report_title: str
    report_markdown: str
    report_pdf_path: Optional[str]
    
    # Execution trace logs
    logs: List[Dict[str, Any]]
