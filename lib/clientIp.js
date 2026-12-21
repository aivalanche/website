import crypto from 'crypto'

// This repository is public, so a fixed fallback salt would let anyone undo the
// hashes. A random one only means that they cannot be compared across servers.
const SALT = process.env.IP_HASH_SALT || crypto.randomBytes(16).toString('hex')

export function hashIp(ip) {
  return crypto.createHash('sha256').update(SALT).update(ip).digest('hex').slice(0, 32)
}

/**
 * Visitors can send an X-Forwarded-For header of their own, so its start cannot
 * be trusted. On Amplify, CloudFront adds the address it really saw, and the
 * server behind it then adds CloudFront's: the visitor is second to last.
 * Without CloudFront, as in development, there is only one entry.
 */
export function getIp(request) {
  const entries = (request.headers.get('x-forwarded-for') || '0.0.0.0').split(',').map((entry) => entry.trim())
  return entries.at(-2) ?? entries[0]
}
