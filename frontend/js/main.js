/**
 * 姓名：【蔡美琪】 | 学号：【24001010120】 |
 * 时间：2026-12-03 | 大模型：Trae AI
 */
(function () {
    var canvas = document.getElementById('cai-bg-canvas');
    var ctx = canvas.getContext('2d');
    var particles = [];
    var particleCount = 90;
    var lineDistance = 130;

    function caiResize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    caiResize();
    window.addEventListener('resize', caiResize);

    function Particle() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.6;
        this.vy = (Math.random() - 0.5) * 0.6;
        this.r = Math.random() * 1.8 + 0.6;
    }

    for (var i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    function caiDraw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (var i = 0; i < particles.length; i++) {
            var p = particles[i];
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

            ctx.beginPath();
            ctx.fillStyle = 'rgba(160, 196, 255, 0.9)';
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        }

        for (var i = 0; i < particles.length; i++) {
            for (var j = i + 1; j < particles.length; j++) {
                var p1 = particles[i];
                var p2 = particles[j];
                var dx = p1.x - p2.x;
                var dy = p1.y - p2.y;
                var dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < lineDistance) {
                    var alpha = 1 - dist / lineDistance;
                    ctx.strokeStyle = 'rgba(160, 196, 255, ' + (alpha * 0.25) + ')';
                    ctx.lineWidth = 0.6;
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(caiDraw);
    }
    caiDraw();

    console.log('蔡美琪（24001010120）的前端已加载');
    fetch('/api/')
        .then(function (res) { return res.json(); })
        .then(function (data) { console.log('后端响应：', data); })
        .catch(function (err) { console.error('请求失败：', err); });
})();
