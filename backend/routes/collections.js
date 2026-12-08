const express = require('express');
const router = express.Router();
const pool = require('../models/db');
const { caiSend } = require('../models/helpers');

function caiAuth(req, res, next) {
    const h = req.headers.authorization || '';
    const id = h.replace(/^Bearer\s+/i, '');
    if (!id) return caiSend(res, 401, '未登录', null);
    req.user_id = id; next();
}

router.get('/collections', caiAuth, async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT c.id AS coll_id, c.created_at AS coll_time, p.*, cat.name AS category_name
             FROM cai_collection c
             JOIN cai_plant p ON c.plant_id = p.id
             LEFT JOIN cai_category cat ON p.family_id = cat.id
             WHERE c.user_id = ?
             ORDER BY c.created_at DESC`,
            [req.user_id]
        );
        caiSend(res, 0, 'ok', rows);
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.post('/collections/:plant_id', caiAuth, async (req, res) => {
    try {
        const plant_id = req.params.plant_id;
        const [plant] = await pool.query('SELECT id FROM cai_plant WHERE id = ?', [plant_id]);
        if (!plant.length) return caiSend(res, 1, '植物不存在', null);
        await pool.query('INSERT IGNORE INTO cai_collection (user_id, plant_id) VALUES (?, ?)', [req.user_id, plant_id]);
        caiSend(res, 0, '收藏成功', null);
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.delete('/collections/:plant_id', caiAuth, async (req, res) => {
    try {
        await pool.query('DELETE FROM cai_collection WHERE user_id = ? AND plant_id = ?', [req.user_id, req.params.plant_id]);
        caiSend(res, 0, '已取消收藏', null);
    } catch (err) { caiSend(res, 1, err.message, null); }
});

module.exports = router;
