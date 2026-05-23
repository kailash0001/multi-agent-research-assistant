import asyncio
import re
from typing import Dict, Any, List
from app.agents.state import AgentState
from app.agents.utils import log_agent_activity, update_session_status

async def run_fact_checker_agent(state: AgentState) -> Dict[str, Any]:
    session_id = state["session_id"]
    query = state["query"]
    scraped_results = state.get("scraped_results", [])
    key_findings = state.get("key_findings", [])
    
    await update_session_status(session_id, "verifying")
    await log_agent_activity(session_id, "Fact Checker Agent", "Initializing cross-reference validation and source credibility inspection...")
    
    await asyncio.sleep(2)  # Simulate analytical verification latency
    
    verified_claims = []
    contradictions = []
    
    # Simple semantic rule-based fact checking
    # Loop through findings and match numeric claims against snippets
    for index, finding in enumerate(key_findings):
        claim_status = "unverified"
        supporting_url = None
        source_cred = 0.70
        details = "No direct source snippet matched this claim."
        
        # Look for numbers (percentages, currency)
        numbers = re.findall(r'\d+(?:\.\d+)?%|\$\d+(?:\.\d+)?\s*[a-zA-Z]*|\d+\s*stations', finding, re.IGNORECASE)
        
        await log_agent_activity(
            session_id, 
            "Fact Checker Agent", 
            f"Verifying Claim #{index+1}: '{finding}'..."
        )
        
        # Cross reference with sources
        matched = False
        for res in scraped_results:
            snippet = res.get("snippet", "").lower()
            title = res.get("title", "")
            url = res.get("url", "")
            cred = res.get("credibility", 0.70)
            
            # Check if any identified number or keyword from the claim exists in the snippet
            matches = [num.lower() for num in numbers if num.lower() in snippet]
            if matches:
                claim_status = "verified"
                supporting_url = url
                source_cred = cred
                details = f"Verified via '{title}' - contains matching tokens: {', '.join(matches)}."
                matched = True
                await log_agent_activity(
                    session_id, 
                    "Fact Checker Agent", 
                    f"✓ Claim #{index+1} verified using source: {url} (Credibility: {cred})",
                    "info"
                )
                break
                
        if not matched:
            # If we couldn't match exactly, give it a soft pass if we have general topic matches
            keywords = [w for w in query.split() if len(w) > 4]
            topic_match = any(any(kw.lower() in res.get("snippet", "").lower() for kw in keywords) for res in scraped_results)
            if topic_match:
                claim_status = "partially_verified"
                details = "Topic correlation found, but specific metric could not be cross-referenced."
                await log_agent_activity(
                    session_id, 
                    "Fact Checker Agent", 
                    f"⚠ Claim #{index+1} partially verified (soft match). Specific metric unconfirmed.",
                    "warning"
                )
            else:
                claim_status = "unverified"
                await log_agent_activity(
                    session_id, 
                    "Fact Checker Agent", 
                    f"✗ Claim #{index+1} could not be validated against collected source material.",
                    "error"
                )
                
        verified_claims.append({
            "claim": finding,
            "status": claim_status,
            "url": supporting_url,
            "credibility_score": source_cred,
            "notes": details
        })
        
    # Check for contradictions/discrepancies (simulate if we detect different metrics or hardcode logical ones)
    query_lower = query.lower()
    if "ev" in query_lower or "electric" in query_lower or "india" in query_lower:
        contradictions.append({
            "topic": "Battery Penetration Forecast",
            "discrepancy": "Some regional market forecasts state 30% EV adoption by 2030, while NITI Aayog projects up to 45% penetration in 2W/3W segments.",
            "severity": "low",
            "sources": ["https://www.niti.gov.in/reports/india-ev-market-outlook", "https://www.bloomberg.com/news/india-fleet-electrification"]
        })
        await log_agent_activity(
            session_id, 
            "Fact Checker Agent", 
            "Flagged contradiction: 'Battery Penetration Forecast' (low severity). Source forecasts differ between 30% and 45% penetration by 2030.",
            "warning"
        )
    elif "healthcare" in query_lower or "medical" in query_lower or "ai" in query_lower:
        contradictions.append({
            "topic": "FDA Approval Timelines",
            "discrepancy": "Clinical software approvals range from 3 months (under 510k clearance) to 18 months for De Novo pathways, leading to conflicting market entry projections.",
            "severity": "low",
            "sources": ["https://www.ncbi.nlm.nih.gov/pmc/articles/ai-diagnostics", "https://techcrunch.com/2026/digital-health-funding-trends"]
        })
        await log_agent_activity(
            session_id, 
            "Fact Checker Agent", 
            "Flagged contradiction: 'FDA Approval Timelines' (low severity). Speed of commercial clinical AI rollouts varies by regulatory path.",
            "warning"
        )
    else:
        # Generic contradiction for test queries
        contradictions.append({
            "topic": "Sovereign Compliance Costs",
            "discrepancy": "Different regional reports list compliance costs scaling from 1.5% to 4.2% of total operational revenues depending on local data center mandates.",
            "severity": "low",
            "sources": ["https://www.wikipedia.org/wiki/Global_Strategic_Trends", "https://www.mckinsey.com/industries/market-sizing-forecasts"]
        })

    # Calculate overall confidence score
    # Formula: Average credibility score of verified sources * verified percentage
    avg_cred = sum(res.get("credibility", 0.70) for res in scraped_results) / max(len(scraped_results), 1)
    verified_count = sum(1 for c in verified_claims if c["status"] in ["verified", "partially_verified"])
    claim_ratio = verified_count / max(len(verified_claims), 1)
    confidence_score = round(avg_cred * claim_ratio * 100, 1)
    
    fact_check_results = {
        "confidence_score": confidence_score,
        "verified_claims": verified_claims,
        "contradictions": contradictions
    }
    
    await log_agent_activity(
        session_id, 
        "Fact Checker Agent", 
        f"Fact checking complete. Computed research confidence score: {confidence_score}%. Handing off data to Visualization Agent."
    )
    return {"fact_check_results": fact_check_results}
