import crypto from 'crypto'
import { SITE_URL } from '@/app/seo'

/** How long the personal link in the email works. */
const LINK_LENGTH = 14 * 24 * 60 * 60 * 1000
/** How long the installer address behind it works, counted from the click. */
const INSTALLER_SECONDS = 60 * 60

export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex')

export const downloadsConfigured = () =>
  Boolean(process.env.LABFLOW_INSTALLER_URL && process.env.DOWNLOAD_KEY_PAIR_ID && process.env.DOWNLOAD_PRIVATE_KEY)

/** Only the hash is stored, so the database alone does not reveal working links. */
export function newDownloadLink() {
  const token = crypto.randomBytes(24).toString('base64url')
  return { url: `${SITE_URL}/download/${token}`, tokenHash: hashToken(token), expiresAt: Date.now() + LINK_LENGTH }
}

/** A CloudFront signed URL. CloudFront refuses the installer without one. */
export function signedInstallerUrl() {
  const url = process.env.LABFLOW_INSTALLER_URL
  const expires = Math.floor(Date.now() / 1000) + INSTALLER_SECONDS
  const policy = JSON.stringify({
    Statement: [{ Resource: url, Condition: { DateLessThan: { 'AWS:EpochTime': expires } } }],
  })
  const key = crypto.createPrivateKey({
    key: Buffer.from(process.env.DOWNLOAD_PRIVATE_KEY, 'base64'),
    format: 'der',
    type: 'pkcs8',
  })
  const signature = crypto
    .sign('RSA-SHA1', Buffer.from(policy), key)
    .toString('base64')
    .replace(/[+=/]/g, (c) => ({ '+': '-', '=': '_', '/': '~' })[c])
  return `${url}?Expires=${expires}&Signature=${signature}&Key-Pair-Id=${process.env.DOWNLOAD_KEY_PAIR_ID}`
}
