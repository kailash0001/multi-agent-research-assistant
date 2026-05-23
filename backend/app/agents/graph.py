from langgraph.graph import StateGraph, END
from app.agents.state import AgentState
from app.agents.research_agent import run_research_agent
from app.agents.summarizer_agent import run_summarizer_agent
from app.agents.fact_checker import run_fact_checker_agent
from app.agents.visualization import run_visualization_agent
from app.agents.report_generator import run_report_generator_agent

# Initialize StateGraph
workflow = StateGraph(AgentState)

# Add Nodes
workflow.add_node("research", run_research_agent)
workflow.add_node("summarizer", run_summarizer_agent)
workflow.add_node("fact_checker", run_fact_checker_agent)
workflow.add_node("visualization", run_visualization_agent)
workflow.add_node("report_generator", run_report_generator_agent)

# Set Graph Routing edges
workflow.set_entry_point("research")
workflow.add_edge("research", "summarizer")
workflow.add_edge("summarizer", "fact_checker")
workflow.add_edge("fact_checker", "visualization")
workflow.add_edge("visualization", "report_generator")
workflow.add_edge("report_generator", END)

# Compile Graph
agent_workflow = workflow.compile()
