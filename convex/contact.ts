import { query } from './_generated/server'
import { v } from 'convex/values'
import { requireSecret } from './guard'

/** Messages from the former contact form. */
export const list = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    requireSecret(secret)
    return await ctx.db.query('contactSubmissions').withIndex('by_timestamp').order('desc').collect()
  },
})
