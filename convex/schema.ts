import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export default defineSchema({
  // Beta waitlist signups from the home page form.
  waitlist: defineTable({
    email: v.string(),
    locale: v.optional(v.string()),
    source: v.optional(v.string()),
    timestamp: v.number(),
  }).index('by_email', ['email']),

  // /request-demo form submissions.
  demoRequests: defineTable({
    name: v.string(),
    companyName: v.string(),
    contactNumber: v.string(),
    email: v.string(),
    message: v.string(),
    timestamp: v.number(),
  }).index('by_timestamp', ['timestamp']),

  // /contact form submissions.
  contactSubmissions: defineTable({
    name: v.string(),
    email: v.string(),
    message: v.string(),
    subject: v.optional(v.string()),
    timestamp: v.number(),
  }).index('by_timestamp', ['timestamp']),

  // One row per page-view event. IP is hashed (sha-256 + salt) and we
  // store the /24 prefix separately so admins can spot patterns without
  // ever having the raw IP at rest.
  visitors: defineTable({
    path: v.string(),
    ipHash: v.string(),
    ipPrefix: v.string(),
    userAgent: v.optional(v.string()),
    referer: v.optional(v.string()),
    country: v.optional(v.string()),
    city: v.optional(v.string()),
    sessionId: v.optional(v.string()),
    timestamp: v.number(),
  })
    .index('by_path', ['path'])
    .index('by_timestamp', ['timestamp'])
    .index('by_session', ['sessionId']),

  // Click events for the heatmap. Coords are normalized 0..1.
  clicks: defineTable({
    path: v.string(),
    x: v.number(),
    y: v.number(),
    viewportWidth: v.number(),
    viewportHeight: v.number(),
    pageHeight: v.number(),
    sessionId: v.string(),
    timestamp: v.number(),
  })
    .index('by_path', ['path'])
    .index('by_timestamp', ['timestamp']),

  // How often one visitor used a form, the sign-in or the tracker recently.
  // See convex/guard.ts. Rows are deleted within hours of expiring.
  rateLimits: defineTable({
    key: v.string(),
    count: v.number(),
    resetAt: v.number(),
  })
    .index('by_key', ['key'])
    .index('by_resetAt', ['resetAt']),

  // Audit log of every email the admin tool sends.
  emails: defineTable({
    to: v.string(),
    subject: v.string(),
    body: v.string(),
    sentAt: v.number(),
    success: v.boolean(),
    error: v.optional(v.string()),
    audienceSize: v.optional(v.number()),
    sentBy: v.optional(v.string()),
  }).index('by_sentAt', ['sentAt']),

  // --- Evaluations (/request-evaluation) ---
  // Read and written only through convex/evaluations.ts.
  evaluationCompanies: defineTable({
    name: v.string(),
    nameKey: v.string(),
    website: v.string(),
    domain: v.string(),
    country: v.string(),
    size: v.optional(v.string()),
    commercialSince: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index('by_domain', ['domain'])
    .index('by_nameKey', ['nameKey']),

  // One two-week evaluation. Everyone attached to it shares its dates.
  evaluationTrials: defineTable({
    companyId: v.id('evaluationCompanies'),
    kind: v.union(v.literal('standard'), v.literal('additional')),
    licenses: v.number(),
    demoAt: v.optional(v.number()),
    demoCompletedAt: v.optional(v.number()),
    startedAt: v.optional(v.number()),
    expiresAt: v.optional(v.number()),
    createdAt: v.number(),
  }).index('by_company', ['companyId']),

  evaluationRegistrations: defineTable({
    firstName: v.string(),
    lastName: v.string(),
    email: v.string(),
    jobTitle: v.string(),
    department: v.string(),
    companyId: v.id('evaluationCompanies'),
    trialId: v.optional(v.id('evaluationTrials')),
    // Demo and trial statuses are derived from the trial, not stored here.
    decision: v.union(v.literal('received'), v.literal('pending'), v.literal('approved'), v.literal('rejected')),
    decidedAt: v.optional(v.number()),
    matches: v.array(v.object({ companyId: v.id('evaluationCompanies'), signals: v.array(v.string()) })),
    companyHadTrial: v.boolean(),
    freeEmail: v.boolean(),
    wantsExtraLicenses: v.boolean(),
    extraLicensesNote: v.optional(v.string()),
    consent: v.object({
      version: v.string(),
      termsAcceptedAt: v.number(),
      privacyAcknowledgedAt: v.number(),
      marketingOptInAt: v.optional(v.number()),
    }),
    emails: v.array(
      v.object({ template: v.string(), sentAt: v.number(), ok: v.boolean(), error: v.optional(v.string()) }),
    ),
    download: v.optional(v.object({ tokenHash: v.string(), expiresAt: v.number() })),
    ipHash: v.string(),
    createdAt: v.number(),
  })
    .index('by_download', ['download.tokenHash'])
    .index('by_createdAt', ['createdAt'])
    .index('by_email', ['email', 'createdAt'])
    .index('by_ip', ['ipHash', 'createdAt'])
    .index('by_company', ['companyId']),
})
