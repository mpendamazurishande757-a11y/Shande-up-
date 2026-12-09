import React, { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { SoundTrack, VideoItem } from '../types';
import { computeCombinedVideoFilterCss, EffectVisualOverlay } from '../utils/filtersAndEffects';
import { loadMediaBlobUrl } from '../utils/mediaStore';

import { SOUND_TRACKS } from '../data/seedData';
import { soundEngine } from '../utils/audio';
import { StickerCanvas } from './StickerLayer';

interface SmartVideoPlayerProps {
  video: VideoItem;
  sounds?: SoundTrack[];
  isActive: boolean;
  isOffline: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onDoubleTap: (x: number, y: number) => void;
}

export const SmartVideoPlayer: React.FC<SmartVideoPlayerProps> = ({
  video,
  sounds,
  isActive,
  isOffline,
  muted,
  onToggleMute,
  onDoubleTap,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [resolvedBlobUrl, setResolvedBlobUrl] = useState<string | null>(null);
  const [nativeReady, setNativeReady] = useState(false);
  const [nativeFailed, setNativeFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const tapTimerRef = useRef<number | null>(null);
  const lastTapRef = useRef<number>(0);

  // Load local IndexedDB blob if this video was recorded/uploaded by user
  useEffect(() => {
    let revokedUrl: string | null = null;
    let active = true;

    if (video.mediaBlobKey) {
      loadMediaBlobUrl(video.mediaBlobKey).then((url) => {
        if (!active) {
          if (url) URL.revokeObjectURL(url);
          return;
        }
        if (url) {
          revokedUrl = url;
          setResolvedBlobUrl(url);
          setNativeFailed(false);
        }
      });
    } else {
      setResolvedBlobUrl(null);
    }

    return () => {
      active = false;
      if (revokedUrl) URL.revokeObjectURL(revokedUrl);
    };
  }, [video.mediaBlobKey]);

  const effectiveVideoUrl = resolvedBlobUrl || (isOffline ? undefined : video.videoUrl);
  const useNativeVideo = Boolean(effectiveVideoUrl) && !nativeFailed;

  // Reset pause state when slide becomes active
  useEffect(() => {
    setPaused(false);
    setProgress(0);
  }, [isActive, video.id]);

  // Play assigned SoundTrack when video is active, unpaused, and unmuted
  useEffect(() => {
    if (!isActive || paused || muted) {
      if (isActive) soundEngine.stop();
      return;
    }

    const pool = sounds && sounds.length > 0 ? sounds : SOUND_TRACKS;
    const track = pool.find((s) => s.id === video.soundId) || SOUND_TRACKS[0];
    const audioUrl = video.soundAudioUrl || track.audioUrl;

    if (!useNativeVideo || !nativeReady || video.isUserPost || Boolean(audioUrl)) {
      soundEngine.playTrack(`${video.id}_${track.id}`, track.bpm, track.baseFreq, audioUrl, {
        volume: video.soundVolume !== undefined ? video.soundVolume / 100 : 0.85,
        startOffsetSec: video.soundTrimStartSec || 0,
        effect: video.soundEffect || 'none',
      });
    }

    return () => {
      if (isActive) soundEngine.stop();
    };
  }, [
    isActive,
    paused,
    muted,
    useNativeVideo,
    nativeReady,
    video.id,
    video.soundId,
    video.soundAudioUrl,
    video.soundVolume,
    video.soundTrimStartSec,
    video.soundEffect,
    video.isUserPost,
    sounds,
  ]);

  // Control HTML5 video playback — plays automatically without user touch
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !useNativeVideo) return;

    el.playbackRate = video.playbackSpeed || 1;
    el.muted = muted;

    if (isActive && !paused) {
      el.play().catch(() => {
        // If browser blocks unmuted autoplay before first gesture, play muted seamlessly
        if (!el.muted) {
          el.muted = true;
          el.play().catch(() => {
            setNativeFailed(true);
          });
        } else {
          setNativeFailed(true);
        }
      });
    } else {
      el.pause();
    }
  }, [isActive, paused, muted, useNativeVideo, video.playbackSpeed, effectiveVideoUrl]);

  // Procedural 60fps canvas motion loop when native video is unavailable, offline, or buffering
  useEffect(() => {
    if (!isActive || (useNativeVideo && nativeReady)) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let elapsed = 0;
    let lastTime = performance.now();
    const duration = Math.max(8, video.durationSec || 15);
    const speed = video.playbackSpeed || 1;

    const particles = Array.from({ length: 26 }, (_, idx) => ({
      x: (idx * 37) % 100,
      y: (idx * 61) % 100,
      r: 1.5 + (idx % 4) * 1.4,
      v: 0.4 + (idx % 5) * 0.25,
    }));

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!paused) {
        elapsed += dt * speed;
        const pct = ((elapsed % duration) / duration) * 100;
        setProgress(pct);
      }

      const w = canvas.width;
      const h = canvas.height;
      const [c1, c2, c3] = video.accentGradient;

      // Dynamic gradient backdrop
      const shift = Math.sin(elapsed * 0.7) * 0.12;
      const grad = ctx.createLinearGradient(0, 0, w * (0.6 + shift), h);
      grad.addColorStop(0, c1);
      grad.addColorStop(0.55, c2);
      grad.addColorStop(1, c3);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Theme-specific motion graphics
      ctx.save();
      if (video.sceneTheme === 'stem') {
        // Precision oscillating wave + orbital rings
        ctx.strokeStyle = 'rgba(37, 244, 238, 0.35)';
        ctx.lineWidth = 2;
        for (let ring = 0; ring < 4; ring++) {
          ctx.beginPath();
          const radius = 50 + ring * 38 + Math.sin(elapsed * 2 + ring) * 8;
          ctx.arc(w / 2, h * 0.42, radius, elapsed * 0.6 + ring, elapsed * 0.6 + ring + Math.PI * 1.4);
          ctx.stroke();
        }
      } else if (video.sceneTheme === 'music' || video.sceneTheme === 'live') {
        // Equalizer spectrum bars
        const bars = 18;
        const barW = w / (bars * 1.7);
        for (let i = 0; i < bars; i++) {
          const bh = 24 + Math.abs(Math.sin(elapsed * 4.5 + i * 0.55)) * 120;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(254, 44, 85, 0.42)' : 'rgba(255, 255, 255, 0.22)';
          ctx.fillRect(24 + i * barW * 1.5, h * 0.54 - bh / 2, barW, bh);
        }
      } else {
        // Kinetic light streaks
        for (let s = 0; s < 5; s++) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.08 + s * 0.03})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          const yBase = h * (0.2 + s * 0.14);
          for (let x = 0; x <= w; x += 18) {
            const y = yBase + Math.sin(x * 0.015 + elapsed * (1.2 + s * 0.3)) * 24;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }

      // Floating light dust particles
      particles.forEach((p) => {
        const px = ((p.x + elapsed * p.v * 6) % 100) * (w / 100);
        const py = ((p.y - elapsed * p.v * 9 + 1000) % 100) * (h / 100);
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [isActive, useNativeVideo, nativeReady, paused, video.durationSec, video.playbackSpeed, video.accentGradient, video.sceneTheme]);

  const handleSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const now = Date.now();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (now - lastTapRef.current < 260) {
      if (tapTimerRef.current) {
        window.clearTimeout(tapTimerRef.current);
        tapTimerRef.current = null;
      }
      onDoubleTap(x, y);
    } else {
      tapTimerRef.current = window.setTimeout(() => {
        setPaused((prev) => !prev);
      }, 220);
    }
    lastTapRef.current = now;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const val = Number(e.target.value);
    setProgress(val);
    if (videoRef.current && videoRef.current.duration) {
      videoRef.current.currentTime = (val / 100) * videoRef.current.duration;
    }
  };

  return (
    <div
      className="relative w-full h-full bg-black select-none overflow-hidden cursor-pointer"
      onClick={handleSurfaceClick}
    >
      {/* Poster / Ken Burns motion layer (always crisp behind or when canvas renders) */}
      {video.posterUrl && (!useNativeVideo || !nativeReady) && (
        <img
          src={video.posterUrl}
          alt={video.caption}
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover transition-transform duration-[9000ms] ease-linear ${
            isActive && !paused ? 'scale-110' : 'scale-100'
          }`}
          style={{
            filter: computeCombinedVideoFilterCss(
              video.filter,
              video.beauty,
              video.beautify,
              video.filterStrength ?? 100,
              video.effect
            ),
          }}
        />
      )}

      {/* Canvas animated motion layer for offline / instant playback */}
      {(!useNativeVideo || !nativeReady) && (
        <canvas
          ref={canvasRef}
          width={360}
          height={640}
          className="absolute inset-0 w-full h-full object-cover mix-blend-screen opacity-75 pointer-events-none"
        />
      )}

      {/* Real HTML5 Video when online / local blob */}
      {useNativeVideo && (
        <video
          ref={videoRef}
          src={effectiveVideoUrl}
          poster={video.posterUrl}
          autoPlay={isActive}
          playsInline
          loop
          muted={muted}
          preload="auto"
          onCanPlay={() => setNativeReady(true)}
          onError={() => setNativeFailed(true)}
          onTimeUpdate={() => {
            const el = videoRef.current;
            if (el && el.duration) {
              setProgress((el.currentTime / el.duration) * 100);
            }
          }}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 ${
            nativeReady ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            filter: computeCombinedVideoFilterCss(
              video.filter,
              video.beauty,
              video.beautify,
              video.filterStrength ?? 100,
              video.effect
            ),
          }}
        />
      )}

      {/* Filter Color Tint & Visual Effect Overlays */}
      <EffectVisualOverlay
        filter={video.filter}
        filterStrength={video.filterStrength ?? 100}
        effect={video.effect}
        customEffect={video.customEffect}
        beauty={video.beauty}
        beautyStrength={video.beautify?.smoothSkin ?? (video.beauty ? 65 : 0)}
      />

      {/* Text sticker overlay if creator added text */}
      {video.overlayText && (
        <div className="absolute inset-x-8 top-1/3 flex justify-center pointer-events-none z-10">
          <span className="px-4 py-1.5 rounded-xl bg-black/65 backdrop-blur-sm text-white font-display font-bold text-lg text-center shadow-lg">
            {video.overlayText}
          </span>
        </div>
      )}

      {/* Posted Stickers (Movable/Resizable/Rotatable placements + interactive Polls) */}
      {video.stickers && video.stickers.length > 0 && (
        <StickerCanvas stickers={video.stickers} editable={false} />
      )}

      {/* Contrast Scrim for WCAG AA readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/45 pointer-events-none" />

      {/* Center Play Indicator when paused */}
      {paused && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <div className="w-16 h-16 rounded-full bg-black/55 backdrop-blur-md flex items-center justify-center text-white shadow-xl">
            <Play className="w-8 h-8 fill-white ml-1" />
          </div>
        </div>
      )}

      {/* Bottom Interactive Progress Scrubber */}
      <div
        className="absolute bottom-0 inset-x-0 z-20 px-2 pb-0.5 flex items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={progress}
          aria-label="Seek video"
          onChange={handleSeek}
          className="w-full h-1 accent-[#FE2C55] bg-white/30 rounded-full cursor-pointer appearance-none"
        />
      </div>
    </div>
  );
};
