const express = require('express');
const router = express.Router();
const pool = require('../models/db');
const { caiSend } = require('../models/helpers');

router.get('/categories', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id, name, parent_id, sort_order FROM cai_category ORDER BY sort_order ASC, id ASC');
        caiSend(res, 0, 'ok', rows);
    } catch (err) { caiSend(res, 1, err.message, null); }
});

module.exports = router;
