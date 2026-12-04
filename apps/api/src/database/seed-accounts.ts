import { exceedsPasswordByteLimit, maximumPasswordBytes } from '../auth/password.js'
import { seedDemoAccounts, type DemoAccount } from './seeds.js'

const minimumPasswordLength = 8
const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL is required to seed demo accounts')
}

function requiredPassword(variableName: string) {
  const password = process.env[variableName]

  if (!password || password.length < minimumPasswordLength) {
    throw new Error(`${variableName} must contain at least ${minimumPasswordLength} characters`)
  }

  if (exceedsPasswordByteLimit(password)) {
    throw new Error(`${variableName} cannot exceed ${maximumPasswordBytes} bytes`)
  }

  return password
}

const accounts: DemoAccount[] = [
  {
    email: process.env.DEMO_CUSTOMER_EMAIL ?? 'cliente@cafeclick.test',
    password: requiredPassword('DEMO_CUSTOMER_PASSWORD'),
    role: 'customer',
  },
  {
    email: process.env.DEMO_KITCHEN_EMAIL ?? 'cocina@cafeclick.test',
    password: requiredPassword('DEMO_KITCHEN_PASSWORD'),
    role: 'kitchen',
  },
]

const result = await seedDemoAccounts(connectionString, accounts)
const describe = (emails: string[]) => (emails.length ? emails.join(', ') : 'none')

console.log(`Demo accounts created: ${describe(result.created)}`)
console.log(`Demo accounts updated, sessions closed: ${describe(result.updated)}`)
console.log(`Demo accounts unchanged: ${describe(result.unchanged)}`)
