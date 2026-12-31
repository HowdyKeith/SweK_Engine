// WebGLEngine/ai-bridge/routes/next.js -- 2026-12-30 -- what a part of the routes answers when none of them took the request, so that server.js asks the next one.
// A thing of its own, and not false: a route may end with `return anything`, and that has always meant that it took it.
module.exports = Symbol("next");
