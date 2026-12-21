import { mutation, query } from './_generated/server'
import { v } from 'convex/values'
import { requireSecret } from './guard'

export const record = mutation({
  args: {
    secret: v.string(),
    to: v.string(),
    subject: v.string(),
    body: v.string(),
    success: v.boolean(),
    error: v.optional(v.string()),
    audienceSize: v.optional(v.number()),
    sentBy: v.optional(v.string()),
  },
  handler: async (ctx, { secret, ...email }) => {
    requireSecret(secret)
    await ctx.db.insert('emails', { ...email, sentAt: Date.now() })
  },
})

export const recent = query({
  args: { secret: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, { secret, limit }) => {
    requireSecret(secret)
    return await ctx.db
      .query('emails')
      .withIndex('by_sentAt')
      .order('desc')
      .take(Math.min(limit ?? 50, 500))
  },
})
