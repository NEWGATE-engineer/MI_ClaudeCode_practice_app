import { useState } from "react";
import styles from "./BossForm.module.css";

type Props = {
  onSubmit: (name: string, dueDate: string) => void;
};

function getTodayString(): string {
  return new Date().toISOString().split("T")[0];
}

export function BossForm({ onSubmit }: Props) {
  const [name, setName] = useState("");
  const [dueDate, setDueDate] = useState("");

  const today = getTodayString();
  const isValid = name.trim() !== "" && dueDate >= today;

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    if (isValid) {
      onSubmit(name.trim(), dueDate);
      setName("");
      setDueDate("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.row}>
        <input
          type="text"
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ボス名（例: 期末テスト）"
        />
      </div>
      <div className={styles.row}>
        <input
          type="date"
          className="input"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          min={today}
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={!isValid}
        >
          登録
        </button>
      </div>
    </form>
  );
}
