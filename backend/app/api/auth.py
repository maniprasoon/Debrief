import logging
from fastapi import APIRouter, Depends, HTTPException, status, Response, Request
from sqlalchemy.orm import Session
from datetime import timedelta
from uuid import UUID
from typing import Optional
from app.db.session import get_db
from app.db.models.user import User
from app.schemas.auth import UserRegister, UserLogin, UserOut, Token, UserUpdate
from app.services.auth import get_password_hash, verify_password, create_access_token
from app.middleware.auth import get_current_user

logger = logging.getLogger("debrief.api.auth")
router = APIRouter(prefix="/auth", tags=["auth"])

def seed_demo_data(user_id: UUID, db: Session):
    # Check if user already has interviews
    from app.db.models.interview import Interview
    from app.db.models.concept import Concept
    from app.db.models.concept_link import ConceptLink
    
    count = db.query(Interview).filter(Interview.user_id == user_id).count()
    if count > 0:
        return
        
    logger.info(f"Seeding demo workspace data for user {user_id}...")
    
    # Create Interviews
    int1 = Interview(
        user_id=user_id,
        title="Acme Analytics PM: Tooling Frustrations",
        interviewee="Sarah Jenkins",
        company="Acme Analytics",
        date="2026-06-28",
        duration="42 min",
        interview_type="1-on-1 interview",
        interviewer_name="Alex Rivera",
        summary="Sarah highlighted major friction around sharing customer feedback with engineers. She describes a 'manual tax' of exporting CSV files from Intercom and copy-pasting key quotes into Jira tickets, costing her 3 hours every week.",
        sentiment="constructive",
        status="completed",
        raw_transcript="Alex: Hi Sarah, thanks for joining today. Can you describe your primary workflow frustrations?\nSarah: Definitely. Right now, sharing customer feedback with our engineering team is highly manual. I have to export CSV files from Intercom, sift through them, and copy-paste quotes into Jira tickets. It takes me about 3 hours every week. It's a manual tax we shouldn't be paying."
    )
    
    int2 = Interview(
        user_id=user_id,
        title="Synapse Design System: Component Alignment",
        interviewee="Marcus Vance",
        company="SynapseLabs",
        date="2026-07-02",
        duration="35 min",
        interview_type="1-on-1 interview",
        interviewer_name="Alex Rivera",
        summary="Marcus discussed Figma-to-code translation gaps and how a lack of component parity creates design system drift, adding 2 days to every release cycle.",
        sentiment="positive",
        status="completed",
        raw_transcript="Alex: Marcus, let's talk about the design-to-code handoff.\nMarcus: It's always a challenge. We have great components in Figma, but the coded component library has drifted. Lack of component parity is a major gap. When we translate design mockups to React, engineers have to rewrite styles, adding 2 days of friction to every release cycle."
    )
    
    int3 = Interview(
        user_id=user_id,
        title="NexusTech CRM: Scaling Latency",
        interviewee="Elena Rostova",
        company="NexusTech",
        date="2026-07-05",
        duration="28 min",
        interview_type="1-on-1 interview",
        interviewer_name="Alex Rivera",
        summary="Elena reported dashboard loading latency and query bottlenecks when loading customer profiles under high concurrently connected active users.",
        sentiment="constructive",
        status="completed",
        raw_transcript="Alex: Elena, how is the CRM performance scaling?\nElena: The database query latency is growing. When we have high concurrent users, the dashboard takes 8 seconds to load. We need database optimization and query caching. Our active users get frustrated waiting."
    )
    
    db.add_all([int1, int2, int3])
    db.commit()
    db.refresh(int1)
    db.refresh(int2)
    db.refresh(int3)
    
    # Create Concepts
    c1 = Concept(
        user_id=user_id,
        type="pain_point",
        title="Manual Export Tax",
        frontmatter={"category": "friction", "mention_count": 1},
        body_markdown="# Manual Export Tax\n\nProduct managers spend up to 3 hours per week exporting CSV reports and copy-pasting quotes.",
        embedding=[0.05] * 384
    )
    
    c2 = Concept(
        user_id=user_id,
        type="pain_point",
        title="Figma-to-Code Translation Gap",
        frontmatter={"category": "friction", "mention_count": 1},
        body_markdown="# Figma-to-Code Translation Gap\n\nLack of design system component parity adds significant handoff overhead and release latency.",
        embedding=[-0.02] * 384
    )
    
    c3 = Concept(
        user_id=user_id,
        type="feature_request",
        title="Database Query Optimization",
        frontmatter={"category": "feature_request", "mention_count": 1},
        body_markdown="# Database Query Optimization\n\nCustomers require query caching and database tuning to lower page loading bottlenecks.",
        embedding=[0.01] * 384
    )
    
    db.add_all([c1, c2, c3])
    db.commit()
    db.refresh(c1)
    db.refresh(c2)
    db.refresh(c3)
    
    # Create Concept Links
    l1 = ConceptLink(interview_id=int1.id, concept_id=c1.id, quote="I have to export CSV files from Intercom, sift through them, and copy-paste quotes into Jira tickets.", quote_index=0)
    l2 = ConceptLink(interview_id=int2.id, concept_id=c2.id, quote="Lack of component parity is a major gap. When we translate design mockups to React, engineers have to rewrite styles.", quote_index=0)
    l3 = ConceptLink(interview_id=int3.id, concept_id=c3.id, quote="The database query latency is growing. When we have high concurrent users, the dashboard takes 8 seconds to load.", quote_index=0)
    
    db.add_all([l1, l2, l3])
    db.commit()
    logger.info("Demo workspace data seeded successfully.")

@router.post("/signup", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def signup(user_in: UserRegister, response: Response, db: Session = Depends(get_db)):
    """
    Sign up a new user and set the httpOnly session cookie.
    """
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_in.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email already exists."
        )
        
    # Create new user
    hashed_password = get_password_hash(user_in.password)
    new_user = User(
        email=user_in.email,
        hashed_password=hashed_password,
        name=user_in.name or user_in.email.split('@')[0],
        role="Solo Founder",
        company="My Workspace",
        plan="free",
        subscription_status="active"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # If they sign up with the demo email, seed it immediately
    if new_user.email == "demo@debrief.ai":
        new_user.plan = "pro"
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        seed_demo_data(new_user.id, db)
        
    # Generate token
    access_token = create_access_token(data={"sub": str(new_user.id)})
    
    # Set httpOnly cookie
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        max_age=60 * 24 * 7,  # 7 days
        samesite="lax",
        secure=False
    )
    
    return new_user

@router.post("/login", response_model=UserOut)
def login(user_in: UserLogin, response: Response, db: Session = Depends(get_db)):
    """
    Log in an existing user and set the httpOnly session cookie.
    """
    # Auto-create the demo user if they don't exist yet
    if user_in.email == "demo@debrief.ai":
        demo_user = db.query(User).filter(User.email == "demo@debrief.ai").first()
        if not demo_user:
            hashed = get_password_hash("demo123")
            demo_user = User(
                email="demo@debrief.ai",
                hashed_password=hashed,
                name="Demo Explorer",
                role="Lead Product Researcher",
                company="Acme Corp",
                plan="pro",
                subscription_status="active"
            )
            db.add(demo_user)
            db.commit()
            db.refresh(demo_user)
            seed_demo_data(demo_user.id, db)
            
    user = db.query(User).filter(User.email == user_in.email).first()
    if not user or not verify_password(user_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )
        
    # If they are logging in as demo, make sure the seed data is populated
    if user.email == "demo@debrief.ai":
        seed_demo_data(user.id, db)
        
    # Generate token
    access_token = create_access_token(data={"sub": str(user.id)})
    
    # Set httpOnly cookie
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        max_age=60 * 24 * 7,  # 7 days
        samesite="lax",
        secure=False
    )
    
    return user

@router.post("/logout")
def logout(response: Response):
    """
    Log out user by clearing the authentication cookie.
    """
    response.delete_cookie(key="access_token")
    return {"status": "success", "detail": "Successfully logged out."}

@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    """
    Get current active user's details.
    """
    return current_user

@router.post("/update", response_model=UserOut)
def update_profile(
    user_in: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Update current user's profile details.
    """
    if user_in.name is not None:
        current_user.name = user_in.name
    if user_in.role is not None:
        current_user.role = user_in.role
    if user_in.company is not None:
        current_user.company = user_in.company
    if user_in.gender is not None:
        current_user.gender = user_in.gender
    if user_in.dob is not None:
        current_user.dob = user_in.dob
    if user_in.avatar is not None:
        current_user.avatar = user_in.avatar
    if user_in.weekly_digest is not None:
        current_user.weekly_digest = user_in.weekly_digest
    if user_in.workspace_activity is not None:
        current_user.workspace_activity = user_in.workspace_activity
    if user_in.realtime_alerts is not None:
        current_user.realtime_alerts = user_in.realtime_alerts
        
    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return current_user
