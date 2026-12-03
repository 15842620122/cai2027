/**
 * 姓名：【蔡美琪】 | 学号：【24001010120】 |
 * 时间：2026-12-03 | 大模型：Trae AI
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 9120;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.get('/api/', (req, res) => {
    res.json({ code: 0, msg: '后端服务运行正常', data: { port: PORT } });
});

app.use((err, req, res, next) => {
    console.error(err);
    res.json({ code: 1, msg: err.message || '服务器内部错误', data: null });
});

app.listen(PORT, () => {
    console.log(`服务器启动成功：http://localhost:${PORT}`);
});
