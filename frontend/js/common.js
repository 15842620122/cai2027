/**
 * 姓名：蔡美琪 | 学号：24001010120 |
 * 时间：2026-12-03 | 大模型：Trae AI
 */
(function (win) {
    var TOKEN_KEY = 'cai_token';
    var USER_KEY = 'cai_user';

    function caiFetch(url, opts) {
        opts = opts || {};
        opts.headers = opts.headers || {};
        var token = localStorage.getItem(TOKEN_KEY);
        if (token && !opts.headers['Authorization']) {
            opts.headers['Authorization'] = 'Bearer ' + token;
        }
        if (opts.body && typeof opts.body !== 'string') {
            opts.headers['Content-Type'] = opts.headers['Content-Type'] || 'application/json';
            opts.body = JSON.stringify(opts.body);
        }
        return fetch(url, opts).then(function (r) { return r.json(); });
    }

    function caiGetToken() { return localStorage.getItem(TOKEN_KEY); }
    function caiSetToken(t) { localStorage.setItem(TOKEN_KEY, String(t)); }
    function caiGetUser() {
        try { return JSON.parse(localStorage.getItem(USER_KEY)) || null; }
        catch (e) { return null; }
    }
    function caiSetUser(u) { localStorage.setItem(USER_KEY, JSON.stringify(u)); }
    function caiLogout() {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
    }
    function caiIsLoggedIn() { return !!localStorage.getItem(TOKEN_KEY); }

    function caiRequireLogin(redirectUrl) {
        if (!caiIsLoggedIn()) {
            location.href = '/login.html?redirect=' + encodeURIComponent(redirectUrl || location.pathname + location.search);
            return false;
        }
        return true;
    }

    function caiToast(msg, duration) {
        duration = duration || 1600;
        var el = document.createElement('div');
        el.className = 'cai-toast';
        el.textContent = msg;
        document.body.appendChild(el);
        setTimeout(function () {
            el.style.opacity = '0';
            setTimeout(function () { el.remove(); }, 200);
        }, duration);
    }

    function caiGetQuery(name) {
        var m = location.search.match(new RegExp('(?:^|[?&])' + name + '=([^&]*)'));
        return m ? decodeURIComponent(m[1]) : '';
    }

    function caiEscapeHtml(s) {
        var d = document.createElement('div');
        d.textContent = s;
        return d.innerHTML;
    }

    function caiPlantImg(plant) {
        if (plant && plant.image && plant.image.trim()) return plant.image;
        return '';
    }

    function caiEmojiByLifeForm(lf) {
        var map = { '草本': '🌿', '灌木': '🌳', '乔木': '🌲', '藤本': '🍃' };
        return map[lf] || '🌱';
    }

    function caiTopbar(title, back) {
        var h = '<div class="cai-topbar">';
        h += '<a class="cai-back" href="' + (back || '/') + '">‹</a>';
        h += '<div class="cai-title">' + title + '</div>';
        h += '<div class="cai-right"></div>';
        h += '</div>';
        return h;
    }

    function caiTabbar(active) {
        var tabs = [
            { key: 'home',     href: '/index.html',     icon: '/images/首页.png',     label: '首页' },
            { key: 'identify', href: '/identify.html',  icon: '/images/拍照识别.png', label: '识别' },
            { key: 'list',     href: '/list.html',      icon: '/images/图鉴.png',     label: '图鉴' },
            { key: 'collect',  href: '/collection.html',icon: '/images/收藏.png',     label: '收藏' },
            { key: 'mine',     href: '/profile.html',   icon: '/images/我的.png',     label: '我的' }
        ];
        var h = '<nav class="cai-tabbar">';
        tabs.forEach(function (t) {
            var iconHtml;
            if (t.icon && t.icon.indexOf('/') === 0) {
                iconHtml = '<img src="' + t.icon + '" alt="' + t.label + '" />';
            } else {
                iconHtml = '<span class="cai-tab-emoji">' + t.icon + '</span>';
            }
            h += '<a href="' + t.href + '" class="' + (active === t.key ? 'cai-active' : '') + '">';
            h += '<span class="cai-tab-icon">' + iconHtml + '</span><span>' + t.label + '</span></a>';
        });
        h += '</nav>';
        return h;
    }

    var api = {
        plants: { list: function (p, s, cid) { var q = '?page=' + p + '&size=' + s + (cid ? '&category_id=' + cid : ''); return caiFetch('/api/plants' + q); },
                  get: function (id) { return caiFetch('/api/plants/' + id); },
                  searchByFeatures: function (q) { return caiFetch('/api/plants/search-by-features', { method: 'POST', body: q }); } },
        categories: { all: function () { return caiFetch('/api/categories'); } },
        users: { register: function (u, p) { return caiFetch('/api/users/register', { method: 'POST', body: { username: u, password: p } }); },
                 login: function (u, p) { return caiFetch('/api/users/login', { method: 'POST', body: { username: u, password: p } }); },
                 profile: function () { return caiFetch('/api/users/profile'); } },
        collections: { list: function () { return caiFetch('/api/collections'); },
                       add: function (pid) { return caiFetch('/api/collections/' + pid, { method: 'POST' }); },
                       remove: function (pid) { return caiFetch('/api/collections/' + pid, { method: 'DELETE' }); } },
        admin: { stats: function () { return caiFetch('/api/admin/stats'); },
                 plants: function (p, s, kw) { var q = '?page=' + p + '&size=' + s + (kw ? '&search=' + encodeURIComponent(kw) : ''); return caiFetch('/api/admin/plants' + q); },
                 createPlant: function (d) { return caiFetch('/api/admin/plants', { method: 'POST', body: d }); },
                 updatePlant: function (id, d) { return caiFetch('/api/admin/plants/' + id, { method: 'PUT', body: d }); },
                 deletePlant: function (id) { return caiFetch('/api/admin/plants/' + id, { method: 'DELETE' }); },
                 cats: function () { return caiFetch('/api/admin/categories'); },
                 createCat: function (d) { return caiFetch('/api/admin/categories', { method: 'POST', body: d }); },
                 updateCat: function (id, d) { return caiFetch('/api/admin/categories/' + id, { method: 'PUT', body: d }); },
                 deleteCat: function (id) { return caiFetch('/api/admin/categories/' + id, { method: 'DELETE' }); },
                 users: function () { return caiFetch('/api/admin/users'); },
                 updateUser: function (id, d) { return caiFetch('/api/admin/users/' + id, { method: 'PUT', body: d }); },
                 deleteUser: function (id) { return caiFetch('/api/admin/users/' + id, { method: 'DELETE' }); } },
        llm: { identify: function (b64) { return caiFetch('/api/llm/identify', { method: 'POST', body: { image_base64: b64 } }); } }
    };

    win.CAI = {
        fetch: caiFetch,
        getToken: caiGetToken, setToken: caiSetToken,
        getUser: caiGetUser, setUser: caiSetUser, logout: caiLogout,
        isLoggedIn: caiIsLoggedIn,
        requireLogin: caiRequireLogin,
        toast: caiToast,
        getQuery: caiGetQuery,
        escapeHtml: caiEscapeHtml,
        plantImg: caiPlantImg,
        emojiByLifeForm: caiEmojiByLifeForm,
        topbar: caiTopbar,
        tabbar: caiTabbar,
        api: api
    };
})(window);
