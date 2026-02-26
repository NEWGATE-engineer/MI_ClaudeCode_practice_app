import { useState } from "react";
import styles from "./InitScreen.module.css";

type Props = {
  onInitialize: (name: string) => void;
};

export function InitScreen({ onInitialize }: Props) {
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    if (name.trim()) {
      onInitialize(name.trim());
    }
  };

  return (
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
            autoFocus
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!name.trim()}
          >
            冒険に出発！
          </button>
        </form>
      </div>
    </div>
  );
}
