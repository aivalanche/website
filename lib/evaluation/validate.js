import countries from '@/data/countries.json'
import { EMAIL } from '@/lib/formInput'
import { COMPANY_SIZES, DEPARTMENTS } from './options'

const COUNTRY_CODES = new Set(countries.map(([code]) => code))
// Our first email greets people by name and goes to whatever address was entered.
// A name that holds a link would let a stranger send advertising through us.
const LINK = /[/@]|www\.|[a-z0-9-]{3,}\.[a-z]{2,}/i

function parseWebsite(value) {
  try {
    const url = new URL(/^[a-z]+:\/\//i.test(value) ? value : `https://${value}`)
    const isWeb = url.protocol === 'http:' || url.protocol === 'https:'
    return isWeb && /\.[a-z][a-z0-9-]+$/i.test(url.hostname) ? url.origin : null
  } catch {
    return null
  }
}

/** Returns { value } ready for the database, or { errors } keyed by field name. */
export function parseRegistration(input) {
  const errors = {}
  const text = (name, max = 120) => {
    const value = typeof input?.[name] === 'string' ? input[name].replace(/\s+/g, ' ').trim() : ''
    if (value.length > max) errors[name] = `Use ${max} characters or fewer.`
    return value
  }
  const required = (name, message) => {
    const value = text(name)
    if (!value) errors[name] = message
    return value
  }
  const personName = (name, message) => {
    const value = required(name, message)
    if (LINK.test(value)) errors[name] = 'Enter a name without web addresses.'
    return value
  }

  const value = {
    firstName: personName('firstName', 'Enter your first name.'),
    lastName: personName('lastName', 'Enter your last name.'),
    email: text('email', 254).toLowerCase(),
    jobTitle: required('jobTitle', 'Enter your job title.'),
    department: text('department'),
    companyName: required('companyName', 'Enter your company name.'),
    website: parseWebsite(text('website', 300)),
    country: text('country'),
    companySize: text('companySize') || undefined,
    wantsExtraLicenses: input?.wantsExtraLicenses === true,
    marketingOptIn: input?.marketingOptIn === true,
  }
  if (value.wantsExtraLicenses) value.extraLicensesNote = text('extraLicensesNote', 1000) || undefined

  if (!EMAIL.test(value.email)) errors.email = 'Enter a valid business email, like name@company.com.'
  if (!DEPARTMENTS.includes(value.department)) errors.department = 'Choose your department.'
  if (!value.website) errors.website = 'Enter your company website, like company.com.'
  if (!COUNTRY_CODES.has(value.country)) errors.country = 'Choose a country.'
  if (value.companySize && !COMPANY_SIZES.includes(value.companySize))
    errors.companySize = 'Choose a size from the list.'
  if (input?.acceptTerms !== true) errors.acceptTerms = 'Accept the Terms of Use to continue.'
  if (input?.acknowledgePrivacy !== true) errors.acknowledgePrivacy = 'Confirm that you have read the Privacy Policy.'

  return Object.keys(errors).length ? { errors } : { value }
}
