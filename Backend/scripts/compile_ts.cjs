#!/usr/bin/env node
/**
 * TypeScript-to-CommonJS Compiler & SQLite Initializer for `CONVERT/Backend/`
 * Compiles `.ts` files in `src/` to `dist/` and verifies syntax with `node -c`.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const BACKEND_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(BACKEND_DIR, 'src');
const DIST_DIR = path.join(BACKEND_DIR, 'dist');
const PYTHON_EXE = 'C:\\Users\\ADMIN\\.cache\\codex-runtimes\\codex-primary-runtime\\dependencies\\python\\python.exe';

function stripAngleGenerics(str) {
  let out = str;
  let prev;
  do {
    prev = out;
    out = out.replace(/<[^<>]*>/g, '');
  } while (out !== prev);
  return out;
}

function transpileTsToCjs(tsCode) {
  let code = tsCode;
  // Remove interface and type declarations
  code = code.replace(/export\s+interface\s+\w+\s*\{[\s\S]*?\n\}/g, '');
  code = code.replace(/interface\s+\w+\s*\{[\s\S]*?\n\}/g, '');
  code = code.replace(/export\s+type\s+\w+\s*=[\s\S]*?;/g, '');

  // Convert imports
  code = code.replace(/import\s+\*\s+as\s+(\w+)\s+from\s+['"]([^'"]+)['"];?/g, "const $1 = require('$2');");
  code = code.replace(/import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"];?/g, (_, names, mod) => {
    if (mod.includes('/types/')) return '';
    return `const {${names}} = require('${mod}');`;
  });

  // Track exported classes and functions
  const exportedClasses = [];
  code = code.replace(/export\s+class\s+(\w+)/g, (_, name) => {
    exportedClasses.push(name);
    return `class ${name}`;
  });

  const exportedFuncs = [];
  code = code.replace(/export\s+async\s+function\s+(\w+)/g, (_, name) => {
    exportedFuncs.push(name);
    return `async function ${name}`;
  });
  code = code.replace(/export\s+function\s+(\w+)/g, (_, name) => {
    exportedFuncs.push(name);
    return `function ${name}`;
  });

  // Strip angle-bracket generics on declaration/signature lines
  code = code
    .split('\n')
    .map((line) => {
      if (/^\s*(?:<|return\s+`|\$\{)/.test(line)) {
        return line;
      }
      if (/^\s*(?:async\s+)?function\b|^\s*(?:public|private|protected)\b|new\s+Map|Promise<|Omit<|Record<|Array</.test(line)) {
        return stripAngleGenerics(line);
      }
      return line;
    })
    .join('\n');

  // Constructor parameter properties
  code = code.replace(
    /constructor\(\s*(?:private|public|protected)?\s*(?:readonly)?\s*(\w+)\s*:\s*[\w.[\]|]+\s*\)\s*\{/g,
    'constructor($1) {\n    this.$1 = $1;'
  );

  // Remove class field declarations
  code = code.replace(/^\s*(?:private|public|protected)\s+(?:readonly\s+)?(\w+)\s*:\s*[^=;\n]+;/gm, '');

  // Remove method visibility modifiers
  code = code.replace(/^(\s*)(?:public|private|protected)\s+(async\s+)?(\w+)\s*\(/gm, '$1$2$3(');

  // Strip variable type annotations
  code = code.replace(/(\b(?:const|let|var)\s+\w+)\s*:\s*[\w.[\]| ]+\s*=/g, '$1 =');

  // Strip `as Type` assertions
  code = code.replace(/\s+as\s+[\w.[\]|]+(\s*\|\s*[\w.[\]|]+)*/g, '');

  // Strip function return types `): ReturnType {`
  code = code.replace(/\)\s*:\s*[\w.[\]| ]+\s*\{/g, ') {');

  // Strip parameter type annotations inside `(...) {`
  code = code.replace(/\(([^()]*)\)\s*\{/g, (full, params) => {
    if (!params.includes(':')) return full;
    const cleaned = params
      .split(',')
      .map((p) => {
        const eqParts = p.split('=');
        const left = eqParts[0].replace(/\??\s*:\s*[\w.[\]| '\n\r]+$/, '').trim();
        return eqParts.length > 1 ? `${left} = ${eqParts.slice(1).join('=').trim()}` : left;
      })
      .join(', ');
    return `(${cleaned}) {`;
  });

  // Strip arrow function parameter type annotations `(c: Buffer) =>`
  code = code.replace(/\((\w+)\s*:\s*[\w.[\]|]+\)\s*=>/g, '($1) =>');

  for (const cls of exportedClasses) {
    code += `\nexports.${cls} = ${cls};\n`;
  }
  for (const fn of exportedFuncs) {
    code += `\nexports.${fn} = ${fn};\n`;
  }
  return `"use strict";\n${code}`;
}

function walkTs(dir) {
  let res = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) res = res.concat(walkTs(full));
    else if (entry.name.endsWith('.ts')) res.push(full);
  }
  return res;
}

function main() {
  const pyScript = path.join(BACKEND_DIR, 'scripts', 'init_sqlite_db.py');
  if (fs.existsSync(PYTHON_EXE) && fs.existsSync(pyScript)) {
    execFileSync(PYTHON_EXE, [pyScript], { stdio: 'inherit' });
  }

  const tsFiles = walkTs(SRC_DIR);
  for (const tsFile of tsFiles) {
    const rel = path.relative(SRC_DIR, tsFile).replace(/\.ts$/, '.js');
    const outFile = path.join(DIST_DIR, rel);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    const raw = fs.readFileSync(tsFile, 'utf8');
    const js = transpileTsToCjs(raw);
    fs.writeFileSync(outFile, js, 'utf8');
    execFileSync(process.execPath, ['-c', outFile], { stdio: 'inherit' });
  }
  console.log(`[TASK-003 BUILD] Compiled & syntax-verified ${tsFiles.length} TypeScript modules -> ${DIST_DIR}`);
}

main();
