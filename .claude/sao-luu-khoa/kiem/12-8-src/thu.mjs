import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { processQueue } from "./merge-queue.mjs";

const GOC = {                                   // nội dung trunk ban đầu
  "package.json": '{ "type": "module" }',
  "gia.js": "export const THUE = 0.1;\nexport const tong = x => x + x * THUE;\n",
  "gia.test.js": 'import test from "node:test";\nimport assert from "node:assert";\nimport { tong } from "./gia.js";\ntest("tong", () => assert.equal(tong(100), 110));\n',
};
const kiem = (ten, nhap, bieuThuc, mong) => `import test from "node:test";\nimport assert from "node:assert";\n${nhap}\ntest("${ten}", () => assert.equal(${bieuThuc}, ${mong}));\n`;
const THAY_DOI = {                              // mỗi thay đổi: các file nó ghi đè hoặc thêm
  "ghi-chu": { "README.md": "gia ban\n" },
  "thue-theo-phan-tram": { "gia.js": "export const THUE = 10;\nexport const tong = x => x + x * THUE / 100;\n" },
  "phi-ship": { "ship.js": "export const phi = kg => kg * 5;\n", "ship.test.js": kiem("phi", 'import { phi } from "./ship.js";', "phi(2)", 10) },
  "giam-gia-sai": { "giam.js": "export const giam = x => x - 10;\n", "giam.test.js": kiem("giam 10%", 'import { giam } from "./giam.js";', "giam(200)", 180) },
  "lam-tron": { "tron.js": "export const tron = x => Math.round(x);\n", "tron.test.js": kiem("tron", 'import { tron } from "./tron.js";', "tron(2.6)", 3) },
  "tien-thue": { "thue.js": 'import { THUE } from "./gia.js";\nexport const tienThue = x => x * THUE;\n', "thue.test.js": kiem("tien thue", 'import { tienThue } from "./thue.js";', "tienThue(100)", 10) },
};

let luot = 0;
async function test(list) {
  const dir = mkdtempSync(join(tmpdir(), "mq-"));
  try {
    const files = Object.assign({}, GOC, ...list.map(t => THAY_DOI[t]));
    for (const [ten, noiDung] of Object.entries(files)) writeFileSync(join(dir, ten), noiDung);
    const xanh = spawnSync(process.execPath, ["--test"], { cwd: dir }).status === 0;
    console.log(`lượt ${++luot}: ${xanh ? "xanh" : "đỏ  "} trunk + [${list.join(", ")}]`);
    return xanh;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

console.log(await processQueue(Object.keys(THAY_DOI), { test, maxBatch: 8, retries: 0 }));
