const express = require('express');
const router = express.Router();
const pool = require('../models/db');
const { caiSend } = require('../models/helpers');

const WEIGHTS = {
    leaf_shape: 0.25,
    leaf_arrangement: 0.20,
    flower_color: 0.15,
    inflorescence: 0.25,
    life_form: 0.15
};

router.get('/plants', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const size = parseInt(req.query.size) || 10;
        const category_id = req.query.category_id;
        const offset = (page - 1) * size;
        let where = '';
        const params = [];
        if (category_id) { where = 'WHERE p.family_id = ?'; params.push(category_id); }
        const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM cai_plant p ${where}`, params);
        const [list] = await pool.query(
            `SELECT p.*, c.name AS category_name FROM cai_plant p LEFT JOIN cai_category c ON p.family_id = c.id ${where} ORDER BY p.id ASC LIMIT ? OFFSET ?`,
            [...params, size, offset]
        );
        caiSend(res, 0, 'ok', { total, page, size, list });
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.get('/plants/:id', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT p.*, c.name AS category_name FROM cai_plant p LEFT JOIN cai_category c ON p.family_id = c.id WHERE p.id = ?',
            [req.params.id]
        );
        if (!rows.length) return caiSend(res, 1, '植物不存在', null);
        caiSend(res, 0, 'ok', rows[0]);
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.post('/plants/search-by-features', async (req, res) => {
    try {
        const q = req.body || {};
        const qKeys = Object.keys(q).filter(k => q[k] !== undefined && q[k] !== null && q[k] !== '');
        if (!qKeys.length) return caiSend(res, 0, 'ok', []);
        const [plants] = await pool.query('SELECT * FROM cai_plant');
        const results = [];
        for (const p of plants) {
            let score = 0;
            const matched = [];
            for (const key of qKeys) {
                if (WEIGHTS[key] !== undefined && String(p[key]) === String(q[key])) {
                    score += WEIGHTS[key];
                    matched.push(key);
                }
            }
            if (score > 0) {
                results.push({
                    id: p.id,
                    name: p.name,
                    family_id: p.family_id,
                    leaf_shape: p.leaf_shape,
                    leaf_arrangement: p.leaf_arrangement,
                    flower_color: p.flower_color,
                    inflorescence: p.inflorescence,
                    life_form: p.life_form,
                    habitat: p.habitat,
                    description: p.description,
                    image: p.image,
                    score_pct: Math.round(score * 100),
                    matched_features: matched
                });
            }
        }
        results.sort((a, b) => b.score_pct - a.score_pct);
        caiSend(res, 0, 'ok', results);
    } catch (err) { caiSend(res, 1, err.message, null); }
});

module.exports = router;
