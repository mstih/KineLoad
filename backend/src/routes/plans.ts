import { Hono } from "hono";
import sql from '../db';
import { requireAuth, type AuthUser } from "../middleware/auth";

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const plans = new Hono<{ Variables: { user: AuthUser } }>();

// for everything require authentication
plans.use('*', requireAuth);

// create a plan
plans.post('/', async (c) => {
    const user = c.get('user');
    const body = await c.req.json().catch(() => null);
    if (!body) {
        return c.json({ error: 'Invalid request' }, 400)
    }

    // clean the inputs
    const name = String(body.name ?? '').trim();
    const startDate = String(body.startDate ?? '').trim();
    const weeks = Number(body.weeks);

    const details: Record<string, string> = {};

    // check valid name input
    if (name === '') {
        details.name = 'Plan name required!';
    }

    // check valid start date input
    if (!dateRegex.test(startDate) || Number.isNaN(Date.parse(startDate))) {
        details.startDate = 'Start date not valid!'
    } else {
        // check past dates
        const start = new Date(`${startDate}T00:00:00`);
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        if (start < todayStart) {
            details.startDate = 'Start date can not be in the past!';
        }
    }

    // check valid number of weeks
    if (!Number.isInteger(weeks) || weeks < 1 || weeks > 52) {
        details.weeks = 'Weeks must be between 1 and 52!';
    }

    if (Object.keys(details).length > 0) {
        return c.json({ error: 'Invalid input.', details }, 400);
    }

    const plan = await sql.begin(async (tx) => {
        const [created] = await tx`
            insert into plans (user_id, name, start_date, weeks)
            values (${user.id}, ${name}, ${startDate}, ${weeks})
            returning id, name, start_date::text, weeks
        `;

        await tx`
            insert into weeks (plan_id, week_number)
            select ${created.id}, generate_series(1, ${weeks})
        `;
        return created;
    });

    return c.json({ plan }, 201);
});


// get all plans by user
plans.get('/', async (c) => {
    const user = c.get('user');
    const rows = await sql`
        select id, name, start_date::text, weeks, created_at
        from plans
        where user_id = ${user.id}
        order by created_at desc
    `;

    return c.json({ plans: rows })
});


// get specific plan by id
plans.get('/:id', async (c) => {
    const user = c.get('user');
    const id = Number(c.req.param('id'));
    if (!Number.isInteger(id) || id < 1) {
        return c.json({ error: 'Invalid plan ID' }, 400);
    }

    const [plan] = await sql`
        select id, name, start_date::text, weeks, created_at
        from plans
        where id = ${id}
            and user_id = ${user.id}
    `;

    if (!plan) {
        return c.json({ error: 'Plan not found!' }, 404);
    }

    const weeks = await sql`
        select id, week_number
        from weeks
        where plan_id = ${plan.id}
        order by week_number
    `;

    // get all entries for these weeks
    const weekIds = weeks.map(w => w.id);

    let strength: any[] = [];
    let endurance: any[] = [];
    let flexibility: any[] = [];

    if (weekIds.length > 0) {
        strength = await sql`select * from strength_entries where week_id in ${sql(weekIds)}`;
        endurance = await sql`select * from endurance_entries where week_id in ${sql(weekIds)}`;
        flexibility = await sql`select * from flexibility_entries where week_id in ${sql(weekIds)}`;
    }

    const strMap = new Map(strength.map(e => [e.week_id, e]));
    const endMap = new Map(endurance.map(e => [e.week_id, e]));
    const flexMap = new Map(flexibility.map(e => [e.week_id, e]));

    const weeksWithEntries = weeks.map(w => ({
        ...w,
        strength: strMap.get(w.id) || null,
        endurance: endMap.get(w.id) || null,
        flexibility: flexMap.get(w.id) || null,
    }));

    return c.json({ plan, weeks: weeksWithEntries })
});

// delete plan with matching id
plans.delete('/:id', async (c) => {
    const user = c.get('user');
    const id = Number(c.req.param('id'));
    if (!Number.isInteger(id) || id < 1) {
        return c.json({ error: 'Invalid plan ID' }, 400);
    }

    const [deleted] = await sql`
        delete from plans
        where id = ${id} and user_id = ${user.id}
        returning id
    `;

    if (!deleted) {
        return c.json({ error: 'Plan not found!' }, 400);
    }

    return c.json({ deletedId: deleted.id });
})


// enter weekly data
plans.put('/:planId/weeks/:weekId', async (c) => {
    const user = c.get('user');
    const planId = Number(c.req.param('planId'));
    const weekId = Number(c.req.param('weekId'));
    const body = await c.req.json().catch(() => null);

    if (!body || !Number.isInteger(planId) || !Number.isInteger(weekId)) {
        return c.json({ error: 'Invalid request' }, 400);
    }

    const [week] = await sql`
        select w.id
        from weeks w
        join plans p on p.id = w.plan_id
        where w.id = ${weekId}
            and p.id = ${planId}
            and p.user_id = ${user.id}
    `;

    if (!week) {
        return c.json({ error: 'Week not found!' }, 404);
    }

    const { strength, endurance, flexibility } = body;
});

export default plans;