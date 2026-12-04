import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { drizzle } from 'drizzle-orm/node-postgres'
import express from 'express'
import { Client } from 'pg'
import { createApp } from '../src/app.js'
import { getSessionUser, requireRole, requireSession } from '../src/auth/middleware.js'
import { sessionLifetimeMsByRole } from '../src/auth/service.js'
import { deleteExpiredSessions } from '../src/auth/sessionCleanup.js'
import { createDatabasePool } from '../src/database/pool.js'
import { seedDemoAccounts } from '../src/database/seeds.js'
import { createCleanupStack, createMigratedDatabase, fetchWithTimeout, startTestServer } from './helpers.js'

const databaseUrl = process.env.TEST_DATABASE_URL
const customer = { email: 'cliente@cafeclick.test', password: 'customer-password', role: 'customer' as const }
const kitchen = { email: 'cocina@cafeclick.test', password: 'kitchen-password', role: 'kitchen' as const }
const invalidCredentials = { error: { code: 'invalid_credentials', message: 'Credenciales inválidas.' } }

type LoginResponse = {
  token: string
  expiresAt: string
  user: { id: number; email: string; role: string }
}

async function startAuthApp(context: TestContext, adminUrl: string) {
  const deferCleanup = createCleanupStack(context)
  const testUrl = await createMigratedDatabase(deferCleanup, adminUrl)
  await seedDemoAccounts(testUrl, [customer, kitchen])

  const pool = createDatabasePool(testUrl)
  deferCleanup(() => pool.end())

  const app = createApp(pool)
  const kitchenOnlyApp = express()
  const database = drizzle(pool)
  kitchenOnlyApp.get('/kitchen-only', requireSession(database), requireRole('kitchen'), (_request, response) => {
    response.json({ role: getSessionUser(response).role })
  })

  const client = new Client({ connectionString: testUrl })
  await client.connect()
  deferCleanup(() => client.end())

  return {
    testUrl,
    database,
    baseUrl: await startTestServer(context, app),
    kitchenOnlyUrl: `${await startTestServer(context, kitchenOnlyApp)}/kitchen-only`,
    client,
  }
}

function login(baseUrl: string, body: unknown) {
  return fetchWithTimeout(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

function authorizedGet(url: string, token: string) {
  return fetchWithTimeout(url, { headers: { Authorization: `Bearer ${token}` } })
}

test('valid credentials open a session that identifies the user and role', async (context) => {
  if (!databaseUrl) {
    context.skip('Set TEST_DATABASE_URL to a local PostgreSQL instance')
    return
  }

  const { baseUrl } = await startAuthApp(context, databaseUrl)

  const response = await login(baseUrl, { email: '  Cliente@CafeClick.test ', password: customer.password })
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('cache-control'), 'no-store')

  const session = await response.json() as LoginResponse
  assert.match(session.token, /^[A-Za-z0-9_-]{43}$/)
  assert.deepEqual({ email: session.user.email, role: session.user.role }, { email: customer.email, role: 'customer' })
  assert.ok(new Date(session.expiresAt).getTime() > Date.now())

  const sessionResponse = await authorizedGet(`${baseUrl}/api/auth/session`, session.token)
  assert.equal(sessionResponse.status, 200)
  assert.deepEqual(await sessionResponse.json(), { user: session.user })
})

test('unknown emails and wrong passwords get the same 401 response', async (context) => {
  if (!databaseUrl) {
    context.skip('Set TEST_DATABASE_URL to a local PostgreSQL instance')
    return
  }

  const { baseUrl, client } = await startAuthApp(context, databaseUrl)

  const wrongPassword = await login(baseUrl, { email: customer.email, password: 'not-the-password' })
  const unknownEmail = await login(baseUrl, { email: 'nadie@cafeclick.test', password: customer.password })
  const oversizedPassword = await login(baseUrl, { email: customer.email, password: 'a'.repeat(73) })

  for (const response of [wrongPassword, unknownEmail, oversizedPassword]) {
    assert.equal(response.status, 401)
    assert.deepEqual(await response.json(), invalidCredentials)
  }

  await client.query(`UPDATE users SET password_hash = 'not-a-bcrypt-hash' WHERE email = $1`, [kitchen.email])
  const malformedHash = await login(baseUrl, { email: kitchen.email, password: kitchen.password })
  assert.equal(malformedHash.status, 401)
  assert.deepEqual(await malformedHash.json(), invalidCredentials)
})

test('login rejects malformed bodies without opening a session', async (context) => {
  if (!databaseUrl) {
    context.skip('Set TEST_DATABASE_URL to a local PostgreSQL instance')
    return
  }

  const { baseUrl, client } = await startAuthApp(context, databaseUrl)

  const missingPassword = await login(baseUrl, { email: customer.email })
  assert.equal(missingPassword.status, 400)
  assert.equal((await missingPassword.json() as { error: { code: string } }).error.code, 'invalid_request')

  const invalidJson = await fetchWithTimeout(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"email":',
  })
  assert.equal(invalidJson.status, 400)
  assert.equal((await invalidJson.json() as { error: { code: string } }).error.code, 'invalid_request')

  const { rows } = await client.query<{ count: string }>('SELECT count(*) FROM sessions')
  assert.equal(rows[0]?.count, '0')
})

test('private routes reject missing, invalid, expired and revoked sessions', async (context) => {
  if (!databaseUrl) {
    context.skip('Set TEST_DATABASE_URL to a local PostgreSQL instance')
    return
  }

  const { baseUrl, client } = await startAuthApp(context, databaseUrl)
  const sessionUrl = `${baseUrl}/api/auth/session`

  const missingToken = await fetchWithTimeout(sessionUrl)
  assert.equal(missingToken.status, 401)
  assert.equal((await missingToken.json() as { error: { code: string } }).error.code, 'unauthorized')

  const invalidToken = await authorizedGet(sessionUrl, 'not-a-real-token')
  assert.equal(invalidToken.status, 401)
  assert.equal((await invalidToken.json() as { error: { code: string } }).error.code, 'session_expired')

  const expiring = await (await login(baseUrl, customer)).json() as LoginResponse
  await client.query(`UPDATE sessions SET expires_at = now() - interval '1 minute'`)
  assert.equal((await authorizedGet(sessionUrl, expiring.token)).status, 401)

  const revoked = await (await login(baseUrl, customer)).json() as LoginResponse
  const logout = await fetchWithTimeout(`${baseUrl}/api/auth/logout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${revoked.token}` },
  })
  assert.equal(logout.status, 204)
  assert.equal((await authorizedGet(sessionUrl, revoked.token)).status, 401)
})

test('kitchen routes reject customers and accept kitchen staff', async (context) => {
  if (!databaseUrl) {
    context.skip('Set TEST_DATABASE_URL to a local PostgreSQL instance')
    return
  }

  const { baseUrl, kitchenOnlyUrl } = await startAuthApp(context, databaseUrl)
  const customerSession = await (await login(baseUrl, customer)).json() as LoginResponse
  const kitchenSession = await (await login(baseUrl, kitchen)).json() as LoginResponse

  const asCustomer = await authorizedGet(kitchenOnlyUrl, customerSession.token)
  assert.equal(asCustomer.status, 403)
  assert.deepEqual(await asCustomer.json(), {
    error: { code: 'forbidden', message: 'Tu cuenta no tiene acceso a esta operación.' },
  })

  const asKitchen = await authorizedGet(kitchenOnlyUrl, kitchenSession.token)
  assert.equal(asKitchen.status, 200)
  assert.deepEqual(await asKitchen.json(), { role: 'kitchen' })
})

test('sessions last 8 hours for customers and 12 hours for kitchen staff', async (context) => {
  if (!databaseUrl) {
    context.skip('Set TEST_DATABASE_URL to a local PostgreSQL instance')
    return
  }

  const { baseUrl } = await startAuthApp(context, databaseUrl)
  const toleranceMs = 60 * 1000

  for (const account of [customer, kitchen]) {
    const before = Date.now()
    const session = await (await login(baseUrl, account)).json() as LoginResponse
    const lifetime = Date.parse(session.expiresAt) - before

    assert.ok(Math.abs(lifetime - sessionLifetimeMsByRole[account.role]) < toleranceMs, `${account.role}: ${lifetime} ms`)
  }

  assert.equal(sessionLifetimeMsByRole.customer, 8 * 60 * 60 * 1000)
  assert.equal(sessionLifetimeMsByRole.kitchen, 12 * 60 * 60 * 1000)
})

test('changing a password closes that account\'s sessions, and rerunning the same seed keeps them', async (context) => {
  if (!databaseUrl) {
    context.skip('Set TEST_DATABASE_URL to a local PostgreSQL instance')
    return
  }

  const { baseUrl, testUrl } = await startAuthApp(context, databaseUrl)
  const sessionUrl = `${baseUrl}/api/auth/session`
  const customerSession = await (await login(baseUrl, customer)).json() as LoginResponse
  const kitchenSession = await (await login(baseUrl, kitchen)).json() as LoginResponse

  const rerun = await seedDemoAccounts(testUrl, [customer, kitchen])
  assert.deepEqual(rerun, { created: [], updated: [], unchanged: [customer.email, kitchen.email] })
  assert.equal((await authorizedGet(sessionUrl, customerSession.token)).status, 200)
  assert.equal((await authorizedGet(sessionUrl, kitchenSession.token)).status, 200)

  const changed = await seedDemoAccounts(testUrl, [{ ...customer, password: 'a-new-password' }, kitchen])
  assert.deepEqual(changed, { created: [], updated: [customer.email], unchanged: [kitchen.email] })

  const revoked = await authorizedGet(sessionUrl, customerSession.token)
  assert.equal(revoked.status, 401)
  assert.equal((await revoked.json() as { error: { code: string } }).error.code, 'session_expired')
  assert.equal((await authorizedGet(sessionUrl, kitchenSession.token)).status, 200)

  assert.equal((await login(baseUrl, customer)).status, 401)
  assert.equal((await login(baseUrl, { ...customer, password: 'a-new-password' })).status, 200)
})

test('changing an account\'s role also closes its sessions', async (context) => {
  if (!databaseUrl) {
    context.skip('Set TEST_DATABASE_URL to a local PostgreSQL instance')
    return
  }

  const { baseUrl, testUrl } = await startAuthApp(context, databaseUrl)
  const session = await (await login(baseUrl, customer)).json() as LoginResponse

  const result = await seedDemoAccounts(testUrl, [{ ...customer, role: 'kitchen' }])
  assert.deepEqual(result.updated, [customer.email])
  assert.equal((await authorizedGet(`${baseUrl}/api/auth/session`, session.token)).status, 401)
})

test('the cleanup removes expired sessions of every user and keeps valid ones', async (context) => {
  if (!databaseUrl) {
    context.skip('Set TEST_DATABASE_URL to a local PostgreSQL instance')
    return
  }

  const { baseUrl, client, database } = await startAuthApp(context, databaseUrl)
  const sessionUrl = `${baseUrl}/api/auth/session`

  await login(baseUrl, customer)
  await login(baseUrl, customer)
  const kitchenSession = await (await login(baseUrl, kitchen)).json() as LoginResponse

  await client.query(`
    UPDATE sessions SET expires_at = now() - interval '1 minute'
    WHERE user_id = (SELECT id FROM users WHERE email = $1)
  `, [customer.email])

  assert.equal(await deleteExpiredSessions(database), 2)
  assert.equal(await deleteExpiredSessions(database), 0)

  const { rows } = await client.query<{ email: string }>(
    'SELECT users.email FROM sessions JOIN users ON users.id = sessions.user_id',
  )
  assert.deepEqual(rows, [{ email: kitchen.email }])
  assert.equal((await authorizedGet(sessionUrl, kitchenSession.token)).status, 200)
})
