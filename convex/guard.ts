import { MutationCtx } from './_generated/server'

const MINUTE = 60 * 1000
const FORM_WINDOW = 60 * MINUTE
const MAX_FORMS_PER_IP = 5
// Holds even when one sender uses many addresses. Real demand is far below it.
const MAX_FORMS_IN_TOTAL = 40

/**
 * Convex functions are callable by anyone who knows the deployment URL. Every
 * public function here must call this first, so only our own server gets through.
 */
export function requireSecret(secret: string) {
  const expected = process.env.EVALUATION_SECRET
  if (!expected || expected.length < 32) throw new Error('EVALUATION_SECRET is not set on this Convex deployment.')
  if (secret !== expected) throw new Error('Unauthorized')
}

/** Counts one use of `key`. Returns false once it was used `max` times within the window. */
async function withinLimit(ctx: MutationCtx, key: string, max: number, windowMs: number) {
  const now = Date.now()
  const row = await ctx.db
    .query('rateLimits')
    .withIndex('by_key', (q) => q.eq('key', key))
    .first()
  if (!row) {
    await ctx.db.insert('rateLimits', { key, count: 1, resetAt: now + windowMs })
    return true
  }
  if (now >= row.resetAt) {
    await ctx.db.patch(row._id, { count: 1, resetAt: now + windowMs })
    return true
  }
  if (row.count >= max) return false
  await ctx.db.patch(row._id, { count: row.count + 1 })
  return true
}

export const withinTotalFormLimit = (ctx: MutationCtx, form: string) =>
  withinLimit(ctx, `${form}:total`, MAX_FORMS_IN_TOTAL, FORM_WINDOW)

/** The limit for a public form that sends email. */
export async function withinFormLimit(ctx: MutationCtx, form: string, ipHash: string) {
  return (
    (await withinLimit(ctx, `${form}:${ipHash}`, MAX_FORMS_PER_IP, FORM_WINDOW)) &&
    (await withinTotalFormLimit(ctx, form))
  )
}

export const withinLoginLimit = (ctx: MutationCtx, ipHash: string) =>
  withinLimit(ctx, `login:${ipHash}`, 10, 15 * MINUTE)

export const withinTrackingLimit = (ctx: MutationCtx, ipHash: string) =>
  withinLimit(ctx, `track:${ipHash}`, 300, 10 * MINUTE)
