import { mutation, query } from './_generated/server'
import { v } from 'convex/values'
import { requireSecret, withinTrackingLimit } from './guard'

export const record = mutation({
  args: {
    secret: v.string(),
    path: v.string(),
    ipHash: v.string(),
    ipPrefix: v.string(),
    userAgent: v.optional(v.string()),
    referer: v.optional(v.string()),
    country: v.optional(v.string()),
    city: v.optional(v.string()),
    sessionId: v.optional(v.string()),
  },
  handler: async (ctx, { secret, ...visit }) => {
    requireSecret(secret)
    if (!(await withinTrackingLimit(ctx, visit.ipHash))) return
    await ctx.db.insert('visitors', { ...visit, timestamp: Date.now() })
  },
})

export const recent = query({
  args: { secret: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, { secret, limit }) => {
    requireSecret(secret)
    return await ctx.db
      .query('visitors')
      .withIndex('by_timestamp')
      .order('desc')
      .take(Math.min(limit ?? 200, 1000))
  },
})

export const pathStats = query({
  args: { secret: v.string(), sinceMs: v.optional(v.number()) },
  handler: async (ctx, { secret, sinceMs }) => {
    requireSecret(secret)
    const cutoff = sinceMs ?? Date.now() - 1000 * 60 * 60 * 24 * 30
    const rows = await ctx.db
      .query('visitors')
      .withIndex('by_timestamp', (q) => q.gte('timestamp', cutoff))
      .collect()
    const totals: Record<string, { views: number; unique: Set<string> }> = {}
    for (const r of rows) {
      const slot = (totals[r.path] = totals[r.path] ?? { views: 0, unique: new Set() })
      slot.views += 1
      slot.unique.add(r.ipHash)
    }
    return Object.entries(totals)
      .map(([path, { views, unique }]) => ({ path, views, uniqueVisitors: unique.size }))
      .sort((a, b) => b.views - a.views)
  },
})

export const summary = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    requireSecret(secret)
    const dayMs = 1000 * 60 * 60 * 24
    const now = Date.now()
    const last24 = await ctx.db
      .query('visitors')
      .withIndex('by_timestamp', (q) => q.gte('timestamp', now - dayMs))
      .collect()
    const last7 = await ctx.db
      .query('visitors')
      .withIndex('by_timestamp', (q) => q.gte('timestamp', now - 7 * dayMs))
      .collect()
    const last30 = await ctx.db
      .query('visitors')
      .withIndex('by_timestamp', (q) => q.gte('timestamp', now - 30 * dayMs))
      .collect()
    return {
      last24: { views: last24.length, unique: new Set(last24.map((r) => r.ipHash)).size },
      last7: { views: last7.length, unique: new Set(last7.map((r) => r.ipHash)).size },
      last30: { views: last30.length, unique: new Set(last30.map((r) => r.ipHash)).size },
    }
  },
})

export const byPath = query({
  args: { secret: v.string(), path: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, { secret, path, limit }) => {
    requireSecret(secret)
    return await ctx.db
      .query('visitors')
      .withIndex('by_path', (q) => q.eq('path', path))
      .order('desc')
      .take(Math.min(limit ?? 200, 1000))
  },
})
