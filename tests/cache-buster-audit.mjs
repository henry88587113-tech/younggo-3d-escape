// 캐시버스터(?v=...) 안전 감사 — `node tests/cache-buster-audit.mjs`
//  2026-12-24 사고: 버전 태그를 일괄 치환(s/?v=[0-9A-Za-z.-]+/?v=새태그/g)하면서
//  three.module.min.js 안의 코드 `?v=.5/e`(SphereGeometry)까지 `?v=새태그/e` 로 덮어써
//  `ReferenceError: userblock1 is not defined` → 3D 진입 불가가 됐다.
//  → 모든 ?v=태그 뒤에는 닫는 따옴표/백틱/&/#/) 또는 끝·공백만 와야 한다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['.git', 'node_modules', 'tests', 'assets']);
const OK_AFTER = new Set(['', "'", '"', '`', '$', '&', '#', ')', ',', ' ', '\n', '\r', '\t', ';']);
const bad = [];
let total = 0;

function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(path.join(dir, e.name)); continue; }
    const p = path.join(dir, e.name);
    if (!/\.(js|mjs|html|css|json|webmanifest)$/.test(e.name)) continue;
    const s = fs.readFileSync(p, 'utf8');
    const re = /\?v=([A-Za-z0-9._-]*)/g;
    let m;
    while ((m = re.exec(s))) {
      total += 1;
      const after = s[re.lastIndex] || '';
      const tag = m[1] || '';
      if (/^[0-9.]+$/.test(tag)) continue; // ?v=.5/e 처럼 숫자 계산식(three.js)은 버전 태그가 아님
      if (!OK_AFTER.has(after)) {
        const ln = s.slice(0, m.index).split('\n').length;
        bad.push(`${path.relative(ROOT, p)}:${ln}  ...${s.slice(Math.max(0, m.index - 50), re.lastIndex + 40).replace(/\n/g, '\\n')}...`);
      }
    }
  }
}
walk(ROOT);

console.log(`CACHE-BUSTER AUDIT: ?v= ${total}개 · 위험 ${bad.length}개`);
bad.slice(0, 20).forEach((b) => console.log('  ✗ ' + b));
if (bad.length) { console.log(`FAIL ${bad.length}`); process.exit(1); }
console.log('PASS ✅ 모든 ?v= 캐시버스터가 문자열 안에서 끝납니다.');
