# FocusPet Full Codebase Audit — Design Spec

**Date:** 2026-05-14
**Scope:** Full codebase review, bug fix, and refactor
**Environment:** Pure dev (no production users)
**Goal:** Both ship-ready (bugs fixed) and code quality (maintainability improved)

---

## Approach

Triage-first: parallel audit of all 8 zones → severity-ranked master issue list → fix in priority order. No fixes land before the full triage is complete.

---

## Audit Zones

| Zone | Files | Focus |
|------|-------|-------|
| DB | `prisma/schema.prisma`, `prisma/seed.ts` | Missing indexes, bad constraints, enum gaps, relation integrity |
| Lib | `lib/*.ts` | Logic correctness, edge cases, security (auth, AI key exposure) |
| Types | `types/index.ts` | Accuracy vs schema, missing types, `any` usage |
| Actions | `actions/*.ts` | Auth checks, Zod validation, transaction safety, error returns |
| API Routes | `app/api/**` | Input validation, auth guards, error handling, AI prompt injection risk |
| Stores | `store/*.ts` | Optimistic update correctness, hydration bugs, stale state |
| Hooks | `hooks/useTimer.ts` | Timer accuracy, cleanup leaks, edge cases |
| UI | `app/(app)/**`, `components/**` | Missing loading/error states, hardcoded values, a11y, broken links |

---

## Severity System

| Level | Symbol | Meaning |
|-------|--------|---------|
| Critical | 🔴 | Breaks core flow or security hole |
| High | 🟠 | Functional bug, missing guard, data loss risk |
| Medium | 🟡 | Edge case unhandled, minor bug, bad UX |
| Refactor | 🔵 | Quality, DRY, type safety, pattern consistency |

**Fix order:** 🔴 → 🟠 → 🟡 → 🔵

---

## Execution Plan

1. **Audit phase** — parallel sub-agents cover all 8 zones simultaneously
2. **Merge** — findings combined into single master issue list, sorted by severity
3. **Fix phase** — one fix commit per zone, in severity order
4. **Verification** — `tsc --noEmit` and `next lint` must pass after all fixes

---

## Deliverables

- Master issue list with `file:line` references and severity tags
- Fix commits (one per zone, normal code, no partial fixes)
- `tsc --noEmit` passes
- `next lint` passes
- Summary of changes + any deferred items

---

## Constraints

- No new features
- No scope creep beyond bugs and quality
- Each fix must be complete — no half-implementations
