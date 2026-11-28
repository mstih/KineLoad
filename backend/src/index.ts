import 'dotenv/config';
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import sql from './db'

import { setCookie } from 'hono/cookie';
import { randomBytes } from 'node:crypto';
import { verifyPassword } from './lib/password';

import { calculateStrengthLoad, calculateEnduranceLoad, validateEmailAddress, validatePassword } from '@kineLoad/shared';
import { hashPassword } from './lib/password';

import auth from './routes/auth';

// Constants
const port = Number(process.env.PORT || 8787)
const SESSION_COOKIE = process.env.SESSION_COOKIE_NAME ?? 'kineload_session';
const SESSION_DAYS = 7;
const app = new Hono()

// Allow origin for frontend
app.use('/*', cors({
    origin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
    credentials: true
}))

// Health route for test
app.get('/api/health', async (c) => {
    const [row] = await sql`select now() as server_time`;
    return c.json({ status: 'ok', serverTime: row.server_time })
});

// Login and Register as separate route
app.route('/api/auth', auth);

console.log(`Server running on port ${port} ...`)
serve({ fetch: app.fetch, port })

