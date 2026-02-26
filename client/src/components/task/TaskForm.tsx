// ============================================================
// タスク追加フォーム
// タスク名の入力と、紐づけるボスの選択ができる
// ============================================================
import { useState } from "react";
import type { Boss } from "../../types";
import styles from "./TaskForm.module.css";

type Props = {
  bosses: Boss[];                                        // ボス一覧（ドロップダウン用）
  onSubmit: (title: string, bossId: string | null) => void; // タスク追加時に呼ばれる
};

export function TaskForm({ bosses, onSubmit }: Props) {
  const [title, setTitle] = useState("");
  const [bossId, setBossId] = useState<string | null>(null);

  // ドロップダウンにはアクティブ（挑戦中）のボスだけ表示
  const activeBosses = bosses.filter((b) => b.status === "active");

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    if (title.trim()) {
      onSubmit(title.trim(), bossId);
      setTitle(""); // タイトルだけリセット（ボス選択は維持）
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      {/* タスク名入力 */}
      <div className={styles.row}>
        <input
          type="text"
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="タスクを追加..."
        />
      </div>

      {/* ボス選択 + 追加ボタン */}
      <div className={styles.row}>
        <select
          className="select"
          value={bossId ?? ""}  // null の場合は空文字（「ボスなし」が選ばれる）
          onChange={(e) => setBossId(e.target.value || null)} // 空文字なら null に変換
        >
          <option value="">ボスなし</option>
          {activeBosses.map((boss) => (
            <option key={boss.id} value={boss.id}>
              {boss.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={!title.trim()}
        >
          追加
        </button>
      </div>
    </form>
  );
}
