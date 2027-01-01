// Lời giải mẫu
async function processQueue(queue, { test, maxBatch = 8, retries = 2 }) {
  const merged = [], rejected = [];

  // một lần thử: xanh ngay thì thôi, đỏ thì chạy lại tối đa `retries` lượt nữa
  async function passes(list) {
    for (let i = 0; i <= retries; i++) if (await test([...list])) return true;
    return false;
  }

  // đưa một nhóm vào trunk; trả false nếu phải dừng cả hàng
  async function land(group) {
    if (await passes([...merged, ...group])) { merged.push(...group); return true; }
    if (group.length > 1) {
      const mid = Math.ceil(group.length / 2);
      if (!(await land(group.slice(0, mid)))) return false;
      return land(group.slice(mid));            // lúc này trunk đã có phần sạch của nửa trái
    }
    if (!(await passes(merged))) return false;   // trunk tự nó đỏ: không đổ cho ai
    rejected.push(group[0]);
    return true;
  }

  let halted = false;
  for (let i = 0; i < queue.length && !halted; i += maxBatch)
    halted = !(await land(queue.slice(i, i + maxBatch)));

  const pending = queue.filter(c => !merged.includes(c) && !rejected.includes(c));
  return { merged, rejected, pending, halted };
}

export { processQueue };
