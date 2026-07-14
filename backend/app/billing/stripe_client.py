import stripe
import logging
from typing import Optional
from app.config import settings

logger = logging.getLogger("debrief.billing.stripe")

class StripeClient:
    _stripe_initialized = False

    @classmethod
    def init_stripe(cls):
        """Lazy initialization of the Stripe API key."""
        if not cls._stripe_initialized:
            key = settings.STRIPE_SECRET_KEY
            if not key:
                logger.warning("STRIPE_SECRET_KEY is missing from configuration.")
            stripe.api_key = key
            cls._stripe_initialized = True

    @classmethod
    def create_checkout_session(cls, user_id: str, user_email: str) -> Optional[str]:
        """
        Creates a Stripe Checkout Session for upgrading to Synthesizer Pro in INR.
        """
        cls.init_stripe()
        try:
            session = stripe.checkout.Session.create(
                payment_method_types=["card"],
                line_items=[
                    {
                        "price": settings.STRIPE_PRICE_ID_PRO,
                        "quantity": 1,
                    }
                ],
                mode="subscription",
                customer_email=user_email,
                client_reference_id=str(user_id),
                success_url=f"{settings.FRONTEND_URL}/billing?session_id={{CHECKOUT_SESSION_ID}}&success=true",
                cancel_url=f"{settings.FRONTEND_URL}/pricing?cancelled=true",
                metadata={"user_id": str(user_id)},
            )
            return session.url
        except Exception as e:
            logger.error(f"Error creating Stripe checkout session: {e}")
            raise e

    @classmethod
    def cancel_subscription(cls, subscription_id: str) -> bool:
        """
        Cancels an active Stripe subscription immediately.
        """
        cls.init_stripe()
        try:
            stripe.Subscription.delete(subscription_id)
            logger.info(f"Subscription {subscription_id} successfully cancelled via Stripe.")
            return True
        except Exception as e:
            logger.error(f"Error cancelling subscription {subscription_id}: {e}")
            raise e
