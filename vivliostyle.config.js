// @ts-check
// `npm run build` で、ここに並べた全ての PDF を一度に生成します。
// 中間ファイル（HTML・publication.json）は build/<name>/ に出力されます。

const common = {
  title: 'Markdownサンプル',
  author: 'Your Name',
  language: 'ja',
};

/**
 * @param {object} opts
 * @param {string} opts.name   出力 PDF 名（拡張子なし）。中間ファイルのディレクトリ名にも使う
 * @param {string} opts.entry  入力 Markdown
 * @param {string} opts.size   用紙サイズ
 * @param {string} [opts.theme] テーマ（省略時はデフォルト）
 * @returns {import('@vivliostyle/cli').VivliostyleConfigSchema}
 */
const pdf = ({ name, entry, size, theme }) => ({
  ...common,
  size,
  ...(theme && { theme }),
  entry: [entry],
  workspaceDir: `build/${name}`,
  // 他ターゲットの中間ファイルを画像などのアセットとしてコピーしないようにする
  copyAsset: { excludes: ['build/**', 'output/**', 'themes/**'] },
  output: [{ path: `output/${name}.pdf`, format: 'pdf' }],
});

// テーマは CLI がビルド時に npm から build/<name>/themes/ へ取得します。
// 3.x 系は CLI 8.x と組み合わせると正しく描画されないため、`@^2` で 2.x 系に固定しています。
/** @type {import('@vivliostyle/cli').VivliostyleConfigSchema} */
module.exports = [
  // ドキュメント（デフォルトテーマ）
  pdf({ name: 'sample', entry: 'src/sample.md', size: 'A4' }),
  // 技術書風
  pdf({
    name: 'sample-techbook',
    entry: 'src/sample.md',
    size: 'A4',
    theme: '@vivliostyle/theme-techbook@^2',
  }),
  // スライド（A4 横）
  pdf({
    name: 'sample-slide',
    entry: 'src/sample-slide.md',
    size: '210mm 148mm',
    theme: '@vivliostyle/theme-slide@^2',
  }),
];
