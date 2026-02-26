// アプリ上部に表示するヘッダーコンポーネント
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>StudyQuest</h1>
    </header>
  );
}
