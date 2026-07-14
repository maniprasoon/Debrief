import logging
import stripe
from fastapi import APIRouter, Depends, HTTPException, Request, Response, Header, status
from sqlalchemy.orm import Session
from datetime import datetime
from uuid import UUID
from app.db.session import get_db
from app.db.models.user import User
from app.db.models.usage_log import UsageLog
from app.db.models.concept import Concept
from app.billing.stripe_client import StripeClient
from app.middleware.auth import get_current_user
from app.config import settings

logger = logging.getLogger("debrief.api.billing")
router = APIRouter(prefix="/billing", tags=["billing"])

@router.get("/status")
def get_billing_status(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retrieve user subscription active details, current period end, and limits.
    """
    concept_count = db.query(Concept).filter(Concept.user_id == current_user.id).count()
    
    # Get today's logs count
    from datetime import date
    today = date.today()
    usage = db.query(UsageLog).filter(UsageLog.user_id == current_user.id, UsageLog.day == today).first()
    uploads_today = usage.count if usage else 0
    
    return {
        "plan": current_user.plan,  # "free" or "pro"
        "subscription_status": current_user.subscription_status,
        "current_period_end": current_user.current_period_end,
        "stripe_customer_id": current_user.stripe_customer_id,
        "stripe_subscription_id": current_user.stripe_subscription_id,
        "limits": {
            "max_uploads_per_day": "Unlimited" if current_user.plan == "pro" else 3,
            "max_concepts": "Unlimited" if current_user.plan == "pro" else 5,
            "uploads_today": uploads_today,
            "concepts_created": concept_count
        }
    }

@router.post("/checkout")
def create_checkout(
    current_user = Depends(get_current_user)
):
    """
    Generate a Stripe Checkout Session link to upgrade user's workspace to Synthesizer Pro.
    """
    try:
        checkout_url = StripeClient.create_checkout_session(
            user_id=str(current_user.id),
            user_email=current_user.email
        )
        return {"checkout_url": checkout_url}
    except Exception as e:
        logger.error(f"Failed to generate checkout session: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Stripe setup failed: {e}"
        )

@router.post("/upgrade")
def upgrade_subscription(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Demo-only upgrade endpoint to activate Pro locally for the current user.
    """
    current_user.plan = "pro"
    current_user.subscription_status = "active"
    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return {"status": "success", "plan": current_user.plan}

@router.post("/cancel")
def cancel_subscription(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Cancel current Synthesizer Pro subscription immediately and return workspace to Free tier.
    """
    if not current_user.stripe_subscription_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No active subscription found to cancel."
        )
        
    try:
        StripeClient.cancel_subscription(current_user.stripe_subscription_id)
        
        # Reset local DB settings
        current_user.plan = "free"
        current_user.subscription_status = "canceled"
        db.add(current_user)
        db.commit()
        db.refresh(current_user)
        
        return {"status": "success", "detail": "Subscription successfully cancelled."}
    except Exception as e:
        logger.error(f"Subscription cancellation failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Stripe cancellation request failed: {e}"
        )

@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    stripe_signature: str = Header(None, alias="stripe-signature"),
    db: Session = Depends(get_db)
):
    """
    Webhook endpoints to process Stripe subscription lifecycles.
    Handles checkout session completed and subscription removals.
    """
    payload = await request.body()
    
    # Initialize Stripe key
    StripeClient.init_stripe()
    
    # 1. Verify Stripe Webhook Signature
    try:
        if settings.STRIPE_WEBHOOK_SECRET and stripe_signature:
            event = stripe.Webhook.construct_event(
                payload, stripe_signature, settings.STRIPE_WEBHOOK_SECRET
            )
        else:
            # Fallback for dev testing environments
            logger.warning("Stripe Webhook Signature verification bypassed. Using insecure parsing.")
            import json
            event_data = json.loads(payload.decode("utf-8"))
            event = stripe.Event.construct_from(event_data, stripe.api_key)
    except Exception as e:
        logger.error(f"Stripe signature verification failed: {e}")
        return Response(content=f"Signature verification failed: {e}", status_code=status.HTTP_400_BAD_REQUEST)
        
    # 2. Extract Event data and process
    event_type = event["type"]
    event_data = event["data"]["object"]
    
    logger.info(f"Processing Stripe Webhook Event: {event_type}")
    
    try:
        if event_type == "checkout.session.completed":
            user_id_str = event_data.get("client_reference_id")
            customer_id = event_data.get("customer")
            subscription_id = event_data.get("subscription")
            
            if user_id_str:
                user = db.query(User).filter(User.id == UUID(user_id_str)).first()
                if user:
                    user.stripe_customer_id = customer_id
                    user.stripe_subscription_id = subscription_id
                    user.plan = "pro"
                    user.subscription_status = "active"
                    
                    # Fetch subscription period if possible
                    try:
                        sub = stripe.Subscription.retrieve(subscription_id)
                        user.current_period_end = datetime.utcfromtimestamp(sub.current_period_end)
                    except Exception:
                        pass
                        
                    db.add(user)
                    db.commit()
                    logger.info(f"User {user_id_str} upgraded to Synthesizer Pro successfully.")
                    
        elif event_type in ["customer.subscription.deleted", "customer.subscription.updated"]:
            subscription_id = event_data.get("id")
            status = event_data.get("status")
            
            user = db.query(User).filter(User.stripe_subscription_id == subscription_id).first()
            if user:
                if status == "canceled" or status == "unpaid":
                    user.plan = "free"
                    user.subscription_status = "canceled"
                else:
                    user.subscription_status = status
                    
                period_end = event_data.get("current_period_end")
                if period_end:
                    user.current_period_end = datetime.utcfromtimestamp(period_end)
                    
                db.add(user)
                db.commit()
                logger.info(f"User subscription {subscription_id} status updated to: {status}")
                
        return {"status": "success"}
    except Exception as e:
        db.rollback()
        logger.error(f"Error handling Stripe webhook: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Webhook execution failure: {e}"
        )
