import { cronJobs } from 'convex/server'
import { internal } from './_generated/api'

const crons = cronJobs()
crons.interval('delete expired rate limits', { hours: 1 }, internal.rateLimits.deleteExpired, {})
export default crons
