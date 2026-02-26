import { useRef, useEffect, useState } from "react";
import { getSpriteData, SPRITE_SIZE } from "../../sprites/playerSprites";
import styles from "./CharacterSprite.module.css";

type Props = {
  level: number;
};

const SCALE = 4;
const CANVAS_SIZE = SPRITE_SIZE * SCALE;
const FRAME_INTERVAL = 600;

export function CharacterSprite({ level }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [frameIndex, setFrameIndex] = useState(0);

  const spriteData = getSpriteData(level);

  // Frame animation
  useEffect(() => {
    const timer = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % spriteData.frames.length);
    }, FRAME_INTERVAL);
    return () => clearInterval(timer);
  }, [spriteData.frames.length]);

  // Draw sprite
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    const frame = spriteData.frames[frameIndex];
    const palette = spriteData.palette;

    for (let y = 0; y < SPRITE_SIZE; y++) {
      for (let x = 0; x < SPRITE_SIZE; x++) {
        const colorIndex = frame[y][x];
        if (colorIndex === 0) continue;
        ctx.fillStyle = palette[colorIndex];
        ctx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE);
      }
    }
  }, [spriteData, frameIndex]);

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      width={CANVAS_SIZE}
      height={CANVAS_SIZE}
    />
  );
}
