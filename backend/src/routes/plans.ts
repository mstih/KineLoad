import { Hono } from "hono";
import sql from '../db';
import { requireAuth, type AuthUser } from "../middleware/auth";

const plans = new Hono<{ Variables: { user: AuthUser } }>

// for everything require authentication
plans.use('*', requireAuth);

plans.post('/', async (c) => {
    const user = c.get('user');
    const body = await c.req.json().catch(() => null);
    if (!body) {
        return c.json({ error: 'Invalid request' }, 400)
    }
})