# Vivliostyle スライドサンプル {.cover}

## CSS組版でMarkdownからスライドを作る

# Vivliostyle とは

- オープンソースのCSS組版エンジン
- HTMLとCSSで印刷レイアウトを制御
- MarkdownからPDFを生成できる

# セットアップ

```bash
# インストール
npm install --save-dev @vivliostyle/cli

# PDF生成
npm run build

# プレビュー
npm run preview
```

# 設定ファイル

```javascript
module.exports = {
  title: 'スライドタイトル',
  theme: '@vivliostyle/theme-slide',
  size: '210mm 148mm',
  entry: ['src/slide.md'],
  output: [{ path: 'output/slide.pdf' }],
};
```

# 対応するMarkdown要素

| 要素 | 記法 |
|------|------|
| 見出し（スライド区切り） | `#` |
| サブ見出し | `##` |
| リスト | `-` `1.` |
| コード | ` ``` ` |

# まとめ

- `#`（h1見出し）がスライドのページ区切りになる
- Markdownで手軽にスライドを作成できる
- `npm run preview` でリアルタイム確認
