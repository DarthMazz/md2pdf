# Vivliostyle サンプルドキュメント

これは Vivliostyle を使って Markdown から PDF を生成するサンプルです。

## 見出し2

通常の段落テキストです。**太字**や*斜体*も使えます。

### 見出し3

#### 見出し4

## リスト

### 順序なしリスト

- アイテム1
- アイテム2
  - ネストされたアイテム2-1
  - ネストされたアイテム2-2
- アイテム3

### 順序ありリスト

1. 最初のステップ
2. 次のステップ
3. 最後のステップ

## コードブロック

インラインコード: `const hello = "world"`

```javascript
function greet(name) {
  return `Hello, ${name}!`;
}

console.log(greet('Vivliostyle'));
```

```bash
# Vivliostyle で PDF を生成
npm run build
```

## 引用

> Vivliostyle は CSS 組版を使って美しい PDF を生成するオープンソースツールです。

## テーブル

| 機能         | 説明                           |
|------------|------------------------------|
| Markdown対応 | CommonMarkに基づいたMarkdownを処理   |
| CSS組版      | Web標準のCSSで印刷レイアウトを制御         |
| テーマ        | 公式・カスタムテーマで見た目を変更可能         |
| 出力形式       | PDF / WebPub（EPUB相当）         |

## リンク

[Vivliostyle 公式サイト](https://vivliostyle.org/)

---

以上がサンプルドキュメントです。
