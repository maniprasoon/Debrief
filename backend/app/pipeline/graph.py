import logging
from typing import Dict, Any, TypedDict, List
from langgraph.graph import StateGraph, END
from app.pipeline.nodes.extract import extract_node
from app.pipeline.nodes.embed import embed_node
from app.pipeline.nodes.similarity_route import similarity_route_node
from app.pipeline.nodes.write_concept import write_concept_node

logger = logging.getLogger("debrief.pipeline.graph")

class PipelineState(TypedDict):
    # Inputs
    raw_transcript: str
    user_id: Any
    interview_id: Any
    
    # Node 1 Output
    discussion_points: List[str]
    pain_points: List[Dict[str, Any]]
    quotes: List[str]
    summary: str
    sentiment: str
    
    # Node 2 Output
    embeddings: List[List[float]]
    
    # Node 3 Output
    matched_concepts: List[Dict[str, Any]]

# Define Graph
workflow = StateGraph(PipelineState)

# Add Nodes
workflow.add_node("extract", extract_node)
workflow.add_node("embed", embed_node)
workflow.add_node("similarity_route", similarity_route_node)
workflow.add_node("write_concept", write_concept_node)

# Set Entry Point
workflow.set_entry_point("extract")

# Define Connections (Sequential AI Pipeline Workflow)
workflow.add_edge("extract", "embed")
workflow.add_edge("embed", "similarity_route")
workflow.add_edge("similarity_route", "write_concept")
workflow.add_edge("write_concept", END)

# Compile Graph
applet_pipeline = workflow.compile()

def run_pipeline(raw_transcript: str, user_id: Any, interview_id: Any) -> Dict[str, Any]:
    """
    Executes the compiled LangGraph pipeline for user transcript analysis.
    """
    initial_state = {
        "raw_transcript": raw_transcript,
        "user_id": user_id,
        "interview_id": interview_id,
        "discussion_points": [],
        "pain_points": [],
        "quotes": [],
        "summary": "",
        "sentiment": "neutral",
        "embeddings": [],
        "matched_concepts": []
    }
    
    logger.info(f"Initiating LangGraph pipeline run for interview ID: {interview_id}...")
    result_state = applet_pipeline.invoke(initial_state)
    logger.info("LangGraph pipeline execution completed.")
    return result_state
