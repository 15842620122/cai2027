/**
 * 姓名：【蔡美琪】 | 学号：【24001010120】 |
 * 时间：2026-12-03 | 大模型：Trae AI
 */
(function () {
    var form = document.getElementById('cai-db-form');
    var resultBox = document.getElementById('cai-result');
    var btn = document.getElementById('cai-test-btn');
    var btnText = document.getElementById('cai-btn-text');

    function caiShow(type, title, msg, extra) {
        resultBox.className = 'cai-result cai-' + type;
        var html = '<div class="cai-result-title">' + title + '</div>';
        html += '<div>' + msg + '</div>';
        if (extra) {
            html += '<pre>' + extra + '</pre>';
        }
        resultBox.innerHTML = html;
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        var data = {
            host: form.host.value.trim(),
            username: form.username.value.trim(),
            password: form.password.value,
            database: form.database.value.trim()
        };

        btn.disabled = true;
        btnText.textContent = '⏳ 连接中...';
        resultBox.className = 'cai-result cai-hidden';

        console.log('提交数据库连接请求:', { host: data.host, username: data.username, database: data.database || '(未指定)' });

        fetch('/api/db/test', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(function (res) { return res.json(); })
        .then(function (json) {
            console.log('后端响应:', json);
            if (json.code === 0) {
                var d = json.data;
                caiShow(
                    'success',
                    '✅ ' + json.msg,
                    '主机：' + d.host + '<br>' +
                    '用户：' + d.user + '<br>' +
                    '数据库：' + d.database + '<br>' +
                    'MySQL 版本：' + d.version + '<br>' +
                    '服务器时间：' + d.now
                );
            } else {
                caiShow(
                    'error',
                    '❌ ' + json.msg,
                    '请检查 MySQL 服务是否启动，用户名密码是否正确。',
                    JSON.stringify(json, null, 2)
                );
            }
        })
        .catch(function (err) {
            console.error('请求失败:', err);
            caiShow(
                'error',
                '❌ 请求失败',
                '无法连接到后端服务，请确认后端已启动（端口 9120）。',
                err.message
            );
        })
        .finally(function () {
            btn.disabled = false;
            btnText.textContent = '🔗 连接数据库';
        });
    });
})();
