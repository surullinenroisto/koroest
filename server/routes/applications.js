import express from 'express';
import { verifyToken, isAdmin } from '../middleware/auth.js';
import {
    createApplication,
    getUserApplications,
    getAllApplications,
    updateApplicationStatus,
    addReview
} from '../db/queries.js';
import pool from '../db/pool.js';

const router = express.Router();

router.post('/', verifyToken, async (req, res) => {
    const { course_name, start_date, payment_method, comment } = req.body;
    const user_id = req.user.id;

    try {
        if (!course_name || !start_date || !payment_method) {
            return res.status(400).json({ message: 'Заполните обязательные поля' });
        }

        const application = await createApplication({ user_id, course_name, start_date, payment_method, comment });
        res.status(201).json(application);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

router.get('/user/:userId', verifyToken, async (req, res) => {
    const { userId } = req.params;

    if (parseInt(req.user.id) !== parseInt(userId) && !req.user.is_admin) {
        return res.status(403).json({ message: 'Доступ запрещен' });
    }

    try {
        const applications = await getUserApplications(userId);
        res.json(applications);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

router.get('/admin/all', verifyToken, isAdmin, async (req, res) => {
    try {
        const applications = await getAllApplications();
        res.json(applications);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

router.patch('/admin/:id/status', verifyToken, isAdmin, async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    try {
        const application = await updateApplicationStatus(id, status);
        if (!application) {
            return res.status(404).json({ message: 'Заявка не найдена' });
        }
        res.json(application);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

router.post('/:id/review', verifyToken, async (req, res) => {
    const { id } = req.params;
    const { review } = req.body;
    const userId = req.user.id;

    try {
        const userApps = await getUserApplications(userId);
        const app = userApps.find(a => a.id == id);

        if (!app && !req.user.is_admin) {
            return res.status(403).json({ message: 'Это не ваша заявка' });
        }

        const application = await addReview(id, review);
        res.json(application);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

router.get('/reviews', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT a.review, a.course_name, u.full_name 
            FROM applications a 
            JOIN users u ON a.user_id = u.id 
            WHERE a.review IS NOT NULL AND a.review != ''
            ORDER BY a.created_at DESC
            LIMIT 10
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения отзывов:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

export default router;