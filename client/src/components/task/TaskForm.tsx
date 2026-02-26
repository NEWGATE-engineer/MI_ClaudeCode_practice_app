import { useState } from "react";
import type { Boss } from "../../types";
import styles from "./TaskForm.module.css";

type Props = {
  bosses: Boss[];
  onSubmit: (title: string, bossId: string | null) => void;
};

export function TaskForm({ bosses, onSubmit }: Props) {
  const [title, setTitle] = useState("");
  const [bossId, setBossId] = useState<string | null>(null);

  const activeBosses = bosses.filter((b) => b.status === "active");

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    if (title.trim()) {
      onSubmit(title.trim(), bossId);
      setTitle("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.row}>
        <input
          type="text"
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="タスクを追加..."
        />
      </div>
      <div className={styles.row}>
        <select
          className="select"
          value={bossId ?? ""}
          onChange={(e) => setBossId(e.target.value || null)}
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
