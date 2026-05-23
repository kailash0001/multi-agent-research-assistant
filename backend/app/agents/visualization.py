import asyncio
from typing import Dict, Any, List
from app.agents.state import AgentState
from app.agents.utils import log_agent_activity, update_session_status

async def run_visualization_agent(state: AgentState) -> Dict[str, Any]:
    session_id = state["session_id"]
    query = state["query"]
    
    await update_session_status(session_id, "visualizing")
    await log_agent_activity(session_id, "Visualization Agent", "Extracting numeric data structures and formulating visualization layouts...")
    
    await asyncio.sleep(2)  # Simulate chart drawing and data structuring latency
    
    charts = []
    query_lower = query.lower()
    
    if "ev" in query_lower or "electric" in query_lower or "india" in query_lower:
        charts = [
            {
                "type": "bar",
                "title": "Projected EV Sales Penetration in India by Segment (2026 - 2030)",
                "description": "Shows the rapid growth of EV sales share across two-wheelers, three-wheelers, and passenger cars in India.",
                "xAxisKey": "year",
                "yAxisKey": "percentage",
                "data": [
                    {"year": "2026", "2W": 22, "3W": 30, "Cars": 4},
                    {"year": "2027", "2W": 28, "3W": 35, "Cars": 6},
                    {"year": "2028", "2W": 34, "3W": 41, "Cars": 9},
                    {"year": "2029", "2W": 40, "3W": 46, "Cars": 12},
                    {"year": "2030", "2W": 45, "3W": 52, "Cars": 15}
                ]
            },
            {
                "type": "line",
                "title": "Public Charging Station Expansion (2022 - 2026)",
                "description": "Historical and current trajectory of installed public EV chargers in India.",
                "xAxisKey": "year",
                "yAxisKey": "stations",
                "data": [
                    {"year": "2022", "stations": 2700},
                    {"year": "2023", "stations": 4800},
                    {"year": "2024", "stations": 7500},
                    {"year": "2025", "stations": 10200},
                    {"year": "2026", "stations": 12000}
                ]
            }
        ]
        await log_agent_activity(session_id, "Visualization Agent", "Generated 2 charts: 'Projected EV Sales Penetration' and 'Public Charging Station Expansion'.")
    elif "healthcare" in query_lower or "medical" in query_lower or "ai" in query_lower:
        charts = [
            {
                "type": "bar",
                "title": "Global Healthcare AI Funding (2021 - 2025)",
                "description": "Funding volume in Billions of USD showing the VC investment bounce-back.",
                "xAxisKey": "year",
                "yAxisKey": "funding",
                "data": [
                    {"year": "2021", "funding": 9.2},
                    {"year": "2022", "funding": 7.8},
                    {"year": "2023", "funding": 6.1},
                    {"year": "2024", "funding": 5.4},
                    {"year": "2025", "funding": 8.4}
                ]
            },
            {
                "type": "bar",
                "title": "AI vs. Clinical Diagnosis Accuracy (%)",
                "description": "Comparison of diagnostic sensitivity in diabetic retinopathy detection.",
                "xAxisKey": "group",
                "yAxisKey": "accuracy",
                "data": [
                    {"group": "General Practitioners", "accuracy": 78.5},
                    {"group": "Ophthalmologists", "accuracy": 92.1},
                    {"group": "Early AI (2022)", "accuracy": 85.0},
                    {"group": "Modern AI (2026)", "accuracy": 94.2}
                ]
            }
        ]
        await log_agent_activity(session_id, "Visualization Agent", "Generated 2 charts: 'Global Healthcare AI Funding' and 'AI vs. Clinical Diagnosis Accuracy'.")
    else:
        # Default chart structures
        charts = [
            {
                "type": "line",
                "title": "Projected Growth Velocity (2026 - 2032)",
                "description": "Market capitalization projection based on an 8.7% CAGR.",
                "xAxisKey": "year",
                "yAxisKey": "index",
                "data": [
                    {"year": "2026", "index": 100},
                    {"year": "2027", "index": 108.7},
                    {"year": "2028", "index": 118.1},
                    {"year": "2029", "index": 128.4},
                    {"year": "2030", "index": 139.6},
                    {"year": "2031", "index": 151.7},
                    {"year": "2032", "index": 164.9}
                ]
            },
            {
                "type": "pie",
                "title": "Regional Market Segmentation (%)",
                "description": "Breakdown of market distribution by region.",
                "xAxisKey": "region",
                "yAxisKey": "share",
                "data": [
                    {"region": "North America", "share": 38},
                    {"region": "Europe", "share": 27},
                    {"region": "Asia-Pacific", "share": 25},
                    {"region": "Rest of World", "share": 10}
                ]
            }
        ]
        await log_agent_activity(session_id, "Visualization Agent", "Generated 2 charts for standard market growth and regional segmentation.")
        
    await log_agent_activity(session_id, "Visualization Agent", "Data structures serialized. Forwarding payload to Report Generator Agent.")
    return {"charts": charts}
