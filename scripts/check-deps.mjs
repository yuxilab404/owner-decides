#!/usr/bin/env node
/**
 * 依赖方向检查（ARCHITECTURE.md §2）。
 * 扫描每一层目录里的 import / require，引用了不允许的层就失败。
 * 用法：node scripts/check-deps.mjs   （建议放进 package.json 的 "ci" 脚本）
 *
 * 套用时只改 RULES：
 *   dir    这一层的目录（相对仓库根）
 *   allow  它可以引用的其他层目录
 *   alias  （可选）别的代码用什么包名引用这一层，比如 '@app/server'
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, resolve, dirname, sep } from 'node:path';

const RULES = [
  // 示例：服务端只能引用 shared；业务模块只能引用 shared；shared 谁都不引用。
  // { dir: 'shared', allow: [] },
  // { dir: 'server', allow: ['shared'] },
  // { dir: 'modules', allow: ['shared'] },
];

const root = resolve(dirname(new URL(import.meta.url).pathname), '..');
const EXT = /\.(m?[jt]sx?|cjs)$/;
const SPEC = /(?:import|export)[^'"`]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|require\(\s*['"]([^'"]+)['"]\s*\)|^\s*import\s+['"]([^'"]+)['"]/gm;

if (RULES.length === 0) {
  console.log('check-deps: RULES 为空，跳过（套用模板后在 scripts/check-deps.mjs 里填上分层）');
  process.exit(0);
}

const layerOf = (abs) => RULES.find((r) => (abs + sep).startsWith(join(root, r.dir) + sep));
const layerByAlias = (spec) => RULES.find((r) => r.alias && (spec === r.alias || spec.startsWith(r.alias + '/')));

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (EXT.test(name)) yield p;
  }
}

const errors = [];
for (const rule of RULES) {
  const base = join(root, rule.dir);
  if (!existsSync(base)) { errors.push(`${rule.dir}: 目录不存在（RULES 写错了？）`); continue; }
  for (const file of walk(base)) {
    const src = readFileSync(file, 'utf8');
    for (const m of src.matchAll(SPEC)) {
      const spec = m[1] ?? m[2] ?? m[3] ?? m[4];
      const target = spec.startsWith('.') ? layerOf(resolve(dirname(file), spec)) : layerByAlias(spec);
      if (!target || target === rule || rule.allow.includes(target.dir)) continue;
      errors.push(`${relative(root, file)}: ${rule.dir} 不能引用 ${target.dir}（"${spec}"）`);
    }
  }
}

if (errors.length) {
  console.error('依赖方向检查失败（规则见 ARCHITECTURE.md §2）：\n  ' + errors.join('\n  '));
  process.exit(1);
}
console.log(`check-deps: ${RULES.length} 层，依赖方向正常`);
