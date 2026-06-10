import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

console.log('DB_NAME из .env:', process.env.DB_NAME);
console.log('DB_USER из .env:', process.env.DB_USER);
console.log('DB_HOST из .env:', process.env.DB_HOST);
console.log('DB_PORT из .env:', process.env.DB_PORT);

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

pool.on('connect', () => {
    console.log('Подключено к PostgreSQL');
});

pool.on('error', (err) => {
    console.error('Ошибка БД:', err.message);
});

export default pool;