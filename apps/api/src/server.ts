import { createServer } from 'node:http'
import { drizzle } from 'drizzle-orm/node-postgres'
import { createApp } from './app.js'
import { startSessionCleanup } from './auth/sessionCleanup.js'
import { createDatabasePool } from './database/pool.js'

const port = Number(process.env.PORT ?? 3001)
const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL is required to start the API')
}

const pool = createDatabasePool(connectionString)
const app = createApp(pool, process.env.WEB_ORIGIN, (line) => console.log(line))

startSessionCleanup(drizzle(pool), (line) => console.log(line))

createServer(app).listen(port, '0.0.0.0', () => {
  console.log(`CaféClick API listening on port ${port}`)
})
