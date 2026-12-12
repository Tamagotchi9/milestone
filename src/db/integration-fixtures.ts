import { randomUUID } from 'node:crypto'
import { like } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { withVerifiedTls } from '@/db/connection-string'
import { userInNeonAuth } from '@/db/schema'

const ownerPool = new Pool({
  connectionString: withVerifiedTls(process.env.DATABASE_URL_UNPOOLED!),
})
const ownerDb = drizzle({ client: ownerPool })

const TEST_EMAIL_DOMAIN = '@integration.test'

export const createTestUser = async () => {
  const id = randomUUID()
  await ownerDb.insert(userInNeonAuth).values({
    id,
    name: 'Integration Test',
    email: `${id}${TEST_EMAIL_DOMAIN}`,
    emailVerified: true,
  })
  return id
}

export const deleteTestUsers = () =>
  ownerDb
    .delete(userInNeonAuth)
    .where(like(userInNeonAuth.email, `%${TEST_EMAIL_DOMAIN}`))

export const closeOwnerDb = () => ownerPool.end()
