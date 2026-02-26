// React の useState フック：コンポーネント内で「状態（値の変化）」を管理するために使う
import { useState } from "react";
// CSS Module を読み込み。styles.form のように使うとクラス名が自動でユニークになる
import styles from "./BossForm.module.css";

// このコンポーネントが受け取る Props（親コンポーネントから渡されるデータ）の型定義
// onSubmit: ボス名と日付を受け取って登録処理を行う関数
type Props = {
  onSubmit: (name: string, dueDate: string) => void;
};

// 今日の日付を "YYYY-MM-DD" 形式の文字列で返すヘルパー関数
// 例: "2026-02-26"
function getTodayString(): string {
  // toISOString() は "2026-02-26T12:00:00.000Z" のような形式を返すので、
  // "T" で分割して日付部分だけ取り出す
  return new Date().toISOString().split("T")[0];
}

// ボス登録フォームのコンポーネント
// Props から onSubmit を分割代入（destructuring）で受け取る
export function BossForm({ onSubmit }: Props) {
  // --- 状態管理 ---
  // name: 入力中のボス名。setName で値を更新する
  const [name, setName] = useState("");
  // dueDate: 選択中の期日。setDueDate で値を更新する
  const [dueDate, setDueDate] = useState("");

  // 今日の日付（過去の日付を選べないようにするために使う）
  const today = getTodayString();

  // --- バリデーション ---
  // ボス名が空でなく、かつ期日が今日以降ならフォームは有効
  const isValid = name.trim() !== "" && dueDate >= today;

  // --- フォーム送信時の処理 ---
  const handleSubmit = (e: React.FormEvent): void => {
    // ブラウザデフォルトのフォーム送信（ページリロード）を防ぐ
    e.preventDefault();

    if (isValid) {
      // 親コンポーネントに名前と日付を渡してボス登録を実行
      onSubmit(name.trim(), dueDate);
      // 入力欄をリセット（次の入力に備える）
      setName("");
      setDueDate("");
    }
  };

  // --- 描画（JSX） ---
  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      {/* ボス名入力 */}
      <div className={styles.row}>
        <input
          type="text"
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)} // 入力のたびに state を更新
          placeholder="ボス名（例: 期末テスト）"
        />
      </div>

      {/* 日付選択 + 登録ボタン */}
      <div className={styles.row}>
        <input
          type="date"
          className="input"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          min={today} // 今日より前の日付は選択不可
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={!isValid} // バリデーションが通らなければボタン無効化
        >
          登録
        </button>
      </div>
    </form>
  );
}
