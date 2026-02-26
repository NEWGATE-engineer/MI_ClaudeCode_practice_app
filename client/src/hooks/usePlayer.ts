// ============================================================
// プレイヤーデータを管理するカスタムフック
// 「カスタムフック」とは、useState や useCallback などの React フックを
// 組み合わせて、再利用しやすい形にまとめた関数のこと。
// 命名規則として必ず "use" で始める。
// ============================================================
import { useState, useCallback } from "react";
import type { Player } from "../types";
import { playerApi } from "../api/playerApi";

export function usePlayer() {
  // --- 状態（state）の定義 ---
  const [player, setPlayer] = useState<Player | null>(null); // プレイヤー情報（未取得なら null）
  const [isLoading, setIsLoading] = useState(false);          // ローディング中かどうか
  const [error, setError] = useState<string | null>(null);    // エラーメッセージ

  // サーバーからプレイヤー情報を取得する関数
  // useCallback で関数をメモ化（不要な再生成を防ぐ）
  const fetchPlayer = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await playerApi.getPlayer();
      setPlayer(data); // 取得結果を state にセット
    } catch (err) {
      // エラー時はメッセージを state にセット
      setError(err instanceof Error ? err.message : "プレイヤーの取得に失敗しました");
    } finally {
      // 成功でも失敗でもローディングを終了
      setIsLoading(false);
    }
  }, []);

  // 新規プレイヤーを作成する関数（初期化画面で名前入力後に呼ばれる）
  const initializePlayer = useCallback(async (name: string): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await playerApi.initializePlayer(name);
      setPlayer(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "プレイヤーの作成に失敗しました");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // フックの戻り値：state と操作関数をまとめて返す
  // これを使う側（App.tsx など）で分割代入して使う
  return {
    player,            // 現在のプレイヤー情報
    isLoading,         // ローディング状態
    error,             // エラーメッセージ
    fetchPlayer,       // プレイヤー取得関数
    initializePlayer,  // プレイヤー作成関数
    setPlayer,         // 直接プレイヤー情報を更新する関数（タスク完了時に使う）
  };
}
