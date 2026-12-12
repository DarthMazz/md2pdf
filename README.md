# md2pdf

[Vivliostyle CLI](https://github.com/vivliostyle/vivliostyle-cli) を使って Markdown から PDF を生成するサンプルリポジトリです。

## 検証環境

| 項目 | バージョン |
|------|-----------|
| OS | macOS 26.5.1 |
| Node.js | v20.16.0 |
| npm | v10.8.1 |
| @vivliostyle/cli | v8.20.0 |
| @vivliostyle/theme-techbook | v2.0.2（ビルド時に自動取得） |
| @vivliostyle/theme-slide | v2.0.2（ビルド時に自動取得） |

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

`vivliostyle.config.js` に定義した全ターゲットがまとめてビルドされ、`output/` に次の PDF が出力されます。

| 出力ファイル | 入力 | テーマ | 用紙 |
|------------|------|-------|------|
| `output/sample.pdf` | `src/sample.md` | デフォルト | A4 |
| `output/sample-techbook.pdf` | `src/sample.md` | `@vivliostyle/theme-techbook` | A4 |
| `output/sample-slide.pdf` | `src/sample-slide.md` | `@vivliostyle/theme-slide` | A4 横 |

中間ファイル（HTML・`publication.json`・テーマ）はターゲットごとに `build/<名前>/` に出力されます（`.gitignore` 対象）。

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
├── build/                  # 中間ファイル（.gitignore 対象）
├── output/                 # PDF 出力先（.gitignore 対象）
└── zenn-draft.md           # Zenn 投稿用の記事下書き
```

## ターゲットの追加・テーマ

`vivliostyle.config.js` の配列に `pdf({...})` を1行足すだけで、出力する PDF を増やせます。

```javascript
module.exports = [
  // ドキュメント（デフォルトテーマ）
  pdf({ name: 'sample', entry: 'src/sample.md', size: 'A4' }),
  // 技術書風: 見出しのボーダー、コードブロックの背景色など
  pdf({
    name: 'sample-techbook',
    entry: 'src/sample.md',
    size: 'A4',
    theme: '@vivliostyle/theme-techbook@^2',
  }),
  // スライド風: 横長レイアウト
  pdf({
    name: 'sample-slide',
    entry: 'src/sample-slide.md',
    size: '210mm 148mm', // A4 横
    theme: '@vivliostyle/theme-slide@^2',
  }),
];
```

| 引数 | 内容 |
|-----|------|
| `name` | 出力名。`output/<name>.pdf` と `build/<name>/` に使われる |
| `entry` | 入力 Markdown |
| `size` | 用紙サイズ（`A4`、`210mm 148mm` など） |
| `theme` | テーマ（省略するとデフォルト） |

テーマは CLI がビルド時に npm から取得します。3.x 系のテーマは CLI 8.x では正しく描画されない（スライドが白紙になる等）ため、`@^2` を付けて 2.x 系に固定しています。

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

## 利用できるテーマ

| パッケージ | 用途 |
|-----------|------|
| `@vivliostyle/theme-techbook` | 技術書風 |
| `@vivliostyle/theme-slide` | スライド風 |

他の公式テーマは [Vivliostyle テーマ一覧](https://vivliostyle.org/theme/) を参照してください。

## 参考リンク

- [Vivliostyle 公式サイト](https://vivliostyle.org/)
- [Vivliostyle CLI GitHub](https://github.com/vivliostyle/vivliostyle-cli)
