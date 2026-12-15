/** Signals used to spot that two registrations may come from the same company. */

const LEGAL_SUFFIXES = new Set(
  (
    'gmbh ag kg kgaa se ug ohg ev mbh co and inc incorporated llc llp ltd limited plc corp corporation company ' +
    'bv nv sa sas sarl srl spa oy oyj ab as asa aps pty pvt kft zoo'
  ).split(' '),
)

const FREE_EMAIL_DOMAINS = new Set(
  (
    'gmail.com googlemail.com outlook.com outlook.de hotmail.com hotmail.de live.com msn.com yahoo.com yahoo.de ' +
    'ymail.com icloud.com me.com mac.com aol.com gmx.de gmx.net gmx.com gmx.at gmx.ch web.de t-online.de freenet.de ' +
    'posteo.de mailbox.org proton.me protonmail.com mail.com zoho.com yandex.com qq.com 163.com 126.com'
  ).split(' '),
)

const SECOND_LEVEL = new Set(['co', 'com', 'org', 'net', 'ac', 'gov', 'edu'])

/** "Müller Elektronik GmbH & Co. KG" and "Muller Elektronik" share one key. */
export function companyNameKey(name: string) {
  const words = name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f.'’]/g, '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .split(' ')
  while (words.length > 1 && LEGAL_SUFFIXES.has(words[words.length - 1])) words.pop()
  return words.join(' ')
}

/** "de.example.co.uk" becomes "example.co.uk". */
export function baseDomain(host: string) {
  const parts = host.toLowerCase().split('.').filter(Boolean)
  const country = parts[parts.length - 1] ?? ''
  const keep = country.length === 2 && SECOND_LEVEL.has(parts[parts.length - 2]) ? 3 : 2
  return parts.slice(-keep).join('.')
}

export function emailDomain(email: string) {
  return baseDomain(email.slice(email.lastIndexOf('@') + 1))
}

export function isFreeEmail(email: string) {
  return FREE_EMAIL_DOMAINS.has(emailDomain(email))
}
