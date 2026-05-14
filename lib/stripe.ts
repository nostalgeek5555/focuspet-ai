// lib/stripe.ts
// Stripe integration — DISABLED by default
// To enable: set STRIPE_ENABLED=true in .env
//
// Setup steps (when ready):
// 1. npm install stripe @stripe/stripe-js
// 2. Create products in Stripe dashboard
// 3. Copy price IDs to .env
// 4. Set STRIPE_ENABLED=true

import Stripe from "stripe";

export const STRIPE_ENABLED = process.env.STRIPE_ENABLED === "true";

// Stripe client — only instantiated if enabled
let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!STRIPE_ENABLED) {
    throw new Error("Stripe is not enabled. Set STRIPE_ENABLED=true in .env");
  }
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not configured");
  if (!_stripe) {
    _stripe = new Stripe(key, {
      apiVersion: "2024-06-20",
      typescript:  true,
    });
  }
  return _stripe;
}

// ─── Pricing config ────────────────────────────────────────────────────────────
export const PLANS = {
  FREE: {
    id:     "free",
    name:   "Free",
    price:  0,
    priceId: null,
  },
  MONTHLY: {
    id:     "monthly",
    name:   "Premium Monthly",
    price:  35_000, // IDR — display only
    priceId: process.env.STRIPE_PRICE_MONTHLY ?? null,
    interval: "month" as const,
  },
  ANNUAL: {
    id:     "annual",
    name:   "Premium Annual",
    price:  249_000, // IDR — display only
    priceId: process.env.STRIPE_PRICE_ANNUAL ?? null,
    interval: "year" as const,
  },
} as const;

export type PlanId = keyof typeof PLANS;

// ─── Create checkout session (use in server action when enabled) ───────────────
export async function createCheckoutSession(
  userId:     string,
  userEmail:  string,
  planId:     "MONTHLY" | "ANNUAL",
  returnUrl:  string
): Promise<{ url: string }> {
  const stripe = getStripe();
  const plan   = PLANS[planId];

  if (!plan.priceId) {
    throw new Error(`No price ID configured for plan: ${planId}`);
  }

  // Validate returnUrl against allowed origins
  const allowedOrigin = (process.env.NEXTAUTH_URL ?? process.env.AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
  if (!returnUrl.startsWith(allowedOrigin)) {
    throw new Error("Invalid returnUrl: does not match allowed origin");
  }

  const session = await stripe.checkout.sessions.create({
    mode:               "subscription",
    customer_email:     userEmail,
    line_items:         [{ price: plan.priceId, quantity: 1 }],
    success_url:        `${allowedOrigin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url:         `${allowedOrigin}/premium?canceled=true`,
    metadata:           { userId },
    subscription_data:  {
      trial_period_days: 7,
      metadata: { userId },
    },
  });

  return { url: session.url! };
}

// ─── Handle webhook events ─────────────────────────────────────────────────────
export function constructWebhookEvent(
  payload:   string | Buffer,
  signature: string
): Stripe.Event {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET is not configured");
  return stripe.webhooks.constructEvent(
    payload,
    signature,
    secret
  );
}
