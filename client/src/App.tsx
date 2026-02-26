// ============================================================
// App コンポーネント（アプリケーションのルート）
// 全体の状態管理・データ取得・画面切り替えを担当する
// ============================================================
import { useState, useEffect, useCallback } from "react";
import "./App.css";
import { usePlayer } from "./hooks/usePlayer";
import { useTasks } from "./hooks/useTasks";
import { useBosses } from "./hooks/useBosses";
import { Header } from "./components/layout/Header";
import { TabBar } from "./components/layout/TabBar";
import { PlayerStatus } from "./components/player/PlayerStatus";
import { InitScreen } from "./components/InitScreen";
import { TaskForm } from "./components/task/TaskForm";
import { TaskList } from "./components/task/TaskList";
import { BossForm } from "./components/boss/BossForm";
import { BossList } from "./components/boss/BossList";

function App() {
  // --- ローカル状態 ---
  const [activeTab, setActiveTab] = useState<"home" | "boss">("home"); // 現在選択中のタブ
  const [levelUpFlash, setLevelUpFlash] = useState(false);             // レベルアップ演出フラグ
  const [initialized, setInitialized] = useState(false);               // 初期データ取得完了フラグ

  // --- カスタムフックからデータ・操作関数を取得 ---
  // usePlayer: プレイヤーデータの取得・作成・更新
  const {
    player,
    isLoading: playerLoading,
    error: playerError,
    fetchPlayer,
    initializePlayer,
    setPlayer,
  } = usePlayer();

  // useTasks: タスクの CRUD 操作
  const {
    tasks,
    isLoading: tasksLoading,
    error: tasksError,
    fetchTasks,
    addTask,
    completeTask,
    deleteTask,
  } = useTasks();

  // useBosses: ボスの CRUD + 期限切れチェック
  const {
    bosses,
    isLoading: bossesLoading,
    error: bossesError,
    fetchBosses,
    addBoss,
    deleteBoss,
    checkExpired,
    setBosses,
  } = useBosses();

  // --- アプリ起動時の初期化処理 ---
  // プレイヤー・ボス・タスクのデータを順番に取得する
  const initialize = useCallback(async (): Promise<void> => {
    await fetchPlayer();
    await checkExpired();  // 期限切れボスのステータスを更新
    await fetchBosses();
    await fetchTasks();
    setInitialized(true);  // すべて取得できたら初期化完了
  }, [fetchPlayer, checkExpired, fetchBosses, fetchTasks]);

  // コンポーネントマウント時に一度だけ初期化を実行
  useEffect(() => {
    initialize();
  }, [initialize]);

  // --- タスク完了ハンドラー ---
  // タスクを完了 → XP獲得 → レベルアップ判定 → ボスダメージ計算
  // これらをまとめて処理し、UIを更新する
  const handleCompleteTask = async (taskId: string): Promise<void> => {
    try {
      const result = await completeTask(taskId);
      // サーバーから返ってきた最新のプレイヤーデータで UI を更新
      setPlayer(result.player);

      // ボスにダメージが入った場合、該当ボスの情報を更新
      if (result.boss) {
        setBosses((prev) =>
          prev.map((b) => (b.id === result.boss!.id ? result.boss! : b))
        );
      }

      // レベルアップした場合、1秒間の金色フラッシュ演出を再生
      if (result.leveledUp) {
        setLevelUpFlash(true);
        setTimeout(() => setLevelUpFlash(false), 1000);
      }

      // ボスを撃破した場合、アラートで通知
      if (result.bossDefeated) {
        alert("ボスを撃破した！");
      }
    } catch {
      // エラーは useTasks フック内で処理される
    }
  };

  // --- タスク追加ハンドラー ---
  const handleAddTask = async (
    title: string,
    bossId: string | null
  ): Promise<void> => {
    try {
      await addTask(title, bossId ?? undefined);
      // タスク追加後にボス情報を再取得（HP上限が変わる可能性があるため）
      await fetchBosses();
    } catch {
      // エラーは useTasks フック内で処理される
    }
  };

  // --- タスク削除ハンドラー ---
  const handleDeleteTask = async (taskId: string): Promise<void> => {
    try {
      await deleteTask(taskId);
      // タスク削除後にボス情報を再取得（HP上限が変わる可能性があるため）
      await fetchBosses();
    } catch {
      // エラーは useTasks フック内で処理される
    }
  };

  // --- ボス追加ハンドラー ---
  const handleAddBoss = async (
    name: string,
    dueDate: string
  ): Promise<void> => {
    try {
      await addBoss(name, dueDate);
    } catch {
      // エラーは useBosses フック内で処理される
    }
  };

  // --- ボス削除ハンドラー ---
  const handleDeleteBoss = async (bossId: string): Promise<void> => {
    try {
      await deleteBoss(bossId);
      // ボス削除後にタスク一覧を再取得（紐づいていたタスクの表示更新のため）
      await fetchTasks();
    } catch {
      // エラーは useBosses フック内で処理される
    }
  };

  // --- プレイヤー初期化ハンドラー（初期画面から呼ばれる） ---
  const handleInitialize = async (name: string): Promise<void> => {
    await initializePlayer(name);
  };

  // --- ローディング・エラー状態の集約 ---
  const isLoading = !initialized || playerLoading || tasksLoading || bossesLoading;
  const error = playerError || tasksError || bossesError;

  // --- 条件に応じた画面切り替え ---

  // プレイヤー未登録 → 初期化画面を表示
  if (initialized && !player) {
    return <InitScreen onInitialize={handleInitialize} />;
  }

  // データ読み込み中 → ローディング表示
  if (isLoading) {
    return (
      <div className="app">
        <Header />
        <div className="loading">データを読み込み中...</div>
      </div>
    );
  }

  // --- メイン画面 ---
  return (
    <div className="app">
      <Header />
      {/* プレイヤーステータス（キャラクター + レベル + XPバー） */}
      {player && (
        <PlayerStatus player={player} levelUpFlash={levelUpFlash} />
      )}
      {/* タブ切り替えバー */}
      <TabBar activeTab={activeTab} onChangeTab={setActiveTab} />

      {/* エラー表示（どのフックでエラーが出ても表示される） */}
      {error && (
        <div className="error-message">
          {error}
          <button className="btn btn-primary" onClick={initialize} style={{ marginLeft: 8, fontSize: 11 }}>
            再試行
          </button>
        </div>
      )}

      {/* ホームタブ: タスク入力フォーム + タスク一覧 */}
      {activeTab === "home" && (
        <>
          <TaskForm bosses={bosses} onSubmit={handleAddTask} />
          <TaskList
            tasks={tasks}
            bosses={bosses}
            onComplete={handleCompleteTask}
            onDelete={handleDeleteTask}
          />
        </>
      )}

      {/* ボス管理タブ: ボス追加フォーム + ボス一覧 */}
      {activeTab === "boss" && (
        <>
          <BossForm onSubmit={handleAddBoss} />
          <BossList bosses={bosses} onDelete={handleDeleteBoss} />
        </>
      )}
    </div>
  );
}

export default App;
