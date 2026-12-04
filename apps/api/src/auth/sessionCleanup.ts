import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import { createAuthRepository } from './repository.js'

export const sessionCleanupIntervalMs = 60 * 60 * 1000

// Logging in only clears that user's expired sessions, so rows of people who never come back
// would stay forever. This sweeps every user's expired sessions.
export function deleteExpiredSessions(database: NodePgDatabase, now = new Date()) {
  return createAuthRepository(database).deleteAllExpiredSessions(now)
}

// Runs once when the API starts and then every hour. Returns a function that stops the timer.
export function startSessionCleanup(
  database: NodePgDatabase,
  log: (line: string) => void,
  intervalMs = sessionCleanupIntervalMs,
) {
  const run = async () => {
    try {
      const removed = await deleteExpiredSessions(database)

      if (removed > 0) {
        log(`Removed ${removed} expired sessions`)
      }
    } catch (error) {
      log(`Expired session cleanup failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  void run()
  const timer = setInterval(() => void run(), intervalMs)
  timer.unref()

  return () => clearInterval(timer)
}
