// @ts-check
// `npm run build` で、ここに並べた全ての PDF を一度に生成します。
// 中間ファイル（HTML・publication.json）は build/<name>/ に出力されます。

import { VFM, defineConfig } from '@vivliostyle/cli';
import remarkDiagrams from './lib/diagrams/remark-diagrams.js';

/**
 * ```mermaid / ```plantuml（```puml）のコードブロックを図（SVG）に変換してから組版する。
 * 描画はローカルのヘッドレス Chrome で行い、外部サーバーにはアクセスしない（lib/diagrams/）。
 * @param {Parameters<typeof VFM>[0]} options
 * @param {Parameters<typeof VFM>[1]} metadata
 */
const documentProcessor = (options, metadata) =>
  VFM(
    {
      ...options,
      editPlugins: (plugins) => ({
        ...plugins,
        mdastPlugins: [remarkDiagrams, ...plugins.mdastPlugins],
      }),
    },
    metadata,
  );

const common = {
  title: 'Markdownサンプル',
  author: 'Your Name',
  language: 'ja',
  documentProcessor,
};

/**
 * @param {object} opts
 * @param {string} opts.name   出力 PDF 名（拡張子なし）。中間ファイルのディレクトリ名にも使う
 * @param {string} opts.entry  入力 Markdown
 * @param {string} opts.size   用紙サイズ
 * @param {string | string[]} [opts.theme] テーマ（省略時はデフォルト）。配列なら後ろの CSS ほど優先される
 */
const pdf = ({ name, entry, size, theme }) => ({
  ...common,
  size,
  ...(theme && { theme }),
  entry: [entry],
  workspaceDir: `build/${name}`,
  // 他ターゲットの中間ファイルを画像などのアセットとしてコピーしないようにする
  copyAsset: { excludes: ['build/**', 'output/**', 'themes/**'] },
  output: [{ path: `output/${name}.pdf`, format: /** @type {const} */ ('pdf') }],
});

// テーマは CLI がビルド時に npm から build/<name>/themes/ へ取得します。
// メジャーバージョンが変わって表示が崩れないよう、`@^3` で 3.x 系に固定しています。

// 技術書風: techbook テーマに、行間・見出し・余白を詰める上書き CSS を重ねる
const TECHBOOK = ['@vivliostyle/theme-techbook@^3', 'styles/techbook-compact.css'];

export default defineConfig([
  // ドキュメント（デフォルトテーマ）
  pdf({ name: 'sample', entry: 'src/sample.md', size: 'A4' }),
  // 技術書風
  pdf({
    name: 'sample-techbook',
    entry: 'src/sample.md',
    size: 'A4',
    theme: TECHBOOK,
  }),
  // 図（Mermaid / PlantUML）のサンプル
  pdf({
    name: 'sample-diagram',
    entry: 'src/sample-diagram.md',
    size: 'A4',
    theme: TECHBOOK,
  }),
  // スライド（A4 横）
  pdf({
    name: 'sample-slide',
    entry: 'src/sample-slide.md',
    size: '210mm 148mm',
    theme: '@vivliostyle/theme-slide@^3',
  }),
]);
