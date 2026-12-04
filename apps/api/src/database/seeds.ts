import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Client } from 'pg'
import { hashPassword, verifyPassword } from '../auth/password.js'

export type DemoAccount = {
  email: string
  password: string
  role: 'customer' | 'kitchen'
}

async function withTransaction(connectionString: string, work: (client: Client) => Promise<void>) {
  const client = new Client({ connectionString })

  try {
    await client.connect()
    await client.query('BEGIN')
    await work(client)
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {})
    throw error
  } finally {
    await client.end()
  }
}

export async function seedCatalog(connectionString: string, seedsFolder: string) {
  const seedFiles = (await readdir(seedsFolder)).filter((fileName) => fileName.endsWith('.sql')).sort()

  await withTransaction(connectionString, async (client) => {
    for (const fileName of seedFiles) {
      await client.query(await readFile(join(seedsFolder, fileName), 'utf8'))
    }
  })

  return seedFiles
}

export type SeedAccountsResult = {
  created: string[]
  updated: string[]
  unchanged: string[]
}

// Render runs this seed every time the API starts. Only a real change of password or role rewrites
// the account and closes its sessions, so a restart doesn't sign everyone out.
export async function seedDemoAccounts(connectionString: string, accounts: DemoAccount[]): Promise<SeedAccountsResult> {
  const result: SeedAccountsResult = { created: [], updated: [], unchanged: [] }

  await withTransaction(connectionString, async (client) => {
    for (const account of accounts) {
      const email = account.email.trim().toLowerCase()
      const { rows } = await client.query<{ id: number, password_hash: string, role: string }>(
        'SELECT id, password_hash, role FROM users WHERE email = $1 FOR UPDATE',
        [email],
      )
      const existing = rows[0]

      if (!existing) {
        await client.query(
          'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3)',
          [email, await hashPassword(account.password), account.role],
        )
        result.created.push(email)
        continue
      }

      if (existing.role === account.role && await verifyPassword(account.password, existing.password_hash)) {
        result.unchanged.push(email)
        continue
      }

      await client.query(
        'UPDATE users SET password_hash = $2, role = $3 WHERE id = $1',
        [existing.id, await hashPassword(account.password), account.role],
      )
      // Tokens issued under the old password or role must stop working right away.
      await client.query('DELETE FROM sessions WHERE user_id = $1', [existing.id])
      result.updated.push(email)
    }
  })

  return result
}
