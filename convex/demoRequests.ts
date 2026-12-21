import { mutation, query } from './_generated/server'
import { v } from 'convex/values'
import { requireSecret, withinFormLimit } from './guard'

/** Returns false if there were too many requests and nothing was stored. */
export const add = mutation({
  args: {
    secret: v.string(),
    ipHash: v.string(),
    name: v.string(),
    companyName: v.string(),
    contactNumber: v.string(),
    email: v.string(),
    message: v.string(),
  },
  handler: async (ctx, { secret, ipHash, ...request }) => {
    requireSecret(secret)
    if (!(await withinFormLimit(ctx, 'demo', ipHash))) return false
    await ctx.db.insert('demoRequests', { ...request, timestamp: Date.now() })
    return true
  },
})

export const list = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    requireSecret(secret)
    return await ctx.db.query('demoRequests').withIndex('by_timestamp').order('desc').collect()
  },
})
