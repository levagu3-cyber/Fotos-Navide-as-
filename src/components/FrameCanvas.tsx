import React, { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, Move, RotateCcw } from 'lucide-react';
import { AnalyzedFrame, renderComposition } from '../utils/frameMask';
import {
  CaptionSettings,
  CardBackgroundId,
  PhotoAdjustments,
  PhotoTransform,
} from '../types';

interface FrameCanvasProps {
  frame: AnalyzedFrame | null;
  frameLoading: boolean;
  frameError: string | null;
  photo: HTMLImageElement | null;
  transform: PhotoTransform;
  onTransformChange: (next: PhotoTransform) => void;
  onResetTransform: () => void;
  adjustments: PhotoAdjustments;
  backgroundId: CardBackgroundId;
  backgroundColor: string;
  caption: CaptionSettings;
  onPickFile: (file: File) => void;
  onOpenGalleryPicker: () => void;
  onOpenCameraPicker: () => void;
}

interface PointerPoint {
  x: number;
  y: number;
}

function getDistance(a: PointerPoint, b: PointerPoint): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function getAngleDeg(a: PointerPoint, b: PointerPoint): number {
  return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
}

export const FrameCanvas: React.FC<FrameCanvasProps> = ({
  frame,
  frameLoading,
  frameError,
  photo,
  transform,
  onTransformChange,
  onResetTransform,
  adjustments,
  backgroundId,
  backgroundColor,
  caption,
  onPickFile,
  onOpenGalleryPicker,
  onOpenCameraPicker,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);

  const pointersRef = useRef<Map<number, PointerPoint>>(new Map());
  const gestureStartRef = useRef<{
    x: number;
    y: number;
    scale: number;
    rotation: number;
    startCenter: PointerPoint;
    startDistance: number;
    startAngle: number;
  } | null>(null);
  const lastTapRef = useRef<number>(0);

  // Render preview canvas whenever state changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !frame) return;

    const previewSize = 900;
    const rafId = window.requestAnimationFrame(() => {
      renderComposition({
        targetCanvas: canvas,
        size: previewSize,
        frame,
        photo,
        transform,
        adjustments,
        backgroundId,
        backgroundColor,
        caption,
        showEmptyPlaceholder: true,
      });
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [frame, photo, transform, adjustments, backgroundId, backgroundColor, caption]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!photo) return;

    // Double-tap / double-click resets framing
    if (pointersRef.current.size === 0) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        onResetTransform();
        lastTapRef.current = 0;
        return;
      }
      lastTapRef.current = now;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setIsInteracting(true);

    const pts = Array.from(pointersRef.current.values());
    if (pts.length === 1) {
      gestureStartRef.current = {
        x: transform.x,
        y: transform.y,
        scale: transform.scale,
        rotation: transform.rotation,
        startCenter: pts[0],
        startDistance: 0,
        startAngle: 0,
      };
    } else if (pts.length >= 2) {
      gestureStartRef.current = {
        x: transform.x,
        y: transform.y,
        scale: transform.scale,
        rotation: transform.rotation,
        startCenter: {
          x: (pts[0].x + pts[1].x) / 2,
          y: (pts[0].y + pts[1].y) / 2,
        },
        startDistance: getDistance(pts[0], pts[1]),
        startAngle: getAngleDeg(pts[0], pts[1]),
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!photo || !gestureStartRef.current || !pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const rect = canvasRef.current?.getBoundingClientRect();
    const displaySize = rect?.width || 400;
    const pts = Array.from(pointersRef.current.values());
    const start = gestureStartRef.current;

    if (pts.length === 1) {
      const dx = (pts[0].x - start.startCenter.x) / displaySize;
      const dy = (pts[0].y - start.startCenter.y) / displaySize;
      onTransformChange({
        ...transform,
        x: Math.max(-0.9, Math.min(0.9, start.x + dx)),
        y: Math.max(-0.9, Math.min(0.9, start.y + dy)),
      });
    } else if (pts.length >= 2 && start.startDistance > 8) {
      const center = {
        x: (pts[0].x + pts[1].x) / 2,
        y: (pts[0].y + pts[1].y) / 2,
      };
      const dist = getDistance(pts[0], pts[1]);
      const angle = getAngleDeg(pts[0], pts[1]);

      const dx = (center.x - start.startCenter.x) / displaySize;
      const dy = (center.y - start.startCenter.y) / displaySize;
      const nextScale = Math.max(0.4, Math.min(4, start.scale * (dist / start.startDistance)));
      let nextRot = start.rotation + (angle - start.startAngle);
      while (nextRot > 180) nextRot -= 360;
      while (nextRot < -180) nextRot += 360;

      onTransformChange({
        ...transform,
        x: Math.max(-0.9, Math.min(0.9, start.x + dx)),
        y: Math.max(-0.9, Math.min(0.9, start.y + dy)),
        scale: Number(nextScale.toFixed(3)),
        rotation: Math.round(nextRot),
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.delete(e.pointerId);
    const remaining = Array.from(pointersRef.current.values());
    if (remaining.length === 1) {
      gestureStartRef.current = {
        x: transform.x,
        y: transform.y,
        scale: transform.scale,
        rotation: transform.rotation,
        startCenter: remaining[0],
        startDistance: 0,
        startAngle: 0,
      };
    } else {
      gestureStartRef.current = null;
      setIsInteracting(false);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (!photo) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.07 : 0.93;
    const nextScale = Math.max(0.4, Math.min(4, transform.scale * factor));
    onTransformChange({
      ...transform,
      scale: Number(nextScale.toFixed(3)),
    });
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onPickFile(file);
    }
  };

  const hasCaption = caption.enabled && caption.text.trim().length > 0;
  // Compute vertical center percentage of the wreath opening for empty-state CTA positioning
  const holeCenterTopPct = frame
    ? hasCaption
      ? (frame.hole.cy * 0.96 + 0.03) / 1.14 * 100
      : frame.hole.cy * 100
    : 50;
  const holeCenterLeftPct = frame ? frame.hole.cx * 100 : 50;

  return (
    <div
      ref={containerRef}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingOver(true);
      }}
      onDragLeave={() => setIsDraggingOver(false)}
      onDrop={handleDrop}
      className="relative flex flex-col items-center justify-center w-full"
    >
      <div
        className={`relative w-full max-w-[440px] sm:max-w-[500px] lg:max-w-[560px] rounded-2xl overflow-hidden transition-all duration-150 ${
          backgroundId === 'transparent' ? 'checker-bg' : 'bg-white'
        } ${
          isDraggingOver
            ? 'ring-2 ring-[#164234] ring-offset-4 ring-offset-[#FAFAF8]'
            : 'shadow-[0_12px_40px_-16px_rgba(22,66,52,0.16)] border border-[#E6E9E5]'
        }`}
        style={{
          aspectRatio: hasCaption ? '1 / 1.14' : '1 / 1',
        }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          className={`w-full h-full block touch-none select-none ${
            photo ? (isInteracting ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'
          }`}
          aria-label="Lienzo de edición del marco navideño"
        />

        {frameLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/75 backdrop-blur-xs">
            <div className="flex flex-col items-center gap-2 text-[#164234]">
              <div className="w-6 h-6 border-2 border-[#164234]/25 border-t-[#164234] rounded-full animate-spin" />
              <span className="text-xs font-medium">Preparando marco…</span>
            </div>
          </div>
        )}

        {frameError && (
          <div className="absolute inset-0 flex items-center justify-center bg-white p-6 text-center">
            <p className="text-sm text-[#9E1F28] font-medium">{frameError}</p>
          </div>
        )}

        {!frameLoading && !frameError && !photo && frame && (
          <div
            className="absolute flex flex-col items-center justify-center gap-2.5 text-center px-3 -translate-x-1/2 -translate-y-1/2 w-[54%]"
            style={{
              left: `${holeCenterLeftPct}%`,
              top: `${holeCenterTopPct}%`,
            }}
          >
            <button
              type="button"
              onClick={onOpenGalleryPicker}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#164234] text-white text-sm font-medium shadow-md hover:bg-[#0f3126] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <ImagePlus className="w-4 h-4 shrink-0" />
              <span>Elegir foto</span>
            </button>
            <button
              type="button"
              onClick={onOpenCameraPicker}
              className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 rounded-lg text-xs font-medium text-[#164234] bg-white/90 hover:bg-white border border-[#DCE0DC] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5 shrink-0" />
              <span>Tomar foto</span>
            </button>
            <p className="hidden sm:block text-[11px] text-[#56635E] leading-tight">
              o arrastra una imagen aquí
            </p>
          </div>
        )}
      </div>

      {photo && (
        <div className="mt-3 flex items-center justify-between w-full max-w-[440px] sm:max-w-[500px] lg:max-w-[560px] text-xs text-[#56635E] px-1">
          <span className="inline-flex items-center gap-1.5">
            <Move className="w-3.5 h-3.5 text-[#164234]" />
            <span>Arrastra para mover · Pellizca para zoom</span>
          </span>
          <button
            type="button"
            onClick={onResetTransform}
            className="inline-flex items-center gap-1 min-h-[32px] px-2 rounded-lg text-[#164234] font-medium hover:bg-[#EEF1EC] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Centrar</span>
          </button>
        </div>
      )}
    </div>
  );
};
