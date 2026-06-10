import pool from './pool.js';

export const findUserByLogin = async (login) => {
    const result = await pool.query(
        `SELECT id, login, password_hash, full_name, phone, email, is_admin 
         FROM users WHERE login = $1`,
        [login]
    );
    return result.rows[0];
};

export const createUser = async (userData) => {
    const { login, password_hash, full_name, phone, email } = userData;
    const result = await pool.query(
        `INSERT INTO users (login, password_hash, full_name, phone, email) 
         VALUES ($1, $2, $3, $4, $5) 
         RETURNING id, login, full_name, phone, email, is_admin, created_at`,
        [login, password_hash, full_name, phone, email]
    );
    return result.rows[0];
};

export const isLoginUnique = async (login) => {
    const result = await pool.query('SELECT id FROM users WHERE login = $1', [login]);
    return result.rows.length === 0;
};


export const createApplication = async (data) => {
    const { user_id, course_name, start_date, payment_method, comment } = data;
    const result = await pool.query(
        `INSERT INTO applications (user_id, course_name, start_date, payment_method, comment, status) 
         VALUES ($1, $2, $3, $4, $5, 'Новая') 
         RETURNING *`,
        [user_id, course_name, start_date, payment_method, comment || null]
    );
    return result.rows[0];
};

export const getUserApplications = async (userId) => {
    const result = await pool.query(
        `SELECT * FROM applications 
         WHERE user_id = $1 
         ORDER BY created_at DESC`,
        [userId]
    );
    return result.rows;
};

export const getAllApplications = async () => {
    const result = await pool.query(`
        SELECT a.*, u.full_name, u.login 
        FROM applications a 
        JOIN users u ON a.user_id = u.id 
        ORDER BY a.created_at DESC
    `);
    return result.rows;
};

export const updateApplicationStatus = async (id, status) => {
    const result = await pool.query(
        `UPDATE applications SET status = $1 WHERE id = $2 RETURNING *`,
        [status, id]
    );
    return result.rows[0];
};

export const addReview = async (id, review) => {
    const result = await pool.query(
        `UPDATE applications SET review = $1 WHERE id = $2 RETURNING *`,
        [review, id]
    );
    return result.rows[0];
};