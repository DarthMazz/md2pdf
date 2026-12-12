# md2pdf

[Vivliostyle CLI](https://github.com/vivliostyle/vivliostyle-cli) を使って Markdown から PDF を生成するサンプルリポジトリです。

## 検証環境

| 項目 | バージョン |
|------|-----------|
| OS | macOS 26.5.1 |
| Node.js | v24.15.0 |
| npm | v11.12.1 |
| @vivliostyle/cli | v11.6.1 |
| @vivliostyle/theme-techbook | v3.1.1（ビルド時に自動取得） |
| @vivliostyle/theme-slide | v3.1.1（ビルド時に自動取得） |

## 必要な環境

- Node.js v24 以上（`.nvmrc` あり。`nvm use` / `fnm use` で切り替え可能）
- npm v11 以上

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
| `output/sample-techbook.pdf` | `src/sample.md` | `@vivliostyle/theme-techbook`（詰め気味に調整） | A4 |
| `output/sample-diagram.pdf` | `src/sample-diagram.md` | `@vivliostyle/theme-techbook`（詰め気味に調整） | A4 |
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
├── lib/diagrams/           # Mermaid / PlantUML の図を SVG に変換する処理
├── styles/
│   └── techbook-compact.css # techbook テーマの行間・見出し・余白を詰める上書き CSS
├── src/
│   ├── sample.md           # ドキュメント用サンプル
│   ├── sample-diagram.md   # 図（Mermaid / PlantUML）のサンプル
│   └── sample-slide.md     # スライド用サンプル
├── build/                  # 中間ファイル・図のキャッシュ（.gitignore 対象）
├── output/                 # PDF 出力先（.gitignore 対象）
└── zenn-draft.md           # Zenn 投稿用の記事下書き
```

## 構成

`npm run build` を実行すると、Vivliostyle CLI が Markdown を HTML に変換し、Chrome で組版して PDF を出力します。
図のコードブロックは、その変換の途中で本プログラムの図の変換処理（`lib/diagrams/`）が SVG に置き換えます。

```mermaid
flowchart LR
  md["Markdown"] --> vfm

  subgraph cli["Vivliostyle CLI"]
    vfm["VFM<br>Markdown → HTML"] -- HTML --> viewer["Vivliostyle.js<br>CSS 組版"]
  end

  viewer --> pdf["PDF"]

  vfm -- "図のコード" --> diagrams["図の変換処理<br>lib/diagrams/"]
  diagrams -- "SVG" --> vfm
  diagrams -- "puppeteer-core" --> chrome

  subgraph chrome["Chrome（ローカル）"]
    mermaid["mermaid"]
    plantuml["@plantuml/core"]
  end
```

- **Vivliostyle CLI**: Markdown を HTML に変換（VFM）し、Chrome 上の Vivliostyle.js で組版して PDF を出力します。Chrome は CLI が初回ビルド時にダウンロードします。
- **図の変換処理**（`lib/diagrams/`）: `vivliostyle.config.js` の `documentProcessor` で VFM に差し込んだ remark プラグインです。`mermaid` / `plantuml` のコードブロックを見つけて SVG に置き換えます。描画結果は `build/.diagram-cache/` にキャッシュします。
- **Chrome + mermaid / @plantuml/core**: 図の変換処理が、CLI と同じ Chrome を `puppeteer-core` でもう1つ起動し、`node_modules` の mermaid と @plantuml/core を読み込ませて SVG を描きます。読み込みは `127.0.0.1` の一時サーバー経由で、それ以外への通信は遮断します。

図を描画するときの流れは次のとおりです（キャッシュにない図があるときだけ Chrome を起動します）。

```mermaid
sequenceDiagram
  participant CLI as Vivliostyle CLI
  participant P as remark-diagrams.js
  participant R as renderer.js
  participant C as Chrome（ヘッドレス）
  CLI->>P: Markdown の構文木
  P->>R: mermaid / plantuml のコード
  R->>R: キャッシュを確認
  R->>C: 起動して描画ページを開く
  R->>C: mermaid・@plantuml/core を配信（127.0.0.1）
  R->>C: 図のコードを渡す
  C-->>R: SVG
  R-->>P: SVG（キャッシュにも保存）
  P-->>CLI: 図を img に置き換えた構文木
  Note over CLI: HTML に変換して組版し、PDF を出力
```

## 図（Mermaid / PlantUML）

Markdown に次のコードブロックを書くと、ビルド時に図（SVG）に変換して PDF に埋め込みます。

````markdown
```mermaid
flowchart LR
  A[Markdown] --> B[PDF]
```

```plantuml
@startuml
Alice -> Bob : Hello
@enduml
```
````

| コードブロックの言語 | 変換に使うもの |
|------------------|--------------|
| `mermaid` | [Mermaid](https://mermaid.js.org/)（npm の `mermaid`） |
| `plantuml` / `puml` | PlantUML 公式の JavaScript 版（npm の `@plantuml/core`）。`@startuml`〜`@enduml` は省略可 |

### しくみ

- 図の描画はすべてローカルで行います。Vivliostyle CLI がダウンロード済みの Chrome をヘッドレスで起動し、`node_modules` の Mermaid / PlantUML を `127.0.0.1` の一時サーバーから読み込んで SVG を作ります。
- 描画中のページから `127.0.0.1` 以外への通信はすべて遮断しているため、外部サーバー（PlantUML サーバーや CDN など）にはアクセスしません。PlantUML の `!include https://…` のような外部参照も読み込まれず、エラーになります。
- Java や Graphviz のインストールは不要です。
- 描画結果は `build/.diagram-cache/` にキャッシュされ、図の内容が変わらない限り再描画しません。
- 図の文法エラーはビルドを止めず、`WARN` としてログに出したうえで、PDF 内にエラー内容を表示します。
- 変換処理は `vivliostyle.config.js` の `documentProcessor` で、Vivliostyle の Markdown 変換（VFM）の先頭に remark プラグインとして差し込んでいます。

> **注意:** Chrome は、Vivliostyle CLI が初回ビルド時にダウンロードしたもの（macOS では `~/Library/Caches/vivliostyle/browsers/`）を使います。まだダウンロードされていない状態で図を含む Markdown をビルドするとエラーになるので、図のない Markdown で一度ビルドしてください。環境変数 `MD2PDF_CHROME_PATH` で Chrome の実行ファイルを直接指定することもできます。

## ターゲットの追加・テーマ

`vivliostyle.config.js` の配列に `pdf({...})` を1行足すだけで、出力する PDF を増やせます。

```javascript
export default defineConfig([
  // ドキュメント（デフォルトテーマ）
  pdf({ name: 'sample', entry: 'src/sample.md', size: 'A4' }),
  // 技術書風: 見出しのボーダー、コードブロックの背景色など（上書き CSS で詰め気味に調整）
  pdf({
    name: 'sample-techbook',
    entry: 'src/sample.md',
    size: 'A4',
    theme: ['@vivliostyle/theme-techbook@^3', 'styles/techbook-compact.css'],
  }),
  // スライド風: 横長レイアウト
  pdf({
    name: 'sample-slide',
    entry: 'src/sample-slide.md',
    size: '210mm 148mm', // A4 横
    theme: '@vivliostyle/theme-slide@^3',
  }),
]);
```

| 引数 | 内容 |
|-----|------|
| `name` | 出力名。`output/<name>.pdf` と `build/<name>/` に使われる |
| `entry` | 入力 Markdown |
| `size` | 用紙サイズ（`A4`、`210mm 148mm` など） |
| `theme` | テーマ（省略するとデフォルト）。配列で複数指定すると順に読み込まれ、後ろの CSS ほど優先される |

テーマは CLI がビルド時に npm から取得します。メジャーバージョンが変わって表示が崩れないよう、`@^3` を付けて 3.x 系に固定しています（CLI 8.x を使う場合は 2.x 系の `@^2` が必要です）。

### テーマの見た目を調整する

テーマの後ろに自分の CSS を並べると、テーマの CSS 変数（`--vs-…`）を上書きして見た目を調整できます。
techbook はそのままだと行間や見出しまわりの余白が大きいので、[styles/techbook-compact.css](styles/techbook-compact.css) で次のように詰めています。

| 項目 | techbook の既定値 | 調整後 |
|------|----------------|-------|
| 行間 | 1.7 | 1.5 |
| 見出しの大きさ（h1 / h2 / h3 / h4） | 2.4 / 1.8 / 1.4 / 1.2em | 1.8 / 1.4 / 1.2 / 1.05em |
| 見出し・図・引用の前後の余白 | 1 行分 | 0.6 行分 |
| ページ余白（上下 / 左右） | 25mm / 22mm | 20mm / 18mm |

本文の文字サイズ（印刷時 9pt 相当）は変えていません。用紙を A3 などに大きくしても文字サイズは変わらず余白が増えるだけなので、詰めたいときはこの CSS の値を調整してください。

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
