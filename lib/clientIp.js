import crypto from 'crypto'

const SALT = process.env.IP_HASH_SALT || 'labflow-default-salt-change-me'

export function hashIp(ip) {
  return crypto.createHash('sha256').update(SALT).update(ip).digest('hex').slice(0, 32)
}

export function getIp(request) {
  const xff = request.headers.get('x-forwarded-for')
  if (xff) return xff.split(',')[0].trim()
  const real = request.headers.get('x-real-ip')
  if (real) return real
  return '0.0.0.0'
}
