// lib/auth.ts
// Auth.js v5 (NextAuth) configuration
// Providers: Credentials (email/password) + Google OAuth

import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";

// ─── Validation schema for credentials ────────────────────────────────────────
const credentialsSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(8),
});

// ─── Auth.js config ────────────────────────────────────────────────────────────
export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(db),

  providers: [
    // Google OAuth
    Google({
      clientId:     process.env.AUTH_GOOGLE_ID ?? "",
      clientSecret: process.env.AUTH_GOOGLE_SECRET ?? "",
    }),

    // Email + Password
    Credentials({
      name: "credentials",
      credentials: {
        email:    { label: "Email",    type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // Validate input shape
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        // Find user
        const user = await db.user.findUnique({
          where: { email },
        });
        if (!user || !user.password) return null;

        // Verify password
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) return null;

        return {
          id:    user.id,
          email: user.email,
          name:  user.name,
          image: user.image,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt", // Use JWT for credentials provider
  },

  callbacks: {
    // Add user ID to JWT token
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },

    // Expose user ID in session
    async session({ session, token }) {
      if (token.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },

  events: {
    // Auto-create user resources when signing in with OAuth
    async createUser({ user }) {
      if (!user.id) return;

      await db.$transaction([
        db.pet.upsert({
          where:  { userId: user.id },
          update: {},
          create: { userId: user.id, petId: 1, name: "Minty" },
        }),
        db.economy.upsert({
          where:  { userId: user.id },
          update: {},
          create: { userId: user.id },
        }),
        db.subscription.upsert({
          where:  { userId: user.id },
          update: {},
          create: { userId: user.id },
        }),
        db.dailyGoal.upsert({
          where:  { userId: user.id },
          update: {},
          create: { userId: user.id },
        }),
      ]);
    },
  },

  pages: {
    signIn:      "/login",
    error:       "/login",
    newUser:     "/onboarding",
  },
});
