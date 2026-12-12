// ```mermaid / ```plantuml（```puml）のコードブロックを、描画済みの SVG 画像に置き換える remark プラグイン。

import { renderDiagrams } from './renderer.js';

/** コードブロックの言語名 → 図の種類 */
const LANGS = { mermaid: 'mermaid', plantuml: 'plantuml', puml: 'plantuml' };

const FIGURE_STYLE = 'margin: 1em 0; text-align: center; break-inside: avoid;';
// 幅・高さとも紙面に収まるよう、縦横比を保ったまま縮小する（vh は Vivliostyle ではページの高さ）
const IMG_STYLE = 'width: auto; height: auto; max-width: 100%; max-height: 85vh;';

const escapeHtml = (s) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** PlantUML は @startuml〜@enduml を省略してもよいことにする */
function normalizePlantUML(code) {
  return /^\s*@start\w+/.test(code) ? code : `@startuml\n${code}\n@enduml`;
}

/**
 * SVG を <img>（data URI）として埋め込む。
 * インライン SVG だとテーマの CSS が図の中の文字に効いたり、矢印などの url(#id) 参照が
 * 組版時に解決できなかったりするため、画像として独立させる。
 */
function toImg(svg, type) {
  const src = `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;
  return `<img src="${src}" alt="${type} diagram" style="${IMG_STYLE}">`;
}

/** mdast を巡回して、図のコードブロックとその親を集める */
function collect(node, found = [], parent = null, index = 0) {
  if (node.type === 'code' && node.lang) {
    const type = LANGS[node.lang.split(/[:\s]/)[0].toLowerCase()];
    if (type) found.push({ node, parent, index, type });
  }
  node.children?.forEach((child, i) => collect(child, found, node, i));
  return found;
}

export default function remarkDiagrams() {
  return async (tree, file) => {
    const targets = collect(tree);
    if (targets.length === 0) return;

    const results = await renderDiagrams(
      targets.map(({ type, node }) => ({
        type,
        code: type === 'plantuml' ? normalizePlantUML(node.value) : node.value,
      })),
    );

    // Vivliostyle CLI がファイル名・行番号付きの WARN としてログに出す
    const warn = (node, message) => file.message(message, node);

    targets.forEach(({ node, parent, index, type }, i) => {
      const result = results[i];
      const line = node.position?.start.line ?? '?';
      let html;
      if ('svg' in result) {
        // PlantUML は文法エラーなどをエラー内容入りの図として返すので、ログにも出しておく
        if (type === 'plantuml' && result.svg.includes('[From textarea (line')) {
          warn(node, `plantuml の図にエラーがあります（${line} 行目）。PDF 内の図を確認してください。`);
        }
        html = `<figure class="diagram diagram-${type}" style="${FIGURE_STYLE}">${toImg(result.svg, type)}</figure>`;
      } else {
        const message = `${type} の図を描画できませんでした（${line} 行目）: ${result.error}`;
        warn(node, message);
        html =
          `<figure class="diagram diagram-error" style="${FIGURE_STYLE} text-align: left; border: 2px solid #c00; padding: 0.5em;">` +
          `<figcaption style="color: #c00; font-weight: bold; white-space: pre-wrap; font-size: 0.9em;">${escapeHtml(message)}</figcaption>` +
          `<pre><code>${escapeHtml(node.value)}</code></pre></figure>`;
      }
      parent.children[index] = { type: 'html', value: html };
    });
  };
}
