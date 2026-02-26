// ============================================================
// 初期化画面（プレイヤー未登録時に表示される）
// プレイヤー名を入力して冒険をスタートするためのフルスクリーン画面
// ============================================================
import { useState } from "react";
import styles from "./InitScreen.module.css";

type Props = {
  onInitialize: (name: string) => void; // 名前を受け取ってプレイヤーを作成する関数
};

export function InitScreen({ onInitialize }: Props) {
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    // 空白のみの名前は受け付けない（trim で前後の空白を除去して判定）
    if (name.trim()) {
      onInitialize(name.trim());
    }
  };

  return (
    // overlay: 画面全体を覆うフルスクリーン背景
    <div className={styles.overlay}>
      <div className={styles.card}>
        <h2 className={styles.title}>冒険を始めよう！</h2>
        <p className={styles.subtitle}>プレイヤー名を入力してください</p>
        <form onSubmit={handleSubmit} className={styles.form}>
          <input
            type="text"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="名前を入力..."
            autoFocus // ページ表示時に自動でこの入力欄にフォーカス
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!name.trim()} // 名前が空ならボタン無効
          >
            冒険に出発！
          </button>
        </form>
      </div>
    </div>
  );
}
