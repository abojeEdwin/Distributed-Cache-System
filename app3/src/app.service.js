import { pool } from './db.js';
const { APP_NAME, PORT } = process.env;

function logApp(message) {
    console.log(`[${APP_NAME}] ${message}`);
}


export async function handleCreateUser(req, res) {
    const { email, name, age, city } = req.body;
    if (!email || !name) {
        return res.status(400).json({ success: false, message: 'Email and name are required' });
    }

    logApp(`Storing user: ${email}`);

    try {
        const result = await pool.query(
            `INSERT INTO users (email, name, age, city)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email)
       DO UPDATE SET name = EXCLUDED.name, age = EXCLUDED.age, city = EXCLUDED.city
       RETURNING *;`,
            [email, name, age ?? null, city ?? null]
        );

        return res.json({ success: true, app: APP_NAME, user: result.rows[0] });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
}

export async function handleGetUser(req, res) {
    const { email } = req.params;
    logApp(`Fetching user: ${email}`);

    try {
        const result = await pool.query('SELECT * FROM users WHERE email = $1;', [email]);
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        return res.json({ success: true, app: APP_NAME, user: result.rows[0] });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
}

export async function handleDeleteUser(req, res) {
    const { email } = req.params;

    try {
        const result = await pool.query('DELETE FROM users WHERE email = $1 RETURNING *;', [email]);
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        return res.json({ success: true, message: 'User deleted' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
}


export async function handleGetUsers(req, res) {
    try {
        const result = await pool.query('SELECT * FROM users ORDER BY created_at DESC;');
        logApp(`Fetching all users, count: ${result.rows.length}`);
        return res.json({ success: true, app: APP_NAME, count: result.rows.length, users: result.rows });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
}

export function handleHealth(req, res) {
    return res.json({ success: true, app: APP_NAME, port: Number(PORT), status: 'healthy' });
}
