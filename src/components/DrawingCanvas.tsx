import { useEffect, useLayoutEffect, useRef } from "react";
import { cn } from "../lib/utils.ts";

function spray(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  const dots = 28;
  for (let index = 0; index < dots; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.random() ** 0.65 * 22;
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.12 + Math.random() * 0.38;
    ctx.beginPath();
    ctx.arc(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, 0.8 + Math.random() * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function DrawingCanvas({
  color,
  enabled,
  clearNonce,
  onSwapColor,
  className,
}: {
  color: string;
  enabled: boolean;
  clearNonce: number;
  onSwapColor?: () => void;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorRef = useRef(color);
  const swapRef = useRef(onSwapColor);
  useLayoutEffect(() => {
    colorRef.current = color;
    swapRef.current = onSwapColor;
  }, [color, onSwapColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let drawing = false;
    let moved = false;
    let last: { x: number; y: number } | null = null;
    let origin: { x: number; y: number } | null = null;

    const paint = (from: { x: number; y: number }, to: { x: number; y: number }) => {
      const distance = Math.hypot(to.x - from.x, to.y - from.y);
      const steps = Math.max(1, Math.floor(distance / 5));
      for (let step = 0; step <= steps; step += 1) {
        const amount = step / steps;
        spray(context, from.x + (to.x - from.x) * amount, from.y + (to.y - from.y) * amount, colorRef.current);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(rect.width * ratio));
      const height = Math.max(1, Math.floor(rect.height * ratio));
      if (canvas.width === width && canvas.height === height && canvas.dataset.ready === "1") return;
      const previous = document.createElement("canvas");
      previous.width = canvas.width;
      previous.height = canvas.height;
      previous.getContext("2d")?.drawImage(canvas, 0, 0);
      canvas.width = width;
      canvas.height = height;
      context.setTransform(1, 0, 0, 1, 0, 0);
      if (canvas.dataset.ready !== "1" || previous.width <= 1) {
        context.clearRect(0, 0, width, height);
        canvas.dataset.ready = "1";
        return;
      }
      context.drawImage(previous, 0, 0, width, height);
    };

    const point = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) * (canvas.width / rect.width),
        y: (event.clientY - rect.top) * (canvas.height / rect.height),
      };
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      drawing = true;
      moved = false;
      origin = point(event);
      last = origin;
    };
    const onMove = (event: PointerEvent) => {
      if (!drawing || !last || !origin) return;
      const next = point(event);
      if (Math.hypot(next.x - origin.x, next.y - origin.y) > 5) moved = true;
      if (!moved) return;
      paint(last, next);
      last = next;
    };
    const onUp = () => {
      if (drawing && !moved) swapRef.current?.();
      drawing = false;
      moved = false;
      last = null;
      origin = null;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    return () => {
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
    };
  }, [clearNonce]);

  return (
    <canvas
      ref={canvasRef}
      className={cn("h-full w-full", enabled ? "spray-cursor touch-none" : "pointer-events-none", className)}
      aria-hidden="true"
    />
  );
}
