# md2pdf

[Vivliostyle CLI](https://github.com/vivliostyle/vivliostyle-cli) を使って Markdown から PDF を生成するサンプルリポジトリです。

## 検証環境

| 項目 | バージョン |
|------|-----------|
| OS | macOS 26.5.1 |
| Node.js | v20.16.0 |
| npm | v10.8.1 |
| @vivliostyle/cli | v8.20.0 |
| @vivliostyle/theme-techbook | v2.0.1 |
| @vivliostyle/theme-slide | v2.0.1 |

## 必要な環境

- Node.js v20 以上
- npm v10 以上

## セットアップ

```bash
npm install
```

初回の `npm run build` 時に Chromium（約124MB）が自動ダウンロードされます。2回目以降はキャッシュが使われます。

## 使い方

### PDF 生成

```bash
npm run build
```

`output/` ディレクトリに PDF が出力されます。

### ブラウザプレビュー

```bash
npm run preview
```

ブラウザが起動し、組版結果をリアルタイムで確認できます。スタイル調整時に便利です。

## ファイル構成

```
md2pdf/
├── vivliostyle.config.js   # 変換設定（入力・テーマ・出力）
├── src/
│   ├── sample.md           # ドキュメント用サンプル
│   └── sample-slide.md     # スライド用サンプル
├── output/                 # PDF 出力先（.gitignore 対象）
└── zenn-draft.md           # Zenn 投稿用の記事下書き
```

## テーマ

`vivliostyle.config.js` の `theme` を変更することで見た目を切り替えられます。

### デフォルト（テーマ指定なし）

シンプルな白ベースのスタイル。

```javascript
module.exports = {
  size: 'A4',
  entry: ['src/sample.md'],
  output: [{ path: 'output/sample.pdf', format: 'pdf' }],
};
```

### 技術書風（`@vivliostyle/theme-techbook`）

見出しのボーダー、コードブロックの背景色など、技術書らしいタイポグラフィ。

```javascript
module.exports = {
  size: 'A4',
  theme: '@vivliostyle/theme-techbook',
  entry: ['src/sample.md'],
  output: [{ path: 'output/sample-techbook.pdf', format: 'pdf' }],
};
```

### スライド風（`@vivliostyle/theme-slide`）

横長レイアウトのスライド形式。

```javascript
module.exports = {
  size: '210mm 148mm', // A4 横
  theme: '@vivliostyle/theme-slide',
  entry: ['src/sample-slide.md'],
  output: [{ path: 'output/sample-slide.pdf', format: 'pdf' }],
};
```

> **注意:** スライドテーマでは `---`（水平線）はページ区切りになりません。
> `#`（h1 見出し）が1スライド1ページの区切りになります。
>
> ```markdown
> # スライド1
>
> 内容...
>
> # スライド2
>
> 内容...
> ```

## インストール済みテーマ

| パッケージ | 用途 |
|-----------|------|
| `@vivliostyle/theme-techbook` | 技術書風 |
| `@vivliostyle/theme-slide` | スライド風 |

他の公式テーマは [Vivliostyle テーマ一覧](https://vivliostyle.org/theme/) を参照してください。

## 参考リンク

- [Vivliostyle 公式サイト](https://vivliostyle.org/)
- [Vivliostyle CLI GitHub](https://github.com/vivliostyle/vivliostyle-cli)
