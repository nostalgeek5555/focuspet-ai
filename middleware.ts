// middleware.ts (root of project)
// Protects all /app/* routes — redirects unauthenticated users to /login
// Runs at the edge (fast, no DB calls here)

export { auth as middleware } from "@/lib/auth";

export const config = {
  matcher: [
    /*
     * Match all paths EXCEPT:
     * - / (landing page, public)
     * - /login, /register (auth pages)
     * - /api/auth/* (Auth.js API routes)
     * - /api/stripe/* (Stripe webhooks — validated by STRIPE_WEBHOOK_SECRET, not session)
     * - /_next/* (Next.js internals)
     * - /favicon.ico, /public files
     */
    "/((?!$|login|register|api/auth|api/stripe|_next|favicon|public|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
