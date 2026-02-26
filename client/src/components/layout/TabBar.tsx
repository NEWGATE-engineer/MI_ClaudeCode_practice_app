// ============================================================
// タブ切り替えバー（ホーム / ボス管理）
// 選択中のタブにアクティブスタイルを適用する
// ============================================================
import styles from "./TabBar.module.css";

// タブの種類を型で定義（"home" か "boss" のみ許可）
type Tab = "home" | "boss";

type Props = {
  activeTab: Tab;                    // 現在選択中のタブ
  onChangeTab: (tab: Tab) => void;   // タブが変更されたときに呼ばれる関数
};

export function TabBar({ activeTab, onChangeTab }: Props) {
  return (
    <nav className={styles.tabBar}>
      {/* テンプレートリテラルで複数のクラスを結合 */}
      {/* activeTab が "home" なら styles.active を追加してハイライト表示 */}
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
