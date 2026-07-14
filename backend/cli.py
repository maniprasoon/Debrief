import argparse
import sys
import os
import json
import uuid
from typing import List

# Add backend directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.pipeline.graph import run_pipeline
from app.db.session import SessionLocal, Base, engine
from app.db.models.user import User
from app.db.models.interview import Interview
from app.db.models.concept import Concept
from app.db.models.concept_link import ConceptLink

# Sample Transcript
DEFAULT_TRANSCRIPT = """
Interviewer: Hi Alex, thanks for taking the time today. Can you describe how you currently manage customer insights?
Alex: Honestly, it is a huge pain. We have customer interviews scattered across Zoom recordings, emails, and Notion. We are using five different spreadsheets to track what customers are requesting. It feels like we are literally paying an export tax on our time. Every week I have to manually export raw rows and compile summaries.
Interviewer: And what about sharing these with your technical team?
Alex: Whenever I try to present this to technical stakeholders, they just tune out. The graph of charts is too dense and there's zero narrative. We need a way to link everything visually and present it as a cohesive knowledge map.
"""

def main():
    parser = argparse.ArgumentParser(description="Debrief AI Pipeline CLI Runner")
    parser.add_argument(
        "--transcript", 
        type=str, 
        default=DEFAULT_TRANSCRIPT,
        help="The raw text transcript to run through the AI pipeline"
    )
    parser.add_argument(
        "--email", 
        type=str, 
        default="cli-demo@debrief.ai",
        help="The user email to simulate/run under"
    )
    
    args = parser.parse_args()
    
    print("=" * 60)
    print("           DEBRIEF AI SEMANTIC PIPELINE RUNNER")
    print("=" * 60)
    
    # Check if Groq API Key is present
    from app.config import settings
    if not settings.GROQ_API_KEY:
        print("\n[WARNING] GROQ_API_KEY environment variable is not defined.")
        print("Please configure your .env file. The run will continue but may fail if Groq is queried.\n")
        
    print("Initializing Database...")
    db = SessionLocal()
    
    try:
        # Create or fetch simulation user
        user = db.query(User).filter(User.email == args.email).first()
        if not user:
            print(f"Creating a simulated workspace user: {args.email}")
            user = User(
                email=args.email,
                hashed_password="cli-hash-dummy-password",
                plan="pro",  # pro plan so they aren't limited in concepts
                subscription_status="active"
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            
        # Create an Interview
        print("Creating Interview Transcript entry in database...")
        interview = Interview(
            user_id=user.id,
            title="CLI Simulated Synthesis Run",
            raw_transcript=args.transcript,
            status="processing"
        )
        db.add(interview)
        db.commit()
        db.refresh(interview)
        
        print(f"Interview ID generated: {interview.id}")
        print("Running LangGraph Core Pipeline...")
        print("-" * 60)
        
        # Invoke Pipeline
        result_state = run_pipeline(
            raw_transcript=interview.raw_transcript,
            user_id=user.id,
            interview_id=interview.id
        )
        
        # Mark interview completed
        interview.status = "completed"
        db.add(interview)
        db.commit()
        
        print("\n" + "=" * 60)
        print("                 PIPELINE RUN RESULTS")
        print("=" * 60)
        
        # 1. Extracted Pain Points
        print("\n1. EXTRACTED PAIN POINTS:")
        pain_points = result_state.get("pain_points", [])
        if not pain_points:
            print("   None detected.")
        for idx, pp in enumerate(pain_points):
            print(f"   [{idx + 1}] Text: {pp.get('text')}")
            print(f"       Quote: \"{pp.get('quote')}\"")
            print(f"       Speaker: {pp.get('speaker_hint')}")
            
        # 2. Similarity Scores & Matches
        print("\n2. SEMANTIC SIMILARITY ROUTING:")
        matched_concepts = result_state.get("matched_concepts", [])
        for idx, match in enumerate(matched_concepts):
            action = match.get("action")
            score = match.get("score", 0.0)
            pp_text = match.get("pain_point", {}).get("text", "")
            
            print(f"   [{idx + 1}] Pain Point Text: '{pp_text[:40]}...'")
            print(f"       Action Selected: {action.upper()}")
            print(f"       Similarity Score: {score:.4f}")
            if action == "reuse":
                print(f"       Matched Concept ID: {match.get('concept_id')} ('{match.get('concept_title')}')")
                
        # 3. Concepts Summary
        print("\n3. CURRENT SAVED CONCEPTS IN DB:")
        concepts = db.query(Concept).filter(Concept.user_id == user.id).all()
        if not concepts:
            print("   No concepts stored.")
        for idx, concept in enumerate(concepts):
            links_count = db.query(ConceptLink).filter(ConceptLink.concept_id == concept.id).count()
            print(f"   [{idx + 1}] Title: '{concept.title}' ({concept.type.upper()})")
            print(f"       Mentions: {links_count} support link(s)")
            
        print("\n" + "=" * 60)
        print("Pipeline Synthesis Run complete! Saved cleanly to database.")
        print("=" * 60)
        
    except Exception as e:
        db.rollback()
        print(f"\n[ERROR] Pipeline Run Failed: {e}", file=sys.stderr)
        sys.exit(1)
    finally:
        db.close()

if __name__ == "__main__":
    main()
