import { useEffect, useLayoutEffect, useRef } from "react";
import { cn } from "../lib/utils.ts";

const DECORATION = [
  { x: 0.12, y: 0.22, color: "#ffe14a", power: 18 },
  { x: 0.84, y: 0.16, color: "#ff2d78", power: 16 },
  { x: 0.78, y: 0.74, color: "#3de7ff", power: 14 },
  { x: 0.2, y: 0.8, color: "#ffe14a", power: 12 },
  { x: 0.5, y: 0.08, color: "#ffffff", power: 8 },
];

function spray(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  power = 8,
) {
  const dots = 16 + power;
  for (let index = 0; index < dots; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.random() * (8 + power);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.18 + Math.random() * 0.38;
    ctx.beginPath();
    ctx.arc(
      x + Math.cos(angle) * radius,
      y + Math.sin(angle) * radius,
      0.7 + Math.random() * 2.2,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.globalAlpha = 0.16;
  ctx.beginPath();
  ctx.arc(x, y, 6 + power * 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function decorate(ctx: CanvasRenderingContext2D, width: number, height: number) {
  for (const spot of DECORATION) {
    spray(ctx, spot.x * width, spot.y * height, spot.color, spot.power);
  }
}

export function DrawingCanvas({
  color,
  enabled,
  clearNonce,
  className,
}: {
  color: string;
  enabled: boolean;
  clearNonce: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorRef = useRef(color);
  useLayoutEffect(() => {
    colorRef.current = color;
  }, [color]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let drawing = false;
    let last: { x: number; y: number } | null = null;
    let ready = false;

    const paint = (from: { x: number; y: number }, to: { x: number; y: number }) => {
      const distance = Math.hypot(to.x - from.x, to.y - from.y);
      const steps = Math.max(1, Math.floor(distance / 4));
      for (let step = 0; step <= steps; step += 1) {
        const amount = step / steps;
        spray(
          context,
          from.x + (to.x - from.x) * amount,
          from.y + (to.y - from.y) * amount,
          colorRef.current,
        );
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(rect.width * ratio));
      const height = Math.max(1, Math.floor(rect.height * ratio));
      if (canvas.width === width && canvas.height === height && ready) return;
      const previous = document.createElement("canvas");
      previous.width = canvas.width;
      previous.height = canvas.height;
      previous.getContext("2d")?.drawImage(canvas, 0, 0);
      canvas.width = width;
      canvas.height = height;
      context.setTransform(1, 0, 0, 1, 0, 0);
      if (!ready || previous.width <= 1) {
        context.clearRect(0, 0, width, height);
        decorate(context, width, height);
        ready = true;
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
      last = point(event);
      spray(context, last.x, last.y, colorRef.current);
    };
    const onMove = (event: PointerEvent) => {
      if (!drawing || !last) return;
      const next = point(event);
      paint(last, next);
      last = next;
    };
    const onUp = () => {
      drawing = false;
      last = null;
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
      className={cn("h-full w-full", enabled ? "touch-none" : "pointer-events-none", className)}
      aria-hidden="true"
    />
  );
}
