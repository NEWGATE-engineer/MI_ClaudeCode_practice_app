import styles from "./TabBar.module.css";

type Tab = "home" | "boss";

type Props = {
  activeTab: Tab;
  onChangeTab: (tab: Tab) => void;
};

export function TabBar({ activeTab, onChangeTab }: Props) {
  return (
    <nav className={styles.tabBar}>
      <button
        className={`${styles.tab} ${activeTab === "home" ? styles.active : ""}`}
        onClick={() => onChangeTab("home")}
      >
        ホーム
      </button>
      <button
        className={`${styles.tab} ${activeTab === "boss" ? styles.active : ""}`}
        onClick={() => onChangeTab("boss")}
      >
        ボス管理
      </button>
    </nav>
  );
}
