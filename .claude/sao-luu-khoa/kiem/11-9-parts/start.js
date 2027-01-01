// “Dịch vụ nào gọi thẳng vào chỗ chậm thì sập.” Viết lại cho đúng.
function simulate(graph, fault) {
  const names = Object.keys(graph.services).sort();
  const down = graph.calls.filter(e => e.to in fault)
    .map(e => ({ name: e.from, at: 0, via: e.to }));
  const hit = new Set(down.map(d => d.name));
  return { down, err: [], ok: names.filter(s => !hit.has(s)) };
}

function recover(graph, downNames) {
  return [];                      // “sửa xong nguyên nhân là tự hồi phục”
}

function bestCut(graph, fault) {
  const e = graph.calls.find(c => c.optional);
  return e ? { from: e.from, to: e.to } : null;
}
