/**
 * 姓名：【蔡美琪】 | 学号：【24001010120】 |
 * 时间：2026-12-03 | 大模型：Trae AI
 */
console.log('蔡美琪（24001010120）的前端已加载');

fetch('/api/')
    .then(function(res) { return res.json(); })
    .then(function(data) { console.log('后端响应：', data); })
    .catch(function(err) { console.error('请求失败：', err); });
