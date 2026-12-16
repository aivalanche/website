import { mutation, query, MutationCtx, QueryCtx } from './_generated/server'
import { Doc, Id } from './_generated/dataModel'
import { ConvexError, v } from 'convex/values'
import { baseDomain, companyNameKey, emailDomain, isFreeEmail } from './companyMatch'

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
const TRIAL_LENGTH = 14 * DAY
const MAX_PER_IP_PER_HOUR = 10

type Company = Doc<'evaluationCompanies'>
type Trial = Doc<'evaluationTrials'>
type Registration = Doc<'evaluationRegistrations'>

/**
 * Convex functions are callable by anyone who knows the deployment URL. These
 * ones handle personal data, so only our own server may call them.
 */
function requireSecret(secret: string) {
  const expected = process.env.EVALUATION_SECRET
  if (!expected || expected.length < 32) throw new Error('EVALUATION_SECRET is not set on this Convex deployment.')
  if (secret !== expected) throw new Error('Unauthorized')
}

function statusOf(registration: Registration, trial: Trial | null, company: Company | null, now: number) {
  if (registration.decision !== 'approved') return registration.decision
  if (company?.commercialSince) return 'commercial'
  if (trial?.startedAt) return now >= (trial.expiresAt ?? 0) ? 'trial_completed' : 'trial_active'
  if (trial?.demoCompletedAt) return 'demo_completed'
  if (trial?.demoAt) return 'demo_scheduled'
  return trial?.kind === 'additional' ? 'additional_approved' : 'approved'
}

const trialsOf = (ctx: QueryCtx, companyId: Id<'evaluationCompanies'>) =>
  ctx.db
    .query('evaluationTrials')
    .withIndex('by_company', (q) => q.eq('companyId', companyId))
    .order('desc')
    .collect()

const hasEnded = (trial: Trial, now: number) => trial.expiresAt !== undefined && now >= trial.expiresAt

async function hasStartedTrial(ctx: QueryCtx, companyId: Id<'evaluationCompanies'>) {
  return (await trialsOf(ctx, companyId)).some((trial) => trial.startedAt)
}

async function getRegistration(ctx: QueryCtx, id: Id<'evaluationRegistrations'>) {
  const registration = await ctx.db.get(id)
  if (!registration) throw new ConvexError('Registration not found.')
  return registration
}

async function getApprovedTrial(ctx: QueryCtx, id: Id<'evaluationRegistrations'>) {
  const registration = await getRegistration(ctx, id)
  const trial = registration.trialId && (await ctx.db.get(registration.trialId))
  if (registration.decision !== 'approved' || !trial) throw new ConvexError('Approve this request first.')
  return trial
}

export const register = mutation({
  args: {
    secret: v.string(),
    ipHash: v.string(),
    consentVersion: v.string(),
    marketingOptIn: v.boolean(),
    firstName: v.string(),
    lastName: v.string(),
    email: v.string(),
    jobTitle: v.string(),
    department: v.string(),
    companyName: v.string(),
    website: v.string(),
    country: v.string(),
    companySize: v.optional(v.string()),
    wantsExtraLicenses: v.boolean(),
    extraLicensesNote: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    requireSecret(args.secret)
    const now = Date.now()

    // Sending the form twice must not create two requests or two emails.
    const repeated = await ctx.db
      .query('evaluationRegistrations')
      .withIndex('by_email', (q) => q.eq('email', args.email).gte('createdAt', now - DAY))
      .first()
    if (repeated) return { outcome: 'duplicate' as const, companyHadTrial: repeated.companyHadTrial }

    const fromSameIp = await ctx.db
      .query('evaluationRegistrations')
      .withIndex('by_ip', (q) => q.eq('ipHash', args.ipHash).gte('createdAt', now - HOUR))
      .take(MAX_PER_IP_PER_HOUR)
    if (fromSameIp.length === MAX_PER_IP_PER_HOUR) return { outcome: 'rate_limited' as const }

    const nameKey = companyNameKey(args.companyName)
    const domain = baseDomain(new URL(args.website).hostname)
    const freeEmail = isFreeEmail(args.email)
    const mailDomain = emailDomain(args.email)

    const withDomain = (value: string) =>
      ctx.db
        .query('evaluationCompanies')
        .withIndex('by_domain', (q) => q.eq('domain', value))
        .collect()
    const sameName = await ctx.db
      .query('evaluationCompanies')
      .withIndex('by_nameKey', (q) => q.eq('nameKey', nameKey))
      .collect()

    const signals = new Map<Id<'evaluationCompanies'>, { company: Company; signals: string[] }>()
    const note = (companies: Company[], signal: string) => {
      for (const company of companies) {
        const entry = signals.get(company._id) ?? { company, signals: [] }
        entry.signals.push(signal)
        signals.set(company._id, entry)
      }
    }
    note(await withDomain(domain), 'website')
    note(sameName, 'name')
    if (!freeEmail) note(await withDomain(mailDomain), 'email domain')

    // Only name, website and country together identify a company automatically.
    // Anything weaker may be a subsidiary, a trading name or a shared domain,
    // so it is left for a person to decide.
    const candidates = [...signals.values()]
    const known = candidates.find(
      ({ company }) => company.nameKey === nameKey && company.domain === domain && company.country === args.country,
    )
    const matches = known ? [] : candidates.map(({ company, signals }) => ({ companyId: company._id, signals }))

    // Only tell the applicant about an earlier evaluation when we are sure.
    let companyHadTrial = known ? await hasStartedTrial(ctx, known.company._id) : false
    for (const match of matches) {
      if (match.signals.includes('email domain')) companyHadTrial ||= await hasStartedTrial(ctx, match.companyId)
    }

    const companyId =
      known?.company._id ??
      (await ctx.db.insert('evaluationCompanies', {
        name: args.companyName,
        nameKey,
        website: args.website,
        domain,
        country: args.country,
        size: args.companySize,
        createdAt: now,
      }))

    const needsReview = Boolean(known) || matches.length > 0 || args.wantsExtraLicenses
    const id = await ctx.db.insert('evaluationRegistrations', {
      firstName: args.firstName,
      lastName: args.lastName,
      email: args.email,
      jobTitle: args.jobTitle,
      department: args.department,
      companyId,
      decision: needsReview ? 'pending' : 'received',
      matches,
      companyHadTrial,
      freeEmail,
      wantsExtraLicenses: args.wantsExtraLicenses,
      extraLicensesNote: args.extraLicensesNote,
      consent: {
        version: args.consentVersion,
        termsAcceptedAt: now,
        privacyAcknowledgedAt: now,
        marketingOptInAt: args.marketingOptIn ? now : undefined,
      },
      emails: [],
      ipHash: args.ipHash,
      createdAt: now,
    })
    return { outcome: 'created' as const, id, companyHadTrial, needsReview }
  },
})

export const list = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    requireSecret(secret)
    const now = Date.now()
    const registrations = await ctx.db
      .query('evaluationRegistrations')
      .withIndex('by_createdAt')
      .order('desc')
      .take(500)
    return await Promise.all(
      registrations.map(async ({ ipHash, download, ...registration }) => {
        const company = await ctx.db.get(registration.companyId)
        const trial = registration.trialId ? await ctx.db.get(registration.trialId) : null
        const trials = await trialsOf(ctx, registration.companyId)
        const colleagues = await ctx.db
          .query('evaluationRegistrations')
          .withIndex('by_company', (q) => q.eq('companyId', registration.companyId))
          .collect()
        const matches = await Promise.all(
          registration.matches.map(async (match) => ({ ...match, company: await ctx.db.get(match.companyId) })),
        )
        return {
          ...registration,
          status: statusOf({ ...registration, ipHash }, trial, company, now),
          company,
          trial,
          companyHasTrial: trials.length > 0,
          canJoinTrial: trials.some((t) => !hasEnded(t, now)),
          colleagues: colleagues.length - 1,
          matches: matches.filter((match) => match.company),
        }
      }),
    )
  },
})

/** Merge a request into a company we already know, e.g. after a name variation. */
export const linkCompany = mutation({
  args: { secret: v.string(), id: v.id('evaluationRegistrations'), companyId: v.id('evaluationCompanies') },
  handler: async (ctx, { secret, id, companyId }) => {
    requireSecret(secret)
    const registration = await getRegistration(ctx, id)
    if (registration.decision === 'approved') throw new ConvexError('This request is already approved.')
    if (!registration.matches.some((match) => match.companyId === companyId)) {
      throw new ConvexError('That company is not a suggested match.')
    }
    if (!(await ctx.db.get(companyId))) throw new ConvexError('Company not found.')
    await ctx.db.patch(id, {
      companyId,
      matches: [],
      companyHadTrial: await hasStartedTrial(ctx, companyId),
    })
    const stillUsed = await ctx.db
      .query('evaluationRegistrations')
      .withIndex('by_company', (q) => q.eq('companyId', registration.companyId))
      .first()
    if (!stillUsed) await ctx.db.delete(registration.companyId)
  },
})

/**
 * "standard" starts the company's one free evaluation, or adds the person to
 * the one it already has. "additional" is the exception: a separate evaluation.
 */
export const approve = mutation({
  args: {
    secret: v.string(),
    id: v.id('evaluationRegistrations'),
    mode: v.union(v.literal('standard'), v.literal('additional')),
    licenses: v.number(),
  },
  handler: async (ctx, { secret, id, mode, licenses }) => {
    requireSecret(secret)
    const now = Date.now()
    const registration = await getRegistration(ctx, id)
    if (registration.decision === 'approved') throw new ConvexError('This request is already approved.')
    if (!Number.isInteger(licenses) || licenses < 1 || licenses > 1000) {
      throw new ConvexError('Enter a whole number of licenses, 1 or more.')
    }

    const trials = await trialsOf(ctx, registration.companyId)
    const current = trials.find((trial) => !hasEnded(trial, now))
    if (mode === 'standard' && trials.length && !current) {
      throw new ConvexError("This company's evaluation has ended. Approve an additional evaluation instead.")
    }
    if (mode === 'additional' && !trials.length) {
      throw new ConvexError('This company has no evaluation yet. Use the standard approval.')
    }

    const joins = mode === 'standard' && current
    let trialId: Id<'evaluationTrials'>
    if (joins) {
      trialId = current._id
      if (licenses > current.licenses) await ctx.db.patch(trialId, { licenses })
    } else {
      trialId = await ctx.db.insert('evaluationTrials', {
        companyId: registration.companyId,
        kind: mode,
        licenses,
        createdAt: now,
      })
    }
    await ctx.db.patch(id, { decision: 'approved', decidedAt: now, trialId })
    return { notify: [id], template: joins ? 'joined' : 'approved' }
  },
})

export const reject = mutation({
  args: { secret: v.string(), id: v.id('evaluationRegistrations') },
  handler: async (ctx, { secret, id }) => {
    requireSecret(secret)
    const registration = await getRegistration(ctx, id)
    if (registration.decision === 'approved' || registration.decision === 'rejected') {
      throw new ConvexError('This request has already been decided.')
    }
    await ctx.db.patch(id, { decision: 'rejected', decidedAt: Date.now() })
    return { notify: [id], template: 'rejected' }
  },
})

export const scheduleDemo = mutation({
  args: { secret: v.string(), id: v.id('evaluationRegistrations'), at: v.number() },
  handler: async (ctx, { secret, id, at }) => {
    requireSecret(secret)
    const trial = await getApprovedTrial(ctx, id)
    if (trial.demoCompletedAt) throw new ConvexError('The demo is already completed.')
    await ctx.db.patch(trial._id, { demoAt: at })
  },
})

export const completeDemo = mutation({
  args: { secret: v.string(), id: v.id('evaluationRegistrations') },
  handler: async (ctx, { secret, id }) => {
    requireSecret(secret)
    const trial = await getApprovedTrial(ctx, id)
    if (trial.demoCompletedAt) throw new ConvexError('The demo is already completed.')
    await ctx.db.patch(trial._id, { demoCompletedAt: Date.now() })
  },
})

export const setCommercial = mutation({
  args: { secret: v.string(), id: v.id('evaluationRegistrations'), commercial: v.boolean() },
  handler: async (ctx, { secret, id, commercial }) => {
    requireSecret(secret)
    const trial = await getApprovedTrial(ctx, id)
    await ctx.db.patch(trial.companyId, { commercialSince: commercial ? Date.now() : undefined })
  },
})

/**
 * Records that the app was first opened. This starts the two weeks for the
 * whole evaluation; calling it again returns the same dates.
 */
export const activate = mutation({
  args: { secret: v.string(), id: v.string() },
  handler: async (ctx, { secret, id }) => {
    requireSecret(secret)
    const now = Date.now()
    const registrationId = ctx.db.normalizeId('evaluationRegistrations', id)
    const registration = registrationId && (await ctx.db.get(registrationId))
    if (!registration) return { allowed: false as const, reason: 'not_found' }
    const company = await ctx.db.get(registration.companyId)
    let trial = registration.trialId ? await ctx.db.get(registration.trialId) : null
    if (registration.decision !== 'approved' || !company || !trial) {
      return { allowed: false as const, reason: 'not_approved' }
    }
    if (!company.commercialSince) {
      if (!trial.demoCompletedAt) return { allowed: false as const, reason: 'demo_required' }
      if (hasEnded(trial, now)) return { allowed: false as const, reason: 'trial_completed' }
      if (!trial.startedAt) {
        await ctx.db.patch(trial._id, { startedAt: now, expiresAt: now + TRIAL_LENGTH })
        trial = (await ctx.db.get(trial._id))!
      }
    }
    return {
      allowed: true as const,
      status: statusOf(registration, trial, company, now),
      evaluationId: registration._id,
      companyId: company._id,
      companyName: company.name,
      trialId: trial._id,
      licenses: trial.licenses,
      startedAt: trial.startedAt ?? null,
      expiresAt: company.commercialSince ? null : (trial.expiresAt ?? null),
    }
  },
})

/** Replaces any earlier personal download link. */
export const setDownload = mutation({
  args: {
    secret: v.string(),
    id: v.id('evaluationRegistrations'),
    tokenHash: v.string(),
    expiresAt: v.number(),
  },
  handler: async (ctx, { secret, id, ...download }) => {
    requireSecret(secret)
    await getApprovedTrial(ctx, id)
    await ctx.db.patch(id, { download })
  },
})

export const canDownload = query({
  args: { secret: v.string(), tokenHash: v.string(), now: v.number() },
  handler: async (ctx, { secret, tokenHash, now }) => {
    requireSecret(secret)
    const registration = await ctx.db
      .query('evaluationRegistrations')
      .withIndex('by_download', (q) => q.eq('download.tokenHash', tokenHash))
      .first()
    return registration?.decision === 'approved' && now < (registration.download?.expiresAt ?? 0)
  },
})

/** What an email to this person needs. */
export const recipient = query({
  args: { secret: v.string(), id: v.id('evaluationRegistrations') },
  handler: async (ctx, { secret, id }) => {
    requireSecret(secret)
    const registration = await getRegistration(ctx, id)
    const trial = registration.trialId ? await ctx.db.get(registration.trialId) : null
    return { id, firstName: registration.firstName, email: registration.email, trial }
  },
})

export const recordEmail = mutation({
  args: {
    secret: v.string(),
    id: v.id('evaluationRegistrations'),
    template: v.string(),
    ok: v.boolean(),
    error: v.optional(v.string()),
  },
  handler: async (ctx: MutationCtx, { secret, id, ...email }) => {
    requireSecret(secret)
    const registration = await getRegistration(ctx, id)
    await ctx.db.patch(id, { emails: [...registration.emails, { ...email, sentAt: Date.now() }] })
  },
})
