import React, { useMemo, useState } from 'react';
import {
  AtSign,
  BarChart2,
  Clock,
  Crown,
  Flame,
  Hash,
  Lock,
  MapPin,
  Music2,
  Plus,
  Search,
  Smile,
  Sparkles,
  Type,
  X,
} from 'lucide-react';
import { SoundTrack, StickerCategory, VideoSticker } from '../types';
import { StickerItemVisual } from './StickerLayer';

interface StickerLibraryModalProps {
  isOpen: boolean;
  sounds: SoundTrack[];
  selectedSound: SoundTrack | null;
  userUsername: string;
  isVip?: boolean;
  onOpenVip?: () => void;
  onAddSticker: (sticker: Omit<VideoSticker, 'id' | 'x' | 'y' | 'scale' | 'rotation'>) => void;
  onClose: () => void;
}

const CATEGORIES: {
  id: StickerCategory;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'Trending', icon: Flame },
  { id: 'Emoji', icon: Smile },
  { id: 'GIF', icon: Sparkles },
  { id: 'Text', icon: Type },
  { id: 'Poll', icon: BarChart2 },
  { id: 'Music', icon: Music2 },
  { id: 'Location', icon: MapPin },
  { id: 'Mention', icon: AtSign },
  { id: 'Hashtag', icon: Hash },
  { id: 'Countdown', icon: Clock },
];

type PresetSticker = Omit<VideoSticker, 'id' | 'x' | 'y' | 'scale' | 'rotation'>;

const EMOJI_LIST = [
  '🔥', '❤️', '😂', '😍', '🥳', '😎', '✨', '🙌', '💯',
  '😭', '🤯', '🫶', '🎶', '⚡', '👀', '💃', '🚀', '👑',
  '🤩', '🎉', '🎬', '📸', '💎', '🦋',
];

const STATIC_PRESETS: PresetSticker[] = [
  // Trending
  { category: 'Trending', kind: 'badge', label: 'VIP CROWN 👑', accentColor: '#D97706', isVipOnly: true },
  { category: 'Trending', kind: 'badge', label: 'GOLD VIP ✨', accentColor: '#B45309', isVipOnly: true },
  { category: 'Trending', kind: 'badge', label: 'VIRAL NOW 🔥', accentColor: '#FE2C55' },
  { category: 'Trending', kind: 'badge', label: 'POV ✨', accentColor: '#161823' },
  { category: 'Trending', kind: 'badge', label: 'WAIT FOR IT 👀', accentColor: '#7C3AED' },
  { category: 'Trending', kind: 'badge', label: 'SOUND ON 🔊', accentColor: '#0EA5E9' },
  { category: 'Trending', kind: 'badge', label: 'NEW DROP 🚀', accentColor: '#EA580C' },
  { category: 'Trending', kind: 'badge', label: 'SHANDE UP ⭐', accentColor: '#FE2C55', isVipOnly: true },

  // Emojis
  ...EMOJI_LIST.map((emoji) => ({
    category: 'Emoji' as StickerCategory,
    kind: 'emoji' as const,
    label: emoji,
    isVipOnly: emoji === '👑' || emoji === '💎',
  })),

  // GIFs
  { category: 'GIF', kind: 'gif', label: 'OMG!!', accentColor: '#FE2C55' },
  { category: 'GIF', kind: 'gif', label: 'VIBE CHECK', accentColor: '#7C3AED' },
  { category: 'GIF', kind: 'gif', label: 'LET’S GO!', accentColor: '#10B981' },
  { category: 'GIF', kind: 'gif', label: 'GLOW UP ✨', accentColor: '#EC4899', isVipOnly: true },
  { category: 'GIF', kind: 'gif', label: 'BOOM! 💥', accentColor: '#F59E0B' },
  { category: 'GIF', kind: 'gif', label: 'SLAY 👑', accentColor: '#D97706', isVipOnly: true },
  { category: 'GIF', kind: 'gif', label: 'NO WAY 😱', accentColor: '#EF4444' },
  { category: 'GIF', kind: 'gif', label: '100% REAL', accentColor: '#0EA5E9' },

  // Text Presets
  { category: 'Text', kind: 'text', label: 'Good Vibes Only', accentColor: '#FE2C55' },
  { category: 'Text', kind: 'text', label: 'Day in my life', accentColor: '#161823' },
  { category: 'Text', kind: 'text', label: 'Behind the scenes', accentColor: '#4F46E5' },
  { category: 'Text', kind: 'text', label: 'Story Time', accentColor: '#D97706' },

  // Poll Presets
  { category: 'Poll', kind: 'poll', label: 'Rate this vibe?', options: ['10/10 🔥', 'Do part 2 👀'], votes: [18, 9] },
  { category: 'Poll', kind: 'poll', label: 'Which filter wins?', options: ['B&W Cinema', 'Neon Glow'], votes: [14, 21] },
  { category: 'Poll', kind: 'poll', label: 'Drop this track?', options: ['YES NOW 🎶', 'Save for later'], votes: [31, 4] },

  // Locations
  { category: 'Location', kind: 'location', label: 'Harare, Zimbabwe' },
  { category: 'Location', kind: 'location', label: 'Cape Town Coast' },
  { category: 'Location', kind: 'location', label: 'Studio Rooftop' },
  { category: 'Location', kind: 'location', label: 'London, UK' },
  { category: 'Location', kind: 'location', label: 'New York City' },
  { category: 'Location', kind: 'location', label: 'Tokyo Shibuya' },

  // Mentions
  { category: 'Mention', kind: 'mention', label: '@zara.beats' },
  { category: 'Mention', kind: 'mention', label: '@leo_stem' },
  { category: 'Mention', kind: 'mention', label: '@kofi.dance' },
  { category: 'Mention', kind: 'mention', label: '@maya.lens' },
  { category: 'Mention', kind: 'mention', label: '@tadiwa.dev' },

  // Hashtags
  { category: 'Hashtag', kind: 'hashtag', label: '#shandeup' },
  { category: 'Hashtag', kind: 'hashtag', label: '#fyp' },
  { category: 'Hashtag', kind: 'hashtag', label: '#viral' },
  { category: 'Hashtag', kind: 'hashtag', label: '#STEM' },
  { category: 'Hashtag', kind: 'hashtag', label: '#dance' },
  { category: 'Hashtag', kind: 'hashtag', label: '#Community' },

  // Countdowns
  { category: 'Countdown', kind: 'countdown', label: 'New Video Drop', secondary: '01d : 06h : 00m' },
  { category: 'Countdown', kind: 'countdown', label: 'LIVE Tonight!', secondary: '00d : 04h : 15m' },
  { category: 'Countdown', kind: 'countdown', label: 'Weekend Party', secondary: '02d : 18h : 30m' },
];

export const StickerLibraryModal: React.FC<StickerLibraryModalProps> = ({
  isOpen,
  sounds,
  selectedSound,
  userUsername,
  isVip = false,
  onOpenVip,
  onAddSticker,
  onClose,
}) => {
  const [activeCategory, setActiveCategory] = useState<StickerCategory>('Trending');
  const [searchQuery, setSearchQuery] = useState('');

  // Custom builders for interactive categories
  const [customText, setCustomText] = useState('');
  const [customColor, setCustomColor] = useState('#FE2C55');
  const [pollQuestion, setPollQuestion] = useState('Do you like this?');
  const [pollOpt1, setPollOpt1] = useState('YES 🔥');
  const [pollOpt2, setPollOpt2] = useState('NO 👀');
  const [customLocation, setCustomLocation] = useState('');
  const [customMention, setCustomMention] = useState('');
  const [customHashtag, setCustomHashtag] = useState('');
  const [countdownTitle, setCountdownTitle] = useState('Premiere Soon');
  const [countdownTime, setCountdownTime] = useState('01d : 12h : 00m');

  const allStickers: PresetSticker[] = useMemo(() => {
    const musicStickers: PresetSticker[] = [
      ...(selectedSound
        ? [
            {
              category: 'Music' as StickerCategory,
              kind: 'music' as const,
              label: selectedSound.title,
              secondary: selectedSound.artist,
              accentColor: selectedSound.accentColor,
            },
          ]
        : []),
      ...sounds.map((s) => ({
        category: 'Music' as StickerCategory,
        kind: 'music' as const,
        label: s.title,
        secondary: s.artist,
        accentColor: s.accentColor,
      })),
    ];

    const selfMention: PresetSticker = {
      category: 'Mention',
      kind: 'mention',
      label: `@${userUsername}`,
    };

    return [...STATIC_PRESETS, selfMention, ...musicStickers];
  }, [sounds, selectedSound, userUsername]);

  const visibleStickers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return allStickers.filter(
        (s) =>
          s.label.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          (s.secondary && s.secondary.toLowerCase().includes(q))
      );
    }
    return allStickers.filter((s) => s.category === activeCategory);
  }, [allStickers, activeCategory, searchQuery]);

  if (!isOpen) return null;

  const pickSticker = (preset: PresetSticker) => {
    if (preset.isVipOnly && !isVip) {
      onClose();
      onOpenVip?.();
      return;
    }
    onAddSticker(preset);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#14141B] text-white rounded-t-3xl sm:rounded-2xl h-[82vh] flex flex-col overflow-hidden border border-white/10 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <div className="w-8" />
          <h2 className="font-display font-bold text-base">Stickers</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close stickers"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search bar */}
        <div className="px-4 pt-3 pb-2">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search stickers, emojis, polls, locations..."
              className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-white/10 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-[#FE2C55]/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* 10 Category Tabs */}
        <div className="flex items-center gap-2 px-4 py-2 overflow-x-auto no-scrollbar border-b border-white/10">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = !searchQuery && activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory(cat.id);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#FE2C55] text-white'
                    : 'bg-white/10 text-white/75 hover:bg-white/15'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.id}</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Custom Creator for Text / Poll / Location / Mention / Hashtag / Countdown */}
        {!searchQuery && activeCategory === 'Text' && (
          <div className="px-4 py-3 bg-white/5 border-b border-white/10 space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Type custom sticker text..."
                className="flex-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:outline-none"
              />
              <button
                type="button"
                disabled={!customText.trim()}
                onClick={() => {
                  pickSticker({
                    category: 'Text',
                    kind: 'text',
                    label: customText.trim(),
                    accentColor: customColor,
                  });
                  setCustomText('');
                }}
                className="px-3.5 py-2 rounded-xl bg-[#FE2C55] disabled:opacity-40 text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
            <div className="flex items-center gap-2">
              {['#FE2C55', '#161823', '#25F4EE', '#7C3AED', '#F59E0B', '#10B981'].map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => setCustomColor(col)}
                  className={`w-6 h-6 rounded-full border-2 ${
                    customColor === col ? 'border-white scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: col }}
                />
              ))}
            </div>
          </div>
        )}

        {!searchQuery && activeCategory === 'Poll' && (
          <div className="px-4 py-3 bg-white/5 border-b border-white/10 space-y-2">
            <input
              type="text"
              value={pollQuestion}
              onChange={(e) => setPollQuestion(e.target.value)}
              placeholder="Ask a question..."
              className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={pollOpt1}
                onChange={(e) => setPollOpt1(e.target.value)}
                placeholder="Option 1"
                className="px-3 py-1.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:outline-none"
              />
              <input
                type="text"
                value={pollOpt2}
                onChange={(e) => setPollOpt2(e.target.value)}
                placeholder="Option 2"
                className="px-3 py-1.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                pickSticker({
                  category: 'Poll',
                  kind: 'poll',
                  label: pollQuestion.trim() || 'Vote now!',
                  options: [pollOpt1.trim() || 'Yes', pollOpt2.trim() || 'No'],
                  votes: [1, 0],
                })
              }
              className="w-full py-2 rounded-xl bg-[#FE2C55] text-xs font-bold"
            >
              Add Poll Sticker
            </button>
          </div>
        )}

        {!searchQuery &&
          (activeCategory === 'Location' ||
            activeCategory === 'Mention' ||
            activeCategory === 'Hashtag') && (
            <div className="px-4 py-3 bg-white/5 border-b border-white/10 flex gap-2">
              <input
                type="text"
                value={
                  activeCategory === 'Location'
                    ? customLocation
                    : activeCategory === 'Mention'
                    ? customMention
                    : customHashtag
                }
                onChange={(e) => {
                  if (activeCategory === 'Location') setCustomLocation(e.target.value);
                  else if (activeCategory === 'Mention') setCustomMention(e.target.value);
                  else setCustomHashtag(e.target.value);
                }}
                placeholder={
                  activeCategory === 'Location'
                    ? 'Enter city or place...'
                    : activeCategory === 'Mention'
                    ? 'Enter @username...'
                    : 'Enter #hashtag...'
                }
                className="flex-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const val =
                    activeCategory === 'Location'
                      ? customLocation.trim()
                      : activeCategory === 'Mention'
                      ? customMention.trim()
                      : customHashtag.trim();
                  if (!val) return;
                  pickSticker({
                    category: activeCategory,
                    kind:
                      activeCategory === 'Location'
                        ? 'location'
                        : activeCategory === 'Mention'
                        ? 'mention'
                        : 'hashtag',
                    label: val,
                  });
                }}
                className="px-4 py-2 rounded-xl bg-[#FE2C55] text-xs font-bold"
              >
                Add
              </button>
            </div>
          )}

        {!searchQuery && activeCategory === 'Countdown' && (
          <div className="px-4 py-3 bg-white/5 border-b border-white/10 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={countdownTitle}
                onChange={(e) => setCountdownTitle(e.target.value)}
                placeholder="Event title"
                className="px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:outline-none"
              />
              <input
                type="text"
                value={countdownTime}
                onChange={(e) => setCountdownTime(e.target.value)}
                placeholder="01d : 12h : 00m"
                className="px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                pickSticker({
                  category: 'Countdown',
                  kind: 'countdown',
                  label: countdownTitle.trim() || 'Coming Soon',
                  secondary: countdownTime.trim() || '01d : 00h : 00m',
                })
              }
              className="w-full py-2 rounded-xl bg-[#FE2C55] text-xs font-bold"
            >
              Add Countdown Sticker
            </button>
          </div>
        )}

        {/* Stickers Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {visibleStickers.length === 0 ? (
            <p className="text-center text-sm text-white/50 py-10">No matching stickers found.</p>
          ) : (
            <div
              className={
                !searchQuery && activeCategory === 'Emoji'
                  ? 'grid grid-cols-6 gap-3'
                  : 'flex flex-wrap items-center justify-center gap-3'
              }
            >
              {visibleStickers.map((st, idx) => {
                const locked = Boolean(st.isVipOnly && !isVip);
                return (
                  <button
                    key={`${st.category}_${st.label}_${idx}`}
                    type="button"
                    onClick={() => pickSticker(st)}
                    className={`relative p-2 rounded-2xl border transition-transform active:scale-95 flex items-center justify-center ${
                      locked
                        ? 'bg-amber-500/10 border-amber-400/40 opacity-90'
                        : 'bg-white/5 hover:bg-white/15 border-white/10'
                    }`}
                  >
                    <StickerItemVisual
                      compact
                      sticker={{
                        ...st,
                        id: `preview_${idx}`,
                        x: 50,
                        y: 50,
                        scale: 1,
                        rotation: 0,
                      }}
                    />
                    {st.isVipOnly && (
                      <span
                        className={`absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold flex items-center gap-0.5 shadow ${
                          locked ? 'bg-amber-400 text-black' : 'bg-amber-500/90 text-black'
                        }`}
                      >
                        {locked ? <Lock className="w-2.5 h-2.5" /> : <Crown className="w-2.5 h-2.5" />}
                        <span>VIP</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
