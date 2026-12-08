import React, { useRef, useState } from 'react';
import {
  AtSign,
  Clock,
  Hash,
  MapPin,
  MoveDiagonal2,
  Music2,
  X,
} from 'lucide-react';
import { VideoSticker } from '../types';

interface StickerItemVisualProps {
  sticker: VideoSticker;
  compact?: boolean;
  onVotePoll?: (optionIndex: number) => void;
}

export const StickerItemVisual: React.FC<StickerItemVisualProps> = ({
  sticker,
  compact = false,
  onVotePoll,
}) => {
  const [votedIdx, setVotedIdx] = useState<number | null>(null);

  if (sticker.kind === 'emoji') {
    return (
      <span
        className={`${compact ? 'text-2xl' : 'text-5xl'} leading-none select-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]`}
      >
        {sticker.label}
      </span>
    );
  }

  if (sticker.kind === 'gif') {
    return (
      <div
        className="px-3.5 py-1.5 rounded-2xl font-display font-black tracking-tight text-white shadow-xl border-2 border-white/80 animate-bounce select-none"
        style={{
          background: `linear-gradient(135deg, ${sticker.accentColor || '#FE2C55'}, #25F4EE)`,
        }}
      >
        <span className={`${compact ? 'text-xs' : 'text-lg'} uppercase drop-shadow`}>
          {sticker.label}
        </span>
      </div>
    );
  }

  if (sticker.kind === 'poll') {
    const opts = sticker.options && sticker.options.length >= 2 ? sticker.options : ['Yes 🔥', 'No 👀'];
    const baseVotes = sticker.votes && sticker.votes.length >= 2 ? sticker.votes : [12, 8];
    const total = baseVotes[0] + baseVotes[1] + (votedIdx !== null ? 1 : 0);

    return (
      <div className="w-48 rounded-2xl bg-white text-[#161823] p-2.5 shadow-2xl border border-black/10 select-none">
        <p className="text-xs font-display font-extrabold text-center mb-2 leading-tight">
          {sticker.label}
        </p>
        <div className="space-y-1.5">
          {opts.slice(0, 2).map((opt, idx) => {
            const count = baseVotes[idx] + (votedIdx === idx ? 1 : 0);
            const pct = total > 0 ? Math.round((count / total) * 100) : 50;
            const chosen = votedIdx === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  if (!onVotePoll) return;
                  e.stopPropagation();
                  setVotedIdx(idx);
                  onVotePoll(idx);
                }}
                className={`relative w-full py-1.5 px-2.5 rounded-lg text-[11px] font-bold text-left overflow-hidden border transition-colors ${
                  chosen ? 'border-[#FE2C55]' : 'border-zinc-200 bg-zinc-100'
                }`}
              >
                {votedIdx !== null && (
                  <span
                    className="absolute inset-y-0 left-0 bg-[#FE2C55]/20 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                )}
                <span className="relative z-10 flex items-center justify-between gap-1">
                  <span className="truncate">{opt}</span>
                  {votedIdx !== null && <span className="tabular-nums">{pct}%</span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (sticker.kind === 'music') {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-black/80 backdrop-blur-md text-white border border-white/20 shadow-xl max-w-[210px] select-none">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
          style={{ backgroundColor: sticker.accentColor || '#FE2C55' }}
        >
          <Music2 className="w-4 h-4 text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-bold truncate">{sticker.label}</p>
          {sticker.secondary && (
            <p className="text-[9px] text-white/70 truncate">{sticker.secondary}</p>
          )}
        </div>
      </div>
    );
  }

  if (sticker.kind === 'location') {
    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-[#161823] font-display font-bold text-xs shadow-xl select-none">
        <MapPin className="w-3.5 h-3.5 text-[#FE2C55] shrink-0" />
        <span>{sticker.label}</span>
      </div>
    );
  }

  if (sticker.kind === 'mention') {
    const clean = sticker.label.startsWith('@') ? sticker.label : `@${sticker.label}`;
    return (
      <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FE2C55] to-[#FF6B81] text-white font-display font-extrabold text-sm shadow-xl select-none">
        <AtSign className="w-3.5 h-3.5 shrink-0" />
        <span>{clean.slice(1)}</span>
      </div>
    );
  }

  if (sticker.kind === 'hashtag') {
    const clean = sticker.label.startsWith('#') ? sticker.label : `#${sticker.label}`;
    return (
      <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-black/80 text-[#25F4EE] border border-[#25F4EE]/50 font-display font-extrabold text-sm shadow-xl select-none">
        <Hash className="w-3.5 h-3.5 shrink-0" />
        <span>{clean.slice(1)}</span>
      </div>
    );
  }

  if (sticker.kind === 'countdown') {
    return (
      <div className="px-3.5 py-2 rounded-2xl bg-gradient-to-br from-[#161823] to-[#2b1025] text-white border border-white/25 shadow-2xl text-center min-w-[140px] select-none">
        <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-[#25F4EE] uppercase tracking-wider">
          <Clock className="w-3 h-3" />
          <span>Countdown</span>
        </div>
        <p className="text-xs font-display font-bold mt-0.5 truncate">{sticker.label}</p>
        <p className="text-sm font-mono font-extrabold text-[#FACE15] mt-0.5">
          {sticker.secondary || '02d : 14h : 30m'}
        </p>
      </div>
    );
  }

  if (sticker.kind === 'badge') {
    return (
      <div
        className="px-3 py-1.5 rounded-xl font-display font-black text-sm text-white shadow-xl border border-white/30 select-none"
        style={{ backgroundColor: sticker.accentColor || '#FE2C55' }}
      >
        {sticker.label}
      </div>
    );
  }

  // Default: text sticker
  return (
    <div
      className="px-3.5 py-1.5 rounded-xl font-display font-extrabold text-base text-white shadow-xl select-none"
      style={{ backgroundColor: sticker.accentColor || 'rgba(0,0,0,0.75)' }}
    >
      {sticker.label}
    </div>
  );
};

interface StickerCanvasProps {
  stickers: VideoSticker[];
  editable?: boolean;
  onChangeStickers?: (next: VideoSticker[]) => void;
}

export const StickerCanvas: React.FC<StickerCanvasProps> = ({
  stickers,
  editable = false,
  onChangeStickers,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const dragRef = useRef<{
    id: string;
    mode: 'move' | 'transform';
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origScale: number;
    origRotation: number;
    centerPxX: number;
    centerPxY: number;
    startDist: number;
    startAngle: number;
  } | null>(null);

  const pinchRef = useRef<{
    id: string;
    startDist: number;
    startAngle: number;
    origScale: number;
    origRotation: number;
    origX: number;
    origY: number;
    midX: number;
    midY: number;
  } | null>(null);

  if (stickers.length === 0) return null;

  const updateOne = (id: string, patch: Partial<VideoSticker>) => {
    if (!onChangeStickers) return;
    onChangeStickers(stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const removeOne = (id: string) => {
    if (!onChangeStickers) return;
    onChangeStickers(stickers.filter((s) => s.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleStickerPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    s: VideoSticker,
    mode: 'move' | 'transform'
  ) => {
    if (!editable) return;
    e.stopPropagation();
    setSelectedId(s.id);

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const centerPxX = rect.left + (s.x / 100) * rect.width;
    const centerPxY = rect.top + (s.y / 100) * rect.height;
    const dx = e.clientX - centerPxX;
    const dy = e.clientY - centerPxY;

    dragRef.current = {
      id: s.id,
      mode,
      startX: e.clientX,
      startY: e.clientY,
      origX: s.x,
      origY: s.y,
      origScale: s.scale,
      origRotation: s.rotation,
      centerPxX,
      centerPxY,
      startDist: Math.max(12, Math.hypot(dx, dy)),
      startAngle: Math.atan2(dy, dx),
    };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture unavailable
    }
  };

  const handleStickerPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!editable || !dragRef.current || pinchRef.current) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const st = dragRef.current;
    if (st.mode === 'move') {
      const dxPct = ((e.clientX - st.startX) / rect.width) * 100;
      const dyPct = ((e.clientY - st.startY) / rect.height) * 100;
      updateOne(st.id, {
        x: Math.max(8, Math.min(92, st.origX + dxPct)),
        y: Math.max(10, Math.min(88, st.origY + dyPct)),
      });
    } else {
      const dx = e.clientX - st.centerPxX;
      const dy = e.clientY - st.centerPxY;
      const dist = Math.max(12, Math.hypot(dx, dy));
      const angle = Math.atan2(dy, dx);
      const nextScale = Math.max(0.5, Math.min(2.8, st.origScale * (dist / st.startDist)));
      const degDelta = ((angle - st.startAngle) * 180) / Math.PI;
      updateOne(st.id, {
        scale: Number(nextScale.toFixed(2)),
        rotation: Math.round(st.origRotation + degDelta),
      });
    }
  };

  const handleStickerPointerUp = () => {
    dragRef.current = null;
  };

  const handleStickerTouchStart = (e: React.TouchEvent<HTMLDivElement>, s: VideoSticker) => {
    if (!editable) return;
    if (e.touches.length === 2) {
      e.stopPropagation();
      dragRef.current = null;
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.max(12, Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY));
      const angle = Math.atan2(t2.clientY - t1.clientY, t2.clientX - t1.clientX);
      pinchRef.current = {
        id: s.id,
        startDist: dist,
        startAngle: angle,
        origScale: s.scale,
        origRotation: s.rotation,
        origX: s.x,
        origY: s.y,
        midX: (t1.clientX + t2.clientX) / 2,
        midY: (t1.clientY + t2.clientY) / 2,
      };
      setSelectedId(s.id);
    }
  };

  const handleStickerTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!editable || !pinchRef.current || e.touches.length !== 2) return;
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const p = pinchRef.current;
    const t1 = e.touches[0];
    const t2 = e.touches[1];
    const dist = Math.max(12, Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY));
    const angle = Math.atan2(t2.clientY - t1.clientY, t2.clientX - t1.clientX);
    const midX = (t1.clientX + t2.clientX) / 2;
    const midY = (t1.clientY + t2.clientY) / 2;

    const scaleRatio = dist / p.startDist;
    const degDelta = ((angle - p.startAngle) * 180) / Math.PI;
    const dxPct = ((midX - p.midX) / rect.width) * 100;
    const dyPct = ((midY - p.midY) / rect.height) * 100;

    updateOne(p.id, {
      scale: Number(Math.max(0.5, Math.min(2.8, p.origScale * scaleRatio)).toFixed(2)),
      rotation: Math.round(p.origRotation + degDelta),
      x: Math.max(8, Math.min(92, p.origX + dxPct)),
      y: Math.max(10, Math.min(88, p.origY + dyPct)),
    });
  };

  const handleStickerTouchEnd = () => {
    pinchRef.current = null;
  };

  return (
    <div
      ref={containerRef}
      onClick={() => {
        if (editable) setSelectedId(null);
      }}
      className={`absolute inset-0 z-20 overflow-hidden ${
        editable ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {stickers.map((s) => {
        const isSelected = editable && selectedId === s.id;
        return (
          <div
            key={s.id}
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              transform: `translate(-50%, -50%) rotate(${s.rotation}deg) scale(${s.scale})`,
              touchAction: editable ? 'none' : 'auto',
            }}
            onClick={(e) => {
              if (!editable) return;
              e.stopPropagation();
              setSelectedId(s.id);
            }}
            onPointerDown={(e) => handleStickerPointerDown(e, s, 'move')}
            onPointerMove={handleStickerPointerMove}
            onPointerUp={handleStickerPointerUp}
            onPointerCancel={handleStickerPointerUp}
            onTouchStart={(e) => handleStickerTouchStart(e, s)}
            onTouchMove={handleStickerTouchMove}
            onTouchEnd={handleStickerTouchEnd}
            className={`absolute select-none ${
              editable
                ? 'cursor-grab active:cursor-grabbing pointer-events-auto'
                : s.kind === 'poll'
                ? 'pointer-events-auto'
                : 'pointer-events-none'
            } ${
              isSelected
                ? 'ring-2 ring-[#25F4EE] ring-offset-2 ring-offset-transparent rounded-2xl p-1'
                : ''
            }`}
          >
            <StickerItemVisual
              sticker={s}
              onVotePoll={!editable && s.kind === 'poll' ? () => {} : undefined}
            />

            {/* Delete & Corner Resize/Rotate Handles when selected in Editor */}
            {isSelected && (
              <>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeOne(s.id);
                  }}
                  aria-label="Remove sticker"
                  className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-[#FE2C55] text-white flex items-center justify-center shadow-lg border border-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <div
                  onPointerDown={(e) => handleStickerPointerDown(e, s, 'transform')}
                  onPointerMove={handleStickerPointerMove}
                  onPointerUp={handleStickerPointerUp}
                  title="Drag to resize & rotate"
                  className="absolute -bottom-3 -right-3 w-6 h-6 rounded-full bg-[#25F4EE] text-black flex items-center justify-center shadow-lg border border-white cursor-nwse-resize"
                >
                  <MoveDiagonal2 className="w-3.5 h-3.5" />
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
};
