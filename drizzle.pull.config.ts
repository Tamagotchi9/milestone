import 'dotenv/config'
import { defineConfig } from 'drizzle-kit'
import { withVerifiedTls } from './src/db/connection-string'

export default defineConfig({
  dialect: 'postgresql',
  out: './.drizzle-pull',
  schemaFilter: ['public', 'neon_auth'],
  tablesFilter: [
    'tasks',
    'habits',
    'habit_checkins',
    'pomodoro_sessions',
    'user',
  ],
  dbCredentials: { url: withVerifiedTls(process.env.DATABASE_URL_UNPOOLED!) },
})
