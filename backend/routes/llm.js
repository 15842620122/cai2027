/**
 * 姓名：【蔡美琪】 | 学号：【24001010120】 |
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 */
const express = require('express');
const router = express.Router();
const pool = require('../models/db');
const { caiSend } = require('../models/helpers');

router.post('/llm/identify', async (req, res) => {
    try {
        const { image_base64 } = req.body || {};
        if (!image_base64) return caiSend(res, 1, '缺少 image_base64 参数', null);
        const apiKey = process.env.SILICONFLOW_KEY;
        if (!apiKey) return caiSend(res, 1, 'API Key 未配置', null);

        const imageUrl = image_base64.startsWith('data:') ? image_base64 : `data:image/jpeg;base64,${image_base64}`;

        const body = {
            model: 'Qwen/Qwen3-VL-8B-Instruct',
            messages: [
                {
                    role: 'system',
                    content: '你是"山野植物手册"的识别助手。请观察图片中植物的叶形、叶序、花色、花序、茎干特征，判断最可能的植物候选。只返回纯 JSON（不要 markdown 代码块），格式：{"candidates":[{"name":"中文名","family":"科名","confidence":0.0,"features":["特征1","特征2"]}],"note":"补充说明"}。若无法判断，candidates 为空数组。'
                },
                {
                    role: 'user',
                    content: [
                        { type: 'text', text: '请识别这张植物照片。' },
                        { type: 'image_url', image_url: { url: imageUrl } }
                    ]
                }
            ],
            stream: false,
            max_tokens: 1024
        };

        let parsed = null;
        for (let attempt = 0; attempt < 2 && !parsed; attempt++) {
            const resp = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify(body)
            });

            if (!resp.ok) {
                console.error('[LLM] API 错误:', resp.status, await resp.text());
                continue;
            }

            const data = await resp.json();
            const raw = data?.choices?.[0]?.message?.content || '';
            try {
                parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
            } catch (e) {
                const m = raw.match(/\{[\s\S]*\}/);
                try {
                    parsed = JSON.parse(m ? m[0] : '');
                } catch (e2) {
                    console.error('[LLM] 非 JSON 返回:', raw.slice(0, 300));
                }
            }
        }

        if (!parsed) {
            return caiSend(res, 1, 'AI 识别服务暂时不可用，请稍后重试或使用特征检索', null);
        }

        const candidates = parsed.candidates || [];
        const enhanced = [];
        for (const c of candidates) {
            const name = c.name || '';
            const [localRows] = await pool.query('SELECT id, name, family_id FROM cai_plant WHERE name LIKE ?', [`%${name}%`]);
            enhanced.push({ ...c, matched_local: localRows.length > 0, local_matches: localRows });
        }

        caiSend(res, 0, '识别完成', { candidates: enhanced, note: parsed.note || '' });
    } catch (err) {
        console.error('[LLM] 异常:', err);
        caiSend(res, 1, 'AI 识别服务暂时不可用，请稍后重试或使用特征检索', null);
    }
});

module.exports = router;
