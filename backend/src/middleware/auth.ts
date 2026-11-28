import { createMiddleware } from "hono/factory";
import { getCookie } from "hono/cookie";
import sql from "../db";

const SESSION_COOKIE = process.env.SESSION_COOKIE_NAME ?? 'kineload_session';

// Define what authenticated user should look like
export type AuthUser = {
    id: number;
    name: string;
    email: string;
};

export const requireAuth = createMiddleware<{ Variables: { user: AuthUser } }>(async (c, next) => {
    // get token from cookie to check if authenticated
    const token = getCookie(c, SESSION_COOKIE);
    if (!token) {
        return c.json({ error: 'Not authenticated!' }, 401);
    }

    const [row] = await sql`
        select u.id, u.name, u.email
        from sessions s
        join users u on u.id = s.user_id
        where s.token = ${token}
            and s.expires_at > now()
    `;
    if (!row) {
        return c.json({ error: 'Not authenticated!' }, 401);
    }

    c.set('user', { id: Number(row.id), name: row.name, email: row.email });

    await next();
});


