export const EMAIL = /^[^\s@<>(),;:"]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i

/**
 * Reads the given fields from what a visitor sent. `limits` maps each field to
 * its longest allowed length. Returns null unless all are filled in and valid.
 */
export function readFields(input, limits) {
  const fields = {}
  for (const [name, max] of Object.entries(limits)) {
    const value = typeof input?.[name] === 'string' ? input[name].trim() : ''
    if (!value || value.length > max) return null
    fields[name] = value
  }
  return EMAIL.test(fields.email) ? fields : null
}
