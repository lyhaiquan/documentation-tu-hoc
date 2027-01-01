// Bản “tắt vội”: đóng cổng rồi đóng luôn tài nguyên. Viết lại cho đúng.
function createShutdown(env, opt) {
  async function handle(fn) {
    const value = await fn(new AbortController().signal);
    return { value, close: false };
  }
  async function shutdown() {
    env.stopAccepting();
    for (const r of env.resources) await r.close();
    return { aborted: 0, stuck: 0, failed: [] };
  }
  return { handle, shutdown };
}
