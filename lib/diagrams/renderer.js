// Mermaid / PlantUML のソースを、ローカルのヘッドレス Chrome で SVG に変換する。
//
// - Chrome は Vivliostyle CLI がダウンロード済みのもの（OS のキャッシュディレクトリ）を使う
// - Mermaid と PlantUML（公式の JavaScript 版 @plantuml/core）は node_modules から
//   127.0.0.1 の一時 HTTP サーバーで配信する
// - ページからの通信は 127.0.0.1 以外すべて遮断するので、外部サーバーには一切アクセスしない

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

const MERMAID_DIR = path.dirname(require.resolve('mermaid/package.json'));
const PLANTUML_DIR = path.dirname(require.resolve('@plantuml/core/package.json'));
const VERSIONS = [
  'format@3', // 出力形式を変えたら上げる（キャッシュの無効化）
  `mermaid@${require('mermaid/package.json').version}`,
  `plantuml@${require('@plantuml/core/package.json').version}`,
].join(',');

const CACHE_DIR = path.resolve(process.env.MD2PDF_DIAGRAM_CACHE ?? 'build/.diagram-cache');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.wasm': 'application/wasm',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const PAGE_HTML = `<!doctype html>
<html><head><meta charset="utf-8">
<script src="/mermaid/dist/mermaid.min.js"></script>
<script src="/plantuml/viz-global.js"></script>
<script type="module">
  import { renderToString } from '/plantuml/plantuml.js';
  mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'default' });
  let seq = 0;
  // <img> で表示できるよう、幅・高さを viewBox の実寸（px）で明示する
  const finalize = (svgText) => {
    // Mermaid の SVG はラベル内に <br> など XML として不正な HTML を含むことがあるので、
    // HTML として読み込んでから XMLSerializer で正しい XML（<img> で表示できる SVG）に書き出す
    const holder = document.createElement('div');
    holder.innerHTML = svgText;
    const svg = holder.querySelector('svg');
    if (!svg) throw new Error('SVG を生成できませんでした: ' + svgText.slice(0, 200));
    const vb = (svg.getAttribute('viewBox') || '').trim().split(/[\\s,]+/).map(Number);
    if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
      svg.setAttribute('width', String(Math.ceil(vb[2])));
      svg.setAttribute('height', String(Math.ceil(vb[3])));
      svg.style.removeProperty('max-width');
    }
    if (!svg.getAttribute('xmlns')) svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    return new XMLSerializer().serializeToString(svg);
  };
  window.renderMermaid = async (code) => {
    const { svg } = await mermaid.render('mermaid-' + (++seq), code);
    return finalize(svg);
  };
  window.renderPlantUML = (code) =>
    new Promise((resolve, reject) =>
      renderToString(code.split(/\\r?\\n/), resolve, (msg) => reject(new Error(msg)))).then(finalize);
  window.diagramsReady = true;
</script>
</head><body></body></html>`;

/** 127.0.0.1 のランダムポートで、描画ページと node_modules の必要なファイルだけを配信する */
function startServer() {
  const roots = { '/mermaid/': MERMAID_DIR, '/plantuml/': PLANTUML_DIR };
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/') {
      res.writeHead(200, { 'content-type': MIME['.html'] });
      return res.end(PAGE_HTML);
    }
    for (const [prefix, dir] of Object.entries(roots)) {
      if (!url.pathname.startsWith(prefix)) continue;
      const file = path.join(dir, decodeURIComponent(url.pathname.slice(prefix.length)));
      if (!file.startsWith(dir + path.sep) || !fs.existsSync(file)) break;
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] ?? 'application/octet-stream' });
      return fs.createReadStream(file).pipe(res);
    }
    res.writeHead(404).end();
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

/** Vivliostyle CLI と同じキャッシュディレクトリから、ダウンロード済みの Chrome を探す */
async function findChrome() {
  if (process.env.MD2PDF_CHROME_PATH) return process.env.MD2PDF_CHROME_PATH;
  const { getInstalledBrowsers, Browser } = await import('@puppeteer/browsers');
  const base =
    process.platform === 'darwin'
      ? path.join(os.homedir(), 'Library', 'Caches')
      : process.platform === 'win32'
        ? (process.env.LOCALAPPDATA ?? path.join(os.homedir(), 'AppData', 'Local'))
        : (process.env.XDG_CACHE_HOME ?? path.join(os.homedir(), '.cache'));
  const cacheDir = path.join(base, 'vivliostyle', 'browsers');
  const installed = fs.existsSync(cacheDir) ? await getInstalledBrowsers({ cacheDir }) : [];
  const chrome = installed
    .filter((b) => b.browser === Browser.CHROME && fs.existsSync(b.executablePath))
    .sort((a, b) => b.buildId.localeCompare(a.buildId, undefined, { numeric: true }))[0];
  if (!chrome) {
    throw new Error(
      `図の描画に使う Chrome が見つかりません（${cacheDir}）。` +
        '図を含まない Markdown で一度 `npm run build` を実行して Chrome を取得するか、' +
        '環境変数 MD2PDF_CHROME_PATH で Chrome の実行ファイルを指定してください。',
    );
  }
  return chrome.executablePath;
}

/** 描画結果を build/.diagram-cache/ にキャッシュする */
function cachePath(type, code) {
  const hash = createHash('sha256').update(`${VERSIONS}\n${type}\n${code}`).digest('hex');
  return path.join(CACHE_DIR, `${hash.slice(0, 32)}.svg`);
}

/**
 * 図を SVG にまとめて変換する。ブラウザはキャッシュにない図があるときだけ起動し、終わったら閉じる。
 * @param {{ type: 'mermaid' | 'plantuml', code: string }[]} diagrams
 * @returns {Promise<({ svg: string } | { error: string })[]>}
 */
export async function renderDiagrams(diagrams) {
  const results = diagrams.map(({ type, code }) => {
    const file = cachePath(type, code);
    return fs.existsSync(file) ? { svg: fs.readFileSync(file, 'utf8') } : undefined;
  });
  const pending = results.flatMap((r, i) => (r ? [] : [i]));
  if (pending.length === 0) return results;

  const { launch } = await import('puppeteer-core');
  const server = await startServer();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await launch({ executablePath: await findChrome(), headless: true });
  try {
    const page = await browser.newPage();
    // ローカルサーバー以外への通信（!include の URL、外部フォントなど）はすべて遮断する
    await page.setRequestInterception(true);
    page.on('request', (req) =>
      req.url().startsWith(`${origin}/`) || req.url().startsWith('data:')
        ? req.continue()
        : req.abort('blockedbyclient'),
    );
    await page.goto(`${origin}/`);
    await page.waitForFunction(() => window.diagramsReady === true, { timeout: 60_000 });

    for (const i of pending) {
      const { type, code } = diagrams[i];
      try {
        const svg = await page.evaluate(
          (type, code) => (type === 'mermaid' ? window.renderMermaid(code) : window.renderPlantUML(code)),
          type,
          code,
        );
        fs.mkdirSync(CACHE_DIR, { recursive: true });
        fs.writeFileSync(cachePath(type, code), svg);
        results[i] = { svg };
      } catch (e) {
        // ブラウザ内のスタックトレース行（"Foo (http://127.0.0.1:…)"）は除いて、エラー文だけ残す
        const message = String(e?.message ?? e)
          .split('\n')
          .filter((l) => !/\(?https?:\/\/127\.0\.0\.1:\d+\//.test(l))
          .join('\n')
          .trim();
        results[i] = { error: message };
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  return results;
}
