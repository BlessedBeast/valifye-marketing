/**
 * Pages are cached for days or weeks, so a brief database outage must not be
 * rendered as "not found" or as an empty list and then cached.
 *
 * Throwing instead makes Next.js keep serving the last good copy and retry.
 * Permanent errors (missing table, bad column, permissions) are left to each
 * caller, which already handles them.
 */
type DbError = { message: string; code?: string | null }

export class TransientDbError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'TransientDbError'
  }
}

/** Network failures and gateway errors have no code; the rest are Postgres/PostgREST connection, resource and timeout classes. */
function isTransient(error: DbError): boolean {
  const code = error.code ?? ''
  return code === '' || /^(08|53|57|PGRST00)/.test(code)
}

export function throwIfTransientDbError(
  error: DbError | null | undefined,
  context: string
): void {
  if (error && isTransient(error)) {
    throw new TransientDbError(`[${context}] database unavailable: ${error.message}`)
  }
}
