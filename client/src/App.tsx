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
  const [activeTab, setActiveTab] = useState<"home" | "boss">("home");
  const [levelUpFlash, setLevelUpFlash] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const {
    player,
    isLoading: playerLoading,
    error: playerError,
    fetchPlayer,
    initializePlayer,
    setPlayer,
  } = usePlayer();

  const {
    tasks,
    isLoading: tasksLoading,
    error: tasksError,
    fetchTasks,
    addTask,
    completeTask,
    deleteTask,
  } = useTasks();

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

  // App startup
  const initialize = useCallback(async (): Promise<void> => {
    await fetchPlayer();
    await checkExpired();
    await fetchBosses();
    await fetchTasks();
    setInitialized(true);
  }, [fetchPlayer, checkExpired, fetchBosses, fetchTasks]);

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Task complete handler
  const handleCompleteTask = async (taskId: string): Promise<void> => {
    try {
      const result = await completeTask(taskId);
      setPlayer(result.player);

      if (result.boss) {
        setBosses((prev) =>
          prev.map((b) => (b.id === result.boss!.id ? result.boss! : b))
        );
      }

      if (result.leveledUp) {
        setLevelUpFlash(true);
        setTimeout(() => setLevelUpFlash(false), 1000);
      }

      if (result.bossDefeated) {
        alert("ボスを撃破した！");
      }
    } catch {
      // error is handled by useTasks hook
    }
  };

  // Task add handler
  const handleAddTask = async (
    title: string,
    bossId: string | null
  ): Promise<void> => {
    try {
      await addTask(title, bossId ?? undefined);
      await fetchBosses();
    } catch {
      // error is handled by useTasks hook
    }
  };

  // Task delete handler
  const handleDeleteTask = async (taskId: string): Promise<void> => {
    try {
      await deleteTask(taskId);
      await fetchBosses();
    } catch {
      // error is handled by useTasks hook
    }
  };

  // Boss add handler
  const handleAddBoss = async (
    name: string,
    dueDate: string
  ): Promise<void> => {
    try {
      await addBoss(name, dueDate);
    } catch {
      // error is handled by useBosses hook
    }
  };

  // Boss delete handler
  const handleDeleteBoss = async (bossId: string): Promise<void> => {
    try {
      await deleteBoss(bossId);
      await fetchTasks();
    } catch {
      // error is handled by useBosses hook
    }
  };

  // Player initialize handler
  const handleInitialize = async (name: string): Promise<void> => {
    await initializePlayer(name);
  };

  // Loading state
  const isLoading = !initialized || playerLoading || tasksLoading || bossesLoading;
  const error = playerError || tasksError || bossesError;

  // Show init screen if no player
  if (initialized && !player) {
    return <InitScreen onInitialize={handleInitialize} />;
  }

  // Loading
  if (isLoading) {
    return (
      <div className="app">
        <Header />
        <div className="loading">データを読み込み中...</div>
      </div>
    );
  }

  return (
    <div className="app">
      <Header />
      {player && (
        <PlayerStatus player={player} levelUpFlash={levelUpFlash} />
      )}
      <TabBar activeTab={activeTab} onChangeTab={setActiveTab} />

      {error && (
        <div className="error-message">
          {error}
          <button className="btn btn-primary" onClick={initialize} style={{ marginLeft: 8, fontSize: 11 }}>
            再試行
          </button>
        </div>
      )}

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
