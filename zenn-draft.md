---
title: "VivliostyleでMarkdownからPDFを生成する"
emoji: "📄"
type: "tech"
topics: ["vivliostyle", "markdown", "pdf", "nodejs"]
published: false
---

## はじめに

MarkdownファイルからPDFを生成したい場面はよくあります。本記事では **Vivliostyle CLI** を使ってMarkdown → PDF変換を行うサンプルを紹介します。

Vivliostyle はWeb標準のCSS組版エンジンをベースにしており、Markdownを美しいPDFにレンダリングできます。

## Vivliostyle とは

[Vivliostyle](https://vivliostyle.org/) はオープンソースのCSS組版エンジンです。HTMLとCSSを使って印刷物のレイアウトを制御し、PDFとして出力できます。CLIツールを使うことでMarkdownを直接入力として扱えます。

## 環境

- Node.js v20以上
- npm v10以上

## セットアップ

### 1. プロジェクトの初期化

```bash
mkdir md2pdf && cd md2pdf
npm init -y
```

### 2. Vivliostyle CLI のインストール

```bash
npm install --save-dev @vivliostyle/cli
```

### 3. 設定ファイルの作成

プロジェクトルートに `vivliostyle.config.js` を作成します。

```javascript
/** @type {import('@vivliostyle/cli').VivliostyleConfigSchema} */
module.exports = {
  title: 'ドキュメントタイトル',
  author: 'Your Name',
  language: 'ja',
  size: 'A4',
  entry: [
    'src/sample.md',
  ],
  output: [
    {
      path: 'output/sample.pdf',
      format: 'pdf',
    },
  ],
};
```

主な設定項目：

| 項目 | 説明 |
|------|------|
| `title` | ドキュメントのタイトル |
| `language` | 言語設定（`ja` で日本語） |
| `size` | 用紙サイズ（`A4`, `letter` など） |
| `entry` | 入力Markdownファイル（複数指定可） |
| `output.path` | 出力PDFのパス |

### 4. npm scripts の追加

`package.json` に以下を追加します。

```json
{
  "scripts": {
    "build": "vivliostyle build",
    "preview": "vivliostyle preview"
  }
}
```

### 5. Markdownファイルの作成

`src/sample.md` を作成します。CommonMarkに基づいた通常のMarkdown記法が使えます。

```markdown
# タイトル

## 見出し2

通常の段落テキストです。**太字**や*斜体*も使えます。

\`\`\`javascript
// コードブロックも対応
console.log('Hello, Vivliostyle!');
\`\`\`
```

## PDF生成

```bash
npm run build
```

`output/sample.pdf` が生成されます。

## ブラウザプレビュー

```bash
npm run preview
```

ブラウザが起動し、PDF変換前の組版結果をリアルタイムで確認できます。スタイル調整時に便利です。

## 複数ファイルをまとめてPDF化

`vivliostyle.config.js` の `entry` に複数ファイルを指定することで、1つのPDFにまとめられます。

```javascript
entry: [
  'src/chapter1.md',
  'src/chapter2.md',
  'src/chapter3.md',
],
```

## テーマのカスタマイズ

デフォルトテーマ以外に、公式テーマパッケージも利用できます。

```bash
npm install --save-dev @vivliostyle/theme-techbook
```

```javascript
module.exports = {
  // ...
  theme: '@vivliostyle/theme-techbook',
};
```

利用可能な公式テーマ：

- `@vivliostyle/theme-techbook` — 技術書風
- `@vivliostyle/theme-academic` — 論文風
- `@vivliostyle/theme-slide` — スライド風

### スライドテーマのページ区切り

`@vivliostyle/theme-slide` では `---`（水平線）ではなく、**`#`（h1見出し）がスライドのページ区切り**になります。

```markdown
# スライド1タイトル

スライド1の内容

# スライド2タイトル

スライド2の内容
```

`size` は横長に設定するのが一般的です。

```javascript
module.exports = {
  theme: '@vivliostyle/theme-slide',
  size: '210mm 148mm', // A4横
};
```

## まとめ

Vivliostyle CLI を使うと、以下の流れでMarkdown → PDFが実現できます。

1. `npm install --save-dev @vivliostyle/cli`
2. `vivliostyle.config.js` で入出力を設定
3. `npm run build` でPDF生成

CSS組版ベースのため、カスタムCSSでのスタイル調整も可能です。技術書やドキュメントのPDF化に活用してみてください。

## 参考リンク

- [Vivliostyle 公式サイト](https://vivliostyle.org/)
- [Vivliostyle CLI GitHub](https://github.com/vivliostyle/vivliostyle-cli)
- [Vivliostyle テーマ一覧](https://vivliostyle.org/theme/)
