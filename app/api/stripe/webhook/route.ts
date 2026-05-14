// app/api/stripe/webhook/route.ts
// Stripe webhook — only active when STRIPE_ENABLED=true
// Handles: checkout.session.completed, customer.subscription.deleted

import { headers } from "next/headers";
import { db } from "@/lib/db";
import { STRIPE_ENABLED, constructWebhookEvent } from "@/lib/stripe";

export async function POST(req: Request) {
  if (!STRIPE_ENABLED) {
    return new Response("Stripe is not enabled", { status: 200 });
  }

  const body      = await req.text();
  const signature = (await headers()).get("stripe-signature");

  if (!signature) {
    return new Response("Missing stripe-signature header", { status: 400 });
  }

  let event;
  try {
    event = constructWebhookEvent(body, signature);
  } catch (err) {
    console.error("[stripe/webhook] Signature verification failed:", err);
    return new Response("Webhook signature verification failed", { status: 400 });
  }

  try {
    switch (event.type) {
      // ── Payment succeeded — activate premium ─────────────────────────────
      case "checkout.session.completed": {
        const session = event.data.object as {
          metadata?: { userId?: string };
          customer?: string;
          subscription?: string;
        };
        const userId = session.metadata?.userId;
        if (!userId) break;

        await db.subscription.update({
          where: { userId },
          data: {
            plan:                  "PREMIUM_MONTHLY",
            status:                "ACTIVE",
            stripeCustomerId:      session.customer as string,
            stripeSubscriptionId:  session.subscription as string,
          },
        });
        console.log(`[stripe] Premium activated for user ${userId}`);
        break;
      }

      // ── Subscription renewed ──────────────────────────────────────────────
      case "invoice.payment_succeeded": {
        const invoice = event.data.object as {
          subscription?: string;
          lines?: { data?: Array<{ period?: { end?: number } }> };
        };
        const subId     = invoice.subscription as string;
        const periodEnd = invoice.lines?.data?.[0]?.period?.end;

        if (subId) {
          await db.subscription.updateMany({
            where: { stripeSubscriptionId: subId },
            data: {
              status: "ACTIVE",
              stripeCurrentPeriodEnd: periodEnd
                ? new Date(periodEnd * 1000)
                : undefined,
            },
          });
        }
        break;
      }

      // ── Subscription cancelled ────────────────────────────────────────────
      case "customer.subscription.deleted": {
        const sub   = event.data.object as { id: string };
        await db.subscription.updateMany({
          where: { stripeSubscriptionId: sub.id },
          data: {
            plan:   "FREE",
            status: "CANCELED",
          },
        });
        break;
      }

      default:
        // Unhandled event type — ignore
        break;
    }
  } catch (err) {
    console.error("[stripe/webhook] Handler error:", err);
    return new Response("Webhook handler error", { status: 500 });
  }

  return new Response(null, { status: 200 });
}
