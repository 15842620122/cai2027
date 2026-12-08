function caiSend(res, code, msg, data) { res.json({ code, msg, data }); }
function caiHashPassword(pwd) { return require('crypto').createHash('sha256').update(String(pwd)).digest('hex'); }
module.exports = { caiSend, caiHashPassword };
