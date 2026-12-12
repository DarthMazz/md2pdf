# 図のサンプル

`mermaid` / `plantuml`（`puml`）のコードブロックは、ビルド時に図（SVG）に変換されます。
描画はローカルで行い、外部サーバーにはアクセスしません。

## Mermaid: フローチャート

```mermaid
flowchart LR
  A[Markdown] --> B{図のコードブロック?}
  B -- はい --> C[ローカルの Chrome で SVG に変換]
  B -- いいえ --> D[そのまま HTML に変換]
  C --> E[Vivliostyle で組版]
  D --> E
  E --> F[(PDF)]
```

## Mermaid: シーケンス図

```mermaid
sequenceDiagram
  participant U as ユーザー
  participant C as Vivliostyle CLI
  participant P as 図の変換処理
  U->>C: npm run build
  C->>P: Markdown を渡す
  P-->>C: SVG に置き換えた文書
  C-->>U: PDF を出力
```

## PlantUML: シーケンス図

```plantuml
@startuml
actor ユーザー
participant "Vivliostyle CLI" as CLI
database キャッシュ
ユーザー -> CLI : npm run build
CLI -> キャッシュ : 描画済みの図を探す
alt キャッシュあり
  キャッシュ --> CLI : SVG
else キャッシュなし
  CLI -> CLI : ローカルで描画
end
CLI --> ユーザー : PDF
@enduml
```

## PlantUML: クラス図（`puml`、`@startuml` 省略）

```puml
class Document {
  +title: string
  +render(): PDF
}
class Diagram {
  +type: string
  +source: string
  +toSvg(): string
}
Document "1" *-- "0..*" Diagram : 含む
```
