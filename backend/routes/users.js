const express = require('express');
const router = express.Router();
const pool = require('../models/db');
const { caiSend, caiHashPassword } = require('../models/helpers');

function stripUser(u) { return { id: u.id, username: u.username, role: u.role, nickname: u.nickname, avatar: u.avatar, created_at: u.created_at }; }

router.post('/users/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return caiSend(res, 1, '用户名和密码必填', null);
        if (username.length < 3) return caiSend(res, 1, '用户名至少 3 位', null);
        if (password.length < 6) return caiSend(res, 1, '密码至少 6 位', null);
        const [exist] = await pool.query('SELECT id FROM cai_user WHERE username = ?', [username]);
        if (exist.length) return caiSend(res, 1, '用户名已存在', null);
        const hash = caiHashPassword(password);
        const nickname = req.body.nickname || username;
        const [result] = await pool.query(
            'INSERT INTO cai_user (username, password_hash, role, nickname) VALUES (?, ?, ?, ?)',
            [username, hash, 'user', nickname]
        );
        const [rows] = await pool.query('SELECT * FROM cai_user WHERE id = ?', [result.insertId]);
        const u = rows[0];
        caiSend(res, 0, '注册成功', { ...stripUser(u), token: String(u.id) });
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.post('/users/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return caiSend(res, 1, '用户名和密码必填', null);
        const [rows] = await pool.query('SELECT * FROM cai_user WHERE username = ?', [username]);
        if (!rows.length) return caiSend(res, 1, '用户名或密码错误', null);
        const u = rows[0];
        if (u.password_hash !== caiHashPassword(password)) return caiSend(res, 1, '用户名或密码错误', null);
        caiSend(res, 0, '登录成功', { ...stripUser(u), token: String(u.id) });
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.get('/users/profile', async (req, res) => {
    try {
        const h = req.headers.authorization || '';
        const id = h.replace(/^Bearer\s+/i, '');
        if (!id) return caiSend(res, 401, '未登录', null);
        const [rows] = await pool.query('SELECT * FROM cai_user WHERE id = ?', [id]);
        if (!rows.length) return caiSend(res, 1, '用户不存在', null);
        caiSend(res, 0, 'ok', stripUser(rows[0]));
    } catch (err) { caiSend(res, 1, err.message, null); }
});

module.exports = router;
