import { internalMutation, mutation } from './_generated/server'
import { v } from 'convex/values'
import { requireSecret, withinLoginLimit } from './guard'

export const allowLogin = mutation({
  args: { secret: v.string(), ipHash: v.string() },
  handler: async (ctx, { secret, ipHash }) => {
    requireSecret(secret)
    return await withinLoginLimit(ctx, ipHash)
  },
})

/** Run by convex/crons.ts, so that no code made from an IP address stays longer than needed. */
export const deleteExpired = internalMutation({
  args: {},
  handler: async (ctx) => {
    const expired = await ctx.db
      .query('rateLimits')
      .withIndex('by_resetAt', (q) => q.lt('resetAt', Date.now()))
      .take(2000)
    for (const row of expired) await ctx.db.delete(row._id)
  },
})
