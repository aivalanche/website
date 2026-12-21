import { mutation, query } from './_generated/server'
import { v } from 'convex/values'
import { requireSecret, withinFormLimit } from './guard'

/** Returns false if there were too many signups and nothing was stored. */
export const add = mutation({
  args: {
    secret: v.string(),
    ipHash: v.string(),
    email: v.string(),
    locale: v.optional(v.string()),
    source: v.optional(v.string()),
  },
  handler: async (ctx, { secret, ipHash, email, locale, source }) => {
    requireSecret(secret)
    if (!(await withinFormLimit(ctx, 'waitlist', ipHash))) return false
    const existing = await ctx.db
      .query('waitlist')
      .withIndex('by_email', (q) => q.eq('email', email))
      .first()
    if (!existing) {
      await ctx.db.insert('waitlist', { email, locale, source: source ?? 'landing-page', timestamp: Date.now() })
    }
    return true
  },
})

export const list = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    requireSecret(secret)
    return await ctx.db.query('waitlist').order('desc').collect()
  },
})

export const count = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    requireSecret(secret)
    return (await ctx.db.query('waitlist').collect()).length
  },
})
