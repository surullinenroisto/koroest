import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { findUserByLogin, createUser, isLoginUnique } from '../db/queries.js';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;

router.post('/register', async (req, res) => {
    const { login, password, full_name, phone, email } = req.body;

    try {
        if (!login || !password || !full_name || !phone || !email) {
            return res.status(400).json({ message: 'Заполните все поля' });
        }

        const loginRegex = /^[a-zA-Z0-9]+$/;        if (!loginRegex.test(login)) {
            return res.status(400).json({ message: 'Логин: латиница и цифры, ≥6 символов' });
        }

        if (password.length < 8) {
            return res.status(400).json({ message: 'Пароль не менее 8 символов' });
        }

        const phoneRegex = /^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/;
        if (!phoneRegex.test(phone)) {
            return res.status(400).json({ message: 'Телефон: формат 8(XXX)XXX-XX-XX' });
        }

        const emailRegex = /^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: 'Неверный формат email' });
        }

        const cyrillicSpace = /^[А-Яа-яЁё\s]+$/;
        if (!cyrillicSpace.test(full_name)) {
            return res.status(400).json({ message: 'ФИО: только кириллица и пробелы' });
        }

        const isUnique = await isLoginUnique(login);
        if (!isUnique) {
            return res.status(400).json({ message: 'Логин уже существует' });
        }

        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        const user = await createUser({ login, password_hash, full_name, phone, email });

        const token = jwt.sign(
            { id: user.id, login: user.login, is_admin: user.is_admin || false },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            message: 'Регистрация успешна',
            token,
            user: {
                id: user.id,
                login: user.login,
                full_name: user.full_name,
                is_admin: user.is_admin || false
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

router.post('/login', async (req, res) => {
    const { login, password } = req.body;

    try {
        const user = await findUserByLogin(login);

        if (!user) {
            return res.status(401).json({ message: 'Неверный логин или пароль' });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: 'Неверный логин или пароль' });
        }

        const token = jwt.sign(
            { id: user.id, login: user.login, is_admin: user.is_admin },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        const { password_hash, ...userWithoutPass } = user;

        res.json({
            message: 'Авторизация успешна',
            token,
            user: userWithoutPass
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

export default router;