# ビジュアル・UI設計

> MVP（Phase 1）のビジュアル方針: 機能優先。レトロRPG風の雰囲気はカラーパレットとフォントで最低限表現し、ドット絵・バトル演出は Phase 2 以降で追加する。

---

## 1. カラーパレット

```typescript
// styles/theme.ts

export const colors = {
  // ベース
  bg:        "#1a1a2e",   // 背景（ダークネイビー）
  panel:     "#16213e",   // パネル背景
  border:    "#e94560",   // 枠線（レッド）
  accent:    "#0f3460",   // アクセント（ディープブルー）

  // テキスト
  text:      "#eeeeee",   // メインテキスト
  textDim:   "#8892b0",   // 補助テキスト
  gold:      "#ffd700",   // 強調（ゴールド）

  // HPバー
  hpGreen:   "#4ade80",   // 残量多（50%以上）
  hpYellow:  "#fbbf24",   // 残量中（20%〜49%）
  hpRed:     "#ef4444",   // 残量少（20%未満）

  // XPバー
  xpBlue:    "#60a5fa",   // 経験値バー

  // ステータス
  defeated:  "#4ade80",   // 撃破テキスト
  failed:    "#ef4444",   // 失敗テキスト

  // ボタン
  btnPrimary:    "#0f3460",  // プライマリボタン背景
  btnDanger:     "#991b1b",  // 削除ボタン背景
  btnDisabled:   "#333333",  // 無効ボタン背景
};
```

---

## 2. フォント

```css
/* Google Fonts で読み込み */
@import url('https://fonts.googleapis.com/css2?family=DotGothic16&family=Press+Start+2P&display=swap');
```

| 用途           | フォント         | 備考                         |
| -------------- | ---------------- | ---------------------------- |
| 英数字・記号   | Press Start 2P   | ピクセルフォント             |
| 日本語テキスト | DotGothic16      | ドット風日本語フォント       |
| フォールバック | monospace        |                              |

```typescript
export const fonts = {
  primary: `"Press Start 2P", "DotGothic16", monospace`,
  // 日本語が多いUIでは DotGothic16 を先にしてもよい
  japanese: `"DotGothic16", "Press Start 2P", monospace`,
};
```

**使い分け:**

- ヘッダー・ラベル: `fonts.primary`（英語表記メイン）
- 本文・入力: `fonts.japanese`（日本語の可読性優先）

---

## 3. UIスタイル方針

### 3.1 パネル

RPGウィンドウ風のパネル。

```css
.panel {
  background: var(--color-panel);
  border: 3px solid var(--color-border);
  padding: 12px;
}

.panel-title {
  font-family: var(--font-japanese);
  font-size: 14px;
  font-weight: bold;
  color: var(--color-gold);
  border-bottom: 2px solid var(--color-accent);
  padding-bottom: 6px;
  margin-bottom: 10px;
}
```

### 3.2 ボタン

ベタ塗り + ピクセル感のあるボーダー。

```css
.btn {
  font-family: var(--font-japanese);
  font-size: 13px;
  padding: 8px 16px;
  border: 2px solid var(--color-border);
  cursor: pointer;
  transition: all 0.1s;
}

.btn:hover {
  filter: brightness(1.2);
}

.btn:active {
  transform: translateY(1px);
}

.btn-primary {
  background: var(--color-btnPrimary);
  color: var(--color-text);
}

.btn-danger {
  background: var(--color-btnDanger);
  color: var(--color-text);
}

.btn:disabled {
  background: var(--color-btnDisabled);
  color: #666;
  cursor: default;
  border-color: #444;
}
```

### 3.3 HP / XP バー

角丸なし、ピクセル感を強調。

```css
.bar-container {
  position: relative;
  background: #111;
  border: 2px solid var(--color-accent);
  height: 14px;
  width: 100%;
}

.bar-fill {
  height: 100%;
  transition: width 0.5s ease;
}

.bar-label {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  text-shadow: 1px 1px #000;
  color: var(--color-text);
}
```

### 3.4 入力フォーム

```css
.input {
  font-family: var(--font-japanese);
  font-size: 14px;
  padding: 8px 12px;
  background: #111;
  color: var(--color-text);
  border: 2px solid var(--color-accent);
  width: 100%;
}

.input:focus {
  outline: none;
  border-color: var(--color-border);
}
```

---

## 4. アニメーション（MVP最小限）

MVP では2つのアニメーションのみ実装。

### 4.1 レベルアップフラッシュ

```css
@keyframes levelUpFlash {
  0%   { background-color: transparent; }
  25%  { background-color: rgba(255, 215, 0, 0.3); }
  50%  { background-color: transparent; }
  75%  { background-color: rgba(255, 215, 0, 0.2); }
  100% { background-color: transparent; }
}

.level-up {
  animation: levelUpFlash 1s ease;
}
```

### 4.2 XP バー増加

```css
/* bar-fill の transition で対応（上記 .bar-fill 参照） */
/* width の変化を 0.5s ease でスムーズに表示 */
```

---

## 5. レスポンシブ設計

### ブレークポイント

| 幅           | 対象       | レイアウト       |
| ------------ | ---------- | ---------------- |
| 〜 480px     | スマホ     | 1カラム、フル幅  |
| 481 〜 768px | タブレット | 1カラム、余白増  |
| 769px 〜     | PC         | 最大幅600px、中央寄せ |

### モバイルファーストの方針

```css
/* ベース: モバイル */
.app {
  width: 100%;
  padding: 8px;
}

/* PC */
@media (min-width: 769px) {
  .app {
    max-width: 600px;
    margin: 0 auto;
    padding: 16px;
  }
}
```

---

## 6. Phase 2 ビジュアル拡張予定

以下は MVP には含めず、Phase 2 で追加する。

- ドット絵キャラクター（Canvas or SVG スプライト）
- RPG バトル演出（タスク完了時のダメージエフェクト）
- ボス撃破時の勝利ファンファーレ
- レベルアップ時のパーティクル演出
- ボスごとの個別ドット絵アイコン
