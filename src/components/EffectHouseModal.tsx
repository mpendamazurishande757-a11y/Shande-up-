import React, { useEffect, useState } from 'react';
import {
  Camera,
  Check,
  Music2,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  CustomEffectOverlay,
  CustomEffectPlacement,
  SoundTrack,
  VideoEffectId,
  VideoFilterId,
} from '../types';
import {
  CUSTOM_EFFECT_EMOJI_POOL,
  CUSTOM_EFFECT_GLOW_COLORS,
  CUSTOM_EFFECT_PLACEMENTS,
  EffectLibraryCategory,
  EffectVisualOverlay,
  PORTRAIT_FACES,
  computeCombinedVideoFilterCss,
  computeEffectTransform,
} from '../utils/filtersAndEffects';

interface EffectHouseModalProps {
  isOpen: boolean;
  sounds: SoundTrack[];
  userDisplayName: string;
  userAvatar?: string;
  defaultSound?: SoundTrack | null;
  liveVideoRef?: React.RefObject<HTMLVideoElement | null>;
  cameraReady?: boolean;
  onOpenSoundPicker?: () => void;
  onPublishEffect: (customEffect: CustomEffectOverlay, selectedSound?: SoundTrack | null) => void;
  onClose: () => void;
}

const BASE_FACE_EFFECTS: Array<{
  id: VideoEffectId;
  label: string;
  emoji: string;
}> = [
  { id: 'none', label: 'Kawaida', emoji: '🙂' },
  { id: 'face_hearts', label: 'Moyo', emoji: '💖' },
  { id: 'face_sunglasses', label: 'Miwani', emoji: '🕶️' },
  { id: 'hat', label: 'Kofia', emoji: '🧢' },
  { id: 'laughing_lips', label: 'Tabasamu', emoji: '😁' },
  { id: 'big_lips', label: 'Midomo', emoji: '💋' },
  { id: 'animal_cat', label: 'Paka', emoji: '🐱' },
  { id: 'animal_dog', label: 'Mbwa', emoji: '🐶' },
  { id: 'animal_bunny', label: 'Sungura', emoji: '🐰' },
  { id: 'big_eyes', label: 'Macho', emoji: '👀' },
  { id: 'colorful_hair', label: 'Nywele', emoji: '🎨' },
  { id: 'game_car', label: 'Gari Game', emoji: '🏎️' },
  { id: 'mti', label: 'Mti', emoji: '🌳' },
  { id: 'flowers', label: 'Maua', emoji: '🌹' },
  { id: 'ai_portrait', label: 'AI Glow', emoji: '🤖' },
];

const FILTER_PRESETS: Array<{
  id: VideoFilterId;
  label: string;
  swatch: string;
  tint?: string;
}> = [
  { id: 'natural', label: 'Kawaida', swatch: '#F3D1C0' },
  { id: 'neon', label: 'Neon', swatch: '#25F4EE', tint: '#25F4EE' },
  { id: 'pink', label: 'Pink', swatch: '#EC4899', tint: '#EC4899' },
  { id: 'blue', label: 'Blue', swatch: '#2563EB', tint: '#3B82F6' },
  { id: 'golden', label: 'Golden', swatch: '#F59E0B', tint: '#F59E0B' },
  { id: 'sunset', label: 'Sunset', swatch: '#F43F5E', tint: '#FB7185' },
  { id: 'cyber', label: 'Cyber', swatch: '#06B6D4', tint: '#06B6D4' },
  { id: 'black_white', label: 'B&W', swatch: '#27272A' },
  { id: 'glow', label: 'Glow', swatch: '#FDE68A', tint: '#FEF3C7' },
  { id: 'vivid', label: 'Vivid', swatch: '#FE2C55' },
];

const HOUSE_CATEGORIES: EffectLibraryCategory[] = [
  'Trending',
  'Games',
  'Face',
  'AI',
  'Beauty',
  'Funny',
  'Animal',
];

export const EffectHouseModal: React.FC<EffectHouseModalProps> = ({
  isOpen,
  sounds,
  userDisplayName,
  userAvatar,
  defaultSound,
  liveVideoRef,
  cameraReady,
  onOpenSoundPicker,
  onPublishEffect,
  onClose,
}) => {
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState<EffectLibraryCategory>('Trending');
  const [baseEffect, setBaseEffect] = useState<VideoEffectId>('none');
  const [filterPreset, setFilterPreset] = useState<VideoFilterId>('neon');
  const [emoji, setEmoji] = useState('👑');
  const [placement, setPlacement] = useState<CustomEffectPlacement>('crown');
  const [glowColor, setGlowColor] = useState('#FE2C55');
  const [badgeText, setBadgeText] = useState('');
  const [faceImg, setFaceImg] = useState<string>(userAvatar || PORTRAIT_FACES[0]);
  const [selectedSoundId, setSelectedSoundId] = useState<string>(
    defaultSound?.id || sounds[0]?.id || ''
  );

  useEffect(() => {
    if (isOpen && defaultSound?.id) {
      setSelectedSoundId(defaultSound.id);
    }
  }, [isOpen, defaultSound?.id]);

  if (!isOpen) return null;

  const chosenFilter = FILTER_PRESETS.find((f) => f.id === filterPreset);
  const chosenSound = sounds.find((s) => s.id === selectedSoundId) || defaultSound || sounds[0] || null;
  const previewCss = computeCombinedVideoFilterCss(filterPreset, true);

  const previewCustomEffect: CustomEffectOverlay = {
    uid: 'preview_custom',
    label: label.trim() || `${emoji} Effect Yangu`,
    category,
    baseEffect,
    filterPreset,
    emoji: emoji.trim() || '✨',
    placement,
    glowColor,
    tintColor: chosenFilter?.tint,
    badgeText: badgeText.trim() || undefined,
    faceImg,
    soundId: chosenSound?.id,
    soundTitle: chosenSound?.title,
    creatorName: userDisplayName,
  };

  const handleCaptureFaceSnapshot = () => {
    const vid = liveVideoRef?.current;
    if (cameraReady && vid && vid.videoWidth > 0) {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.translate(256, 0);
          ctx.scale(-1, 1);
          const size = Math.min(vid.videoWidth, vid.videoHeight);
          const sx = (vid.videoWidth - size) / 2;
          const sy = (vid.videoHeight - size) / 2;
          ctx.drawImage(vid, sx, sy, size, size, 0, 0, 256, 256);
          setFaceImg(canvas.toDataURL('image/jpeg', 0.85));
          return;
        }
      } catch {
        // Fallback to portrait cycle
      }
    }
    const curIdx = PORTRAIT_FACES.indexOf(faceImg);
    const nextFace = PORTRAIT_FACES[(curIdx + 1) % PORTRAIT_FACES.length];
    setFaceImg(nextFace);
  };

  const handlePublish = () => {
    const cleanName = label.trim() || `${emoji.trim() || '✨'} ${userDisplayName.split(' ')[0]} FX`;
    const created: CustomEffectOverlay = {
      ...previewCustomEffect,
      uid: `ef_custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      label: cleanName,
      createdAt: new Date().toISOString(),
    };
    onPublishEffect(created, chosenSound);
    setLabel('');
    setBadgeText('');
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#121218] text-white rounded-t-3xl sm:rounded-3xl border border-white/15 max-h-[92vh] flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Top Bar */}
        <header className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Funga Effect House"
            className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5">
              <Wand2 className="w-4 h-4 text-[#25F4EE]" />
              <h2 className="font-display font-extrabold text-sm sm:text-base">
                Tengeneza Effect Yako
              </h2>
            </div>
            <p className="text-[10px] text-white/55 font-semibold tracking-wide">
              SHANDE UP Effect House
            </p>
          </div>

          <button
            type="button"
            onClick={handlePublish}
            className="px-3.5 py-1.5 rounded-full bg-[#FE2C55] hover:bg-[#e52349] text-white text-xs font-display font-bold flex items-center gap-1 shadow-lg shadow-[#FE2C55]/25 shrink-0"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Weka</span>
          </button>
        </header>

        {/* Scrollable Builder Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Live Face Preview Stage */}
          <div className="flex items-center gap-4 bg-zinc-900/80 border border-white/10 rounded-2xl p-3">
            <div className="relative w-28 h-36 rounded-2xl overflow-hidden bg-black border border-white/20 shrink-0 shadow-xl">
              <img
                src={faceImg}
                alt="Preview ya Effect"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                style={{
                  filter: previewCss !== 'none' ? previewCss : undefined,
                  transform: computeEffectTransform(baseEffect, false),
                }}
              />
              <EffectVisualOverlay
                filter={filterPreset}
                effect={baseEffect}
                customEffect={previewCustomEffect}
              />
            </div>

            <div className="flex-1 min-w-0 space-y-2.5">
              <div>
                <label className="block text-[11px] font-bold text-white/70 mb-1">
                  Jina la Effect Yako
                </label>
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  maxLength={28}
                  placeholder="Mfano: Bongo Glow, Mfalme..."
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs font-semibold text-white placeholder:text-white/40 focus:outline-none focus:border-[#25F4EE]"
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleCaptureFaceSnapshot}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold flex items-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5 text-[#25F4EE]" />
                  <span>{cameraReady ? 'Piga Uso Wako' : 'Badili Picha ya Uso'}</span>
                </button>
                {userAvatar && faceImg !== userAvatar && (
                  <button
                    type="button"
                    onClick={() => setFaceImg(userAvatar)}
                    className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold"
                  >
                    Picha Yangu
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 1. Category (Always published into Trending immediately!) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white/85">Kipengele (itaonekana Trending)</span>
              <span className="text-[10px] font-semibold text-[#25F4EE]">Live kwenye Trending</span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {HOUSE_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#FE2C55] text-white'
                        : 'bg-white/10 text-white/75 hover:bg-white/20'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Emoji / Sticker & Face Placement */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white/85">Sticker / Emoji Kwenye Uso</span>
              <input
                type="text"
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                maxLength={4}
                aria-label="Emoji maalum"
                className="w-12 px-2 py-0.5 rounded-lg bg-white/10 border border-white/15 text-center text-sm focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {CUSTOM_EFFECT_EMOJI_POOL.map((em) => {
                const active = emoji === em;
                return (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setEmoji(em)}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 border transition-all ${
                      active
                        ? 'border-[#25F4EE] bg-[#25F4EE]/20 scale-105'
                        : 'border-white/10 bg-white/5 hover:bg-white/15'
                    }`}
                  >
                    {em}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {CUSTOM_EFFECT_PLACEMENTS.map((pl) => {
                const active = placement === pl.id;
                return (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => setPlacement(pl.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 border ${
                      active
                        ? 'border-[#25F4EE] bg-[#25F4EE]/20 text-[#25F4EE]'
                        : 'border-white/10 bg-white/5 text-white/75 hover:bg-white/15'
                    }`}
                  >
                    {pl.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Face AR Base Effect */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-white/85 block">Muundo wa Uso / AR</span>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {BASE_FACE_EFFECTS.map((bf) => {
                const active = baseEffect === bf.id;
                return (
                  <button
                    key={bf.id}
                    type="button"
                    onClick={() => setBaseEffect(bf.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 border ${
                      active
                        ? 'border-[#FE2C55] bg-[#FE2C55]/20 text-white'
                        : 'border-white/10 bg-white/5 text-white/80 hover:bg-white/15'
                    }`}
                  >
                    <span>{bf.emoji}</span>
                    <span>{bf.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Color Filter & Glow Ring */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-white/85 block">Rangi & Mwanga (Filter & Glow)</span>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {FILTER_PRESETS.map((fp) => {
                const active = filterPreset === fp.id;
                return (
                  <button
                    key={fp.id}
                    type="button"
                    onClick={() => setFilterPreset(fp.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 border ${
                      active
                        ? 'border-white bg-white/20 text-white'
                        : 'border-white/10 bg-white/5 text-white/75'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-white/60 shrink-0"
                      style={{ backgroundColor: fp.swatch }}
                    />
                    <span>{fp.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {CUSTOM_EFFECT_GLOW_COLORS.map((gc) => {
                const active = glowColor === gc.hex;
                return (
                  <button
                    key={gc.id}
                    type="button"
                    onClick={() => setGlowColor(gc.hex)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 border ${
                      active
                        ? 'border-white bg-white/15 text-white'
                        : 'border-white/10 bg-white/5 text-white/70'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-white/60"
                      style={{
                        backgroundColor: gc.hex === 'none' ? 'transparent' : gc.hex,
                      }}
                    />
                    <span>{gc.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Sound Sync */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white/85">Wimbo wa Effect</span>
              {onOpenSoundPicker && (
                <button
                  type="button"
                  onClick={onOpenSoundPicker}
                  className="text-[11px] font-bold text-[#25F4EE] hover:underline"
                >
                  Tafuta wimbo mwingine
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {sounds.slice(0, 12).map((snd) => {
                const active = chosenSound?.id === snd.id;
                return (
                  <button
                    key={snd.id}
                    type="button"
                    onClick={() => setSelectedSoundId(snd.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 border ${
                      active
                        ? 'border-[#25F4EE] bg-[#25F4EE]/20 text-[#25F4EE]'
                        : 'border-white/10 bg-white/5 text-white/80 hover:bg-white/15'
                    }`}
                  >
                    <Music2 className="w-3 h-3 shrink-0" />
                    <span className="max-w-[140px] truncate">{snd.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6. Optional AR Text Badge */}
          <div>
            <label className="block text-xs font-bold text-white/85 mb-1">
              Maneno Juu ya Kamera (Hiari)
            </label>
            <input
              type="text"
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              maxLength={24}
              placeholder="Mfano: SHANDE UP VIP ✨"
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs font-semibold text-white placeholder:text-white/40 focus:outline-none focus:border-[#25F4EE]"
            />
          </div>
        </div>

        {/* Sticky Bottom Publish Button */}
        <div className="p-4 border-t border-white/10 bg-[#121218] shrink-0">
          <button
            type="button"
            onClick={handlePublish}
            className="w-full h-12 rounded-2xl bg-[#FE2C55] hover:bg-[#e52349] text-white font-display font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-[#FE2C55]/25 active:scale-[0.99] transition-transform"
          >
            <Sparkles className="w-4 h-4" />
            <span>Weka Effect Yako Kwenye Trending</span>
          </button>
        </div>
      </div>
    </div>
  );
};
