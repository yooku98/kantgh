import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema.js'

// One HTTP-based Neon connection per serverless invocation — no pooling
// needed since @neondatabase/serverless talks to Neon over HTTP, not a
// persistent TCP connection (which is what makes it safe to use from
// short-lived Vercel functions).
const sql = neon(process.env.DATABASE_URL)

export const db = drizzle(sql, { schema })
