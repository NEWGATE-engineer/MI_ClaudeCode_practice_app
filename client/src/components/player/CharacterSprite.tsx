// ============================================================
// ドット絵キャラクター描画コンポーネント
// Canvas API を使ってピクセルアートを描画し、
// 一定間隔でフレームを切り替えて待機アニメーションを実現する
// ============================================================
import { useRef, useEffect, useState } from "react";
import { getSpriteData, SPRITE_SIZE } from "../../sprites/playerSprites";
import styles from "./CharacterSprite.module.css";

type Props = {
  level: number; // プレイヤーのレベル（レベルに応じてスプライトが変わる）
};

const SCALE = 4;                         // 16px のスプライトを 4倍に拡大
const CANVAS_SIZE = SPRITE_SIZE * SCALE;  // 実際の Canvas サイズ（64px）
const FRAME_INTERVAL = 600;              // フレーム切り替え間隔（ミリ秒）

export function CharacterSprite({ level }: Props) {
  // useRef: DOM 要素（canvas）への参照を保持するフック
  // 通常の変数と違い、再レンダリングされても値が保持される
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 現在のアニメーションフレーム番号（0 または 1）
  const [frameIndex, setFrameIndex] = useState(0);

  // レベルに応じたスプライトデータ（パレットとフレーム配列）を取得
  const spriteData = getSpriteData(level);

  // --- アニメーション：一定間隔でフレームを切り替える ---
  useEffect(() => {
    // setInterval で FRAME_INTERVAL ミリ秒ごとにフレーム番号を更新
    const timer = setInterval(() => {
      // prev（前の値）を受け取り、次のフレーム番号を計算
      // % でフレーム数を超えたら 0 に戻る（ループ）
      setFrameIndex((prev) => (prev + 1) % spriteData.frames.length);
    }, FRAME_INTERVAL);

    // クリーンアップ関数：コンポーネントが消えるときにタイマーを停止
    return () => clearInterval(timer);
  }, [spriteData.frames.length]);

  // --- Canvas にスプライトを描画 ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Canvas の 2D 描画コンテキストを取得
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 前のフレームをクリア
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    const frame = spriteData.frames[frameIndex]; // 現在のフレームのピクセルデータ
    const palette = spriteData.palette;           // カラーパレット

    // 16×16 のピクセルデータを1ピクセルずつ描画
    for (let y = 0; y < SPRITE_SIZE; y++) {
      for (let x = 0; x < SPRITE_SIZE; x++) {
        const colorIndex = frame[y][x];
        if (colorIndex === 0) continue;  // 0 は透明なのでスキップ
        ctx.fillStyle = palette[colorIndex]; // パレットから色を取得
        // SCALE 倍のサイズで四角を描画（ドット感を出す）
        ctx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE);
      }
    }
  }, [spriteData, frameIndex]); // spriteData かフレームが変わるたびに再描画

  return (
    <canvas
      ref={canvasRef}              // useRef で参照を紐づけ
      className={styles.canvas}
      width={CANVAS_SIZE}          // Canvas の実際のピクセルサイズ
      height={CANVAS_SIZE}
    />
  );
}
