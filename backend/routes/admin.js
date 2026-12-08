const express = require('express');
const router = express.Router();
const pool = require('../models/db');
const { caiSend } = require('../models/helpers');

async function caiAdmin(req, res, next) {
    const h = req.headers.authorization || '';
    const id = h.replace(/^Bearer\s+/i, '');
    if (!id) return caiSend(res, 401, '未登录', null);
    const [rows] = await pool.query('SELECT role FROM cai_user WHERE id = ?', [id]);
    if (!rows.length) return caiSend(res, 401, '用户不存在', null);
    if (rows[0].role !== 'admin') return caiSend(res, 403, '需要管理员权限', null);
    req.user_id = id; next();
}

router.get('/admin/stats', caiAdmin, async (req, res) => {
    try {
        const [[{ plants_count }]] = await pool.query('SELECT COUNT(*) AS plants_count FROM cai_plant');
        const [[{ categories_count }]] = await pool.query('SELECT COUNT(*) AS categories_count FROM cai_category');
        const [[{ users_count }]] = await pool.query('SELECT COUNT(*) AS users_count FROM cai_user');
        const [[{ collections_count }]] = await pool.query('SELECT COUNT(*) AS collections_count FROM cai_collection');
        caiSend(res, 0, 'ok', { plants_count, categories_count, users_count, collections_count });
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.get('/admin/plants', caiAdmin, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const size = parseInt(req.query.size) || 10;
        const search = req.query.search || '';
        const offset = (page - 1) * size;
        let where = '';
        const params = [];
        if (search) { where = 'WHERE p.name LIKE ?'; params.push(`%${search}%`); }
        const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM cai_plant p ${where}`, params);
        const [list] = await pool.query(
            `SELECT p.*, c.name AS category_name FROM cai_plant p LEFT JOIN cai_category c ON p.family_id = c.id ${where} ORDER BY p.id DESC LIMIT ? OFFSET ?`,
            [...params, size, offset]
        );
        caiSend(res, 0, 'ok', { total, page, size, list });
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.post('/admin/plants', caiAdmin, async (req, res) => {
    try {
        const b = req.body;
        const [result] = await pool.query(
            `INSERT INTO cai_plant (name, family_id, leaf_shape, leaf_arrangement, flower_color, inflorescence, life_form, habitat, image, description)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [b.name, b.family_id, b.leaf_shape, b.leaf_arrangement, b.flower_color, b.inflorescence, b.life_form, b.habitat, b.image || null, b.description || null]
        );
        caiSend(res, 0, '新增成功', { id: result.insertId });
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.put('/admin/plants/:id', caiAdmin, async (req, res) => {
    try {
        const b = req.body;
        const id = req.params.id;
        const fields = [];
        const params = [];
        const allowed = ['name', 'family_id', 'leaf_shape', 'leaf_arrangement', 'flower_color', 'inflorescence', 'life_form', 'habitat', 'image', 'description'];
        for (const k of allowed) {
            if (b[k] !== undefined) { fields.push(`${k} = ?`); params.push(b[k]); }
        }
        if (!fields.length) return caiSend(res, 1, '没有要更新的字段', null);
        params.push(id);
        await pool.query(`UPDATE cai_plant SET ${fields.join(', ')} WHERE id = ?`, params);
        caiSend(res, 0, '更新成功', null);
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.delete('/admin/plants/:id', caiAdmin, async (req, res) => {
    try {
        await pool.query('DELETE FROM cai_collection WHERE plant_id = ?', [req.params.id]);
        await pool.query('DELETE FROM cai_plant WHERE id = ?', [req.params.id]);
        caiSend(res, 0, '删除成功', null);
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.get('/admin/categories', caiAdmin, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM cai_category ORDER BY sort_order ASC, id ASC');
        caiSend(res, 0, 'ok', rows);
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.post('/admin/categories', caiAdmin, async (req, res) => {
    try {
        const b = req.body;
        const [result] = await pool.query(
            'INSERT INTO cai_category (name, parent_id, sort_order) VALUES (?, ?, ?)',
            [b.name, b.parent_id || null, b.sort_order || 0]
        );
        caiSend(res, 0, '新增成功', { id: result.insertId });
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.put('/admin/categories/:id', caiAdmin, async (req, res) => {
    try {
        const b = req.body;
        const fields = [];
        const params = [];
        const allowed = ['name', 'parent_id', 'sort_order'];
        for (const k of allowed) {
            if (b[k] !== undefined) { fields.push(`${k} = ?`); params.push(b[k]); }
        }
        if (!fields.length) return caiSend(res, 1, '没有要更新的字段', null);
        params.push(req.params.id);
        await pool.query(`UPDATE cai_category SET ${fields.join(', ')} WHERE id = ?`, params);
        caiSend(res, 0, '更新成功', null);
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.delete('/admin/categories/:id', caiAdmin, async (req, res) => {
    try {
        await pool.query('UPDATE cai_plant SET family_id = NULL WHERE family_id = ?', [req.params.id]);
        await pool.query('DELETE FROM cai_category WHERE id = ?', [req.params.id]);
        caiSend(res, 0, '删除成功', null);
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.get('/admin/users', caiAdmin, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id, username, role, nickname, avatar, created_at FROM cai_user ORDER BY id ASC');
        caiSend(res, 0, 'ok', rows);
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.put('/admin/users/:id', caiAdmin, async (req, res) => {
    try {
        const b = req.body;
        const fields = [];
        const params = [];
        const allowed = ['role', 'nickname', 'avatar'];
        for (const k of allowed) {
            if (b[k] !== undefined) { fields.push(`${k} = ?`); params.push(b[k]); }
        }
        if (!fields.length) return caiSend(res, 1, '没有要更新的字段', null);
        params.push(req.params.id);
        await pool.query(`UPDATE cai_user SET ${fields.join(', ')} WHERE id = ?`, params);
        caiSend(res, 0, '更新成功', null);
    } catch (err) { caiSend(res, 1, err.message, null); }
});

router.delete('/admin/users/:id', caiAdmin, async (req, res) => {
    try {
        await pool.query('DELETE FROM cai_collection WHERE user_id = ?', [req.params.id]);
        await pool.query('DELETE FROM cai_user WHERE id = ?', [req.params.id]);
        caiSend(res, 0, '删除成功', null);
    } catch (err) { caiSend(res, 1, err.message, null); }
});

module.exports = router;
