import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  Disc3,
  Gift,
  Heart,
  MapPin,
  MessageCircle,
  Music2,
  Plus,
  Radio,
  Repeat2,
  Send,
  X,
} from 'lucide-react';
import { LanguageCode, SoundTrack, VideoItem } from '../types';
import { formatCount } from '../utils/format';
import { t } from '../utils/i18n';
import { SmartVideoPlayer } from './SmartVideoPlayer';

interface HeartBurst {
  id: number;
  x: number;
  y: number;
}

interface VideoCardProps {
  video: VideoItem;
  sounds?: SoundTrack[];
  isActive: boolean;
  isOffline: boolean;
  muted: boolean;
  lang: LanguageCode;
  isOwnVideo: boolean;
  currentUserIsVip?: boolean;
  onToggleMute: () => void;
  onToggleLike: (videoId: string) => void;
  onForceLike: (videoId: string) => void;
  onToggleSave: (videoId: string) => void;
  onToggleFollow: (creatorId: string) => void;
  onOpenComments: (video: VideoItem) => void;
  onOpenShare: (video: VideoItem) => void;
  onOpenSound: (video: VideoItem) => void;
  onOpenCreator: (creatorId: string) => void;
  onClickHashtag: (tag: string) => void;
  onEndLive?: (videoId: string) => void;
  onDownloadOffline?: (video: VideoItem) => void;
}

const LIVE_GIFTS = [
  { id: 'rose', label: 'Rose 🌹', coins: 1 },
  { id: 'heart', label: 'Heart Me 💖', coins: 5 },
  { id: 'star', label: 'TikStar ⭐', coins: 10 },
  { id: 'galaxy', label: 'Galaxy 🌌', coins: 100 },
];

export const VideoCard: React.FC<VideoCardProps> = ({
  video,
  sounds,
  isActive,
  isOffline,
  muted,
  lang,
  isOwnVideo,
  currentUserIsVip = false,
  onToggleMute,
  onToggleLike,
  onForceLike,
  onToggleSave,
  onToggleFollow,
  onOpenComments,
  onOpenShare,
  onOpenSound,
  onOpenCreator,
  onClickHashtag,
  onEndLive,
  onDownloadOffline,
}) => {
  const matchedSound = sounds?.find((s) => s.id === video.soundId);
  const showVipCrown = Boolean(video.creatorIsVip || (isOwnVideo && currentUserIsVip));
  const [bursts, setBursts] = useState<HeartBurst[]>([]);
  const [likeToast, setLikeToast] = useState(false);
  const [liveChats, setLiveChats] = useState<{ id: string; user: string; text: string }[]>([
    { id: 'lc1', user: 'zara.beats', text: 'Harare locked in!' },
    { id: 'lc2', user: 'maya.lens', text: 'Sound is crisp tonight' },
  ]);
  const [liveInput, setLiveInput] = useState('');
  const [showGiftMenu, setShowGiftMenu] = useState(false);
  const [giftBanner, setGiftBanner] = useState<string | null>(null);

  const handleDoubleTap = (x: number, y: number) => {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev, { id, x, y }]);
    onForceLike(video.id);
    setLikeToast(true);
    window.setTimeout(() => setLikeToast(false), 1200);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 800);
  };

  const handleSendLiveChat = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = liveInput.trim();
    if (!trimmed) return;
    setLiveChats((prev) => [...prev.slice(-4), { id: String(Date.now()), user: 'mass.jr444', text: trimmed }]);
    setLiveInput('');
  };

  return (
    <div className="relative w-full h-full snap-start snap-always bg-black overflow-hidden">
      <SmartVideoPlayer
        video={video}
        sounds={sounds}
        isActive={isActive}
        isOffline={isOffline}
        muted={muted}
        onToggleMute={onToggleMute}
        onDoubleTap={handleDoubleTap}
      />

      {/* Double-tap heart burst animations */}
      {bursts.map((b) => (
        <div
          key={b.id}
          className="absolute pointer-events-none z-30 animate-heart-burst"
          style={{ left: b.x - 40, top: b.y - 40 }}
        >
          <Heart className="w-20 h-20 text-[#FE2C55] fill-[#FE2C55] drop-shadow-2xl" />
        </div>
      ))}

      {/* LIVE stream top indicator & live chat stream */}
      {video.isLive && (
        <div className="absolute left-3 top-32 z-20 flex flex-col gap-2 max-w-[74%]">
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-2 self-start px-2.5 py-1 rounded-md bg-[#FE2C55] text-white text-xs font-semibold shadow-md">
              <Radio className="w-3.5 h-3.5" />
              <span>LIVE</span>
              <span className="tabular-nums opacity-90">· {formatCount(video.liveViewers || 1428)} watching</span>
            </div>
            {isOwnVideo && onEndLive && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEndLive(video.id);
                }}
                className="px-2.5 py-1 rounded-md bg-black/75 border border-white/25 text-white text-xs font-bold hover:bg-black"
              >
                End LIVE
              </button>
            )}
          </div>
          {giftBanner && (
            <div className="px-3 py-1.5 rounded-full bg-gradient-to-r from-[#FE2C55] to-amber-500 text-white text-xs font-bold shadow-lg w-fit animate-bounce">
              {giftBanner}
            </div>
          )}
          <div className="flex flex-col gap-1 mt-1 pointer-events-none">
            {liveChats.map((msg) => (
              <div key={msg.id} className="bg-black/45 backdrop-blur-sm rounded-lg px-2.5 py-1 text-xs text-white/95 w-fit">
                <span className="font-semibold text-[#25F4EE] mr-1.5">@{msg.user}</span>
                <span>{msg.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {likeToast && (
        <div className="absolute inset-0 z-30 pointer-events-none flex items-center justify-center">
          <div className="px-5 py-2.5 rounded-2xl bg-black/80 backdrop-blur-md text-white font-display font-extrabold text-base shadow-2xl border border-rose-500/60 animate-bounce flex items-center gap-2">
            <span className="text-2xl text-[#FE2C55]">❤️</span>
            <span>UMEILIKE!</span>
          </div>
        </div>
      )}

      {/* Right Side Vertical Action Rail */}
      <div className="absolute right-2.5 bottom-20 z-20 flex flex-col items-center gap-4">
        {/* Creator Avatar + Follow + */}
        <div className="relative mb-2">
          {showVipCrown && (
            <span
              title="VIP Creator"
              className="absolute -top-2 -right-1 z-10 w-5 h-5 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 text-black border border-white flex items-center justify-center text-[10px] shadow"
            >
              👑
            </span>
          )}
          <button
            type="button"
            onClick={() => onOpenCreator(video.creatorId)}
            aria-label={`View ${video.creatorName} profile`}
            className={`w-12 h-12 rounded-full border-2 overflow-hidden bg-zinc-800 shadow-lg block active:scale-95 transition-transform ${
              showVipCrown ? 'border-amber-400' : 'border-white'
            }`}
          >
            <img
              src={video.creatorAvatar}
              alt={video.creatorName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </button>
          {!isOwnVideo && (
            <button
              type="button"
              onClick={() => onToggleFollow(video.creatorId)}
              aria-label={video.isFollowingCreator ? 'Following creator' : 'Follow creator'}
              className={`absolute -bottom-2 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full flex items-center justify-center shadow-md transition-all active:scale-90 ${
                video.isFollowingCreator
                  ? 'bg-white text-[#161823]'
                  : 'bg-[#FE2C55] text-white'
              }`}
            >
              {video.isFollowingCreator ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Plus className="w-3.5 h-3.5 stroke-[3]" />}
            </button>
          )}
        </div>

        {/* Like Heart */}
        <button
          type="button"
          onClick={() => onToggleLike(video.id)}
          aria-label={video.isLiked ? 'Unlike video' : 'Like video'}
          className="flex flex-col items-center gap-1 min-w-[44px] min-h-[44px] justify-center group"
        >
          <Heart
            className={`w-8 h-8 transition-transform duration-150 group-active:scale-125 drop-shadow-md ${
              video.isLiked ? 'text-[#FE2C55] fill-[#FE2C55]' : 'text-white fill-white/10'
            }`}
          />
          <span className="text-white text-xs font-semibold tabular-nums drop-shadow">
            {formatCount(video.likes)}
          </span>
        </button>

        {/* Comment */}
        <button
          type="button"
          onClick={() => onOpenComments(video)}
          aria-label="Open comments"
          className="flex flex-col items-center gap-1 min-w-[44px] min-h-[44px] justify-center group"
        >
          <MessageCircle className="w-8 h-8 text-white fill-white/10 drop-shadow-md group-active:scale-110 transition-transform" />
          <span className="text-white text-xs font-semibold tabular-nums drop-shadow">
            {formatCount(video.comments.length)}
          </span>
        </button>

        {/* Save / Bookmark */}
        <button
          type="button"
          onClick={() => onToggleSave(video.id)}
          aria-label={video.isSaved ? 'Unsave video' : 'Save video'}
          className="flex flex-col items-center gap-1 min-w-[44px] min-h-[44px] justify-center group"
        >
          <Bookmark
            className={`w-8 h-8 transition-transform duration-150 group-active:scale-110 drop-shadow-md ${
              video.isSaved ? 'text-[#FACE15] fill-[#FACE15]' : 'text-white fill-white/10'
            }`}
          />
          <span className="text-white text-xs font-semibold tabular-nums drop-shadow">
            {formatCount(video.saves)}
          </span>
        </button>

        {/* Share */}
        <button
          type="button"
          onClick={() => onOpenShare(video)}
          aria-label="Share video"
          className="flex flex-col items-center gap-1 min-w-[44px] min-h-[44px] justify-center group"
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className="w-8 h-8 text-white drop-shadow-md group-active:scale-110 transition-transform"
          >
            <path d="M13.5 3.5a.75.75 0 0 1 1.27-.54l7.5 7.25a.75.75 0 0 1 0 1.08l-7.5 7.25A.75.75 0 0 1 13.5 18v-3.7c-4.78.18-7.95 1.85-10.17 5.34a.75.75 0 0 1-1.37-.48C2.46 12.1 6.72 7.52 13.5 7.12V3.5Z" />
          </svg>
          <span className="text-white text-xs font-semibold tabular-nums drop-shadow">
            {formatCount(video.shares)}
          </span>
        </button>

        {/* Favorite / Rotating Vinyl Sound Disc */}
        <button
          type="button"
          onClick={() => onOpenSound(video)}
          aria-label="Open sound track"
          className="mt-1 relative w-11 h-11 rounded-full bg-zinc-900 border-[6px] border-zinc-800/95 shadow-lg flex items-center justify-center animate-vinyl overflow-hidden"
        >
          <img
            src={matchedSound?.coverUrl || video.creatorAvatar}
            alt={video.soundTitle}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-85"
          />
          <Disc3 className="w-4 h-4 text-white absolute" />
        </button>
      </div>

      {/* Bottom Left Video Info & Metadata */}
      <div className="absolute left-3.5 right-20 bottom-5 z-20 flex flex-col gap-2 text-white">
        {video.isReposted && (
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90">
            <Repeat2 className="w-3.5 h-3.5 text-[#25F4EE]" />
            <span>You reposted</span>
          </div>
        )}
        {video.location && (
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/50 backdrop-blur-sm text-[11px] font-medium text-white/95 w-fit">
            <MapPin className="w-3 h-3 text-[#25F4EE]" />
            <span>{video.location}</span>
          </div>
        )}

        {/* Creator handle + explicit Follow / Following toggle button */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => onOpenCreator(video.creatorId)}
            className="font-display font-bold text-[15px] tracking-tight hover:underline text-left drop-shadow"
          >
            {video.creatorUsername.includes(' ') ? video.creatorUsername : `@${video.creatorUsername}`}
          </button>
          {showVipCrown && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-400/25 border border-amber-400/50 text-amber-300 text-[10px] font-extrabold">
              👑 VIP
            </span>
          )}
          {!isOwnVideo && (
            <button
              type="button"
              onClick={() => onToggleFollow(video.creatorId)}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-all whitespace-nowrap shrink-0 active:scale-95 ${
                video.isFollowingCreator
                  ? 'bg-white/20 text-white backdrop-blur-sm border border-white/25'
                  : 'bg-[#FE2C55] text-white'
              }`}
            >
              {video.isFollowingCreator ? t(lang, 'following') : t(lang, 'follow')}
            </button>
          )}
          <span className="text-xs text-white/75 tabular-nums">
            · {formatCount(video.creatorFollowers)} {t(lang, 'followers')}
          </span>
        </div>

        {/* Caption & Clickable Hashtags */}
        <p className="text-[14px] leading-snug text-white/95 line-clamp-2 drop-shadow">
          {video.caption}{' '}
          {video.hashtags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onClickHashtag(tag)}
              className="font-semibold text-white hover:text-[#25F4EE] mr-1.5 transition-colors"
            >
              #{tag}
            </button>
          ))}
        </p>

        {/* Sound Marquee */}
        <button
          type="button"
          onClick={() => onOpenSound(video)}
          className="flex items-center gap-2 text-xs text-white/90 max-w-[240px] overflow-hidden"
        >
          <Music2 className="w-3.5 h-3.5 shrink-0" />
          <div className="overflow-hidden whitespace-nowrap">
            <span className="animate-marquee">
              <span className="mr-8">{video.soundTitle}</span>
              <span className="mr-8">{video.soundTitle}</span>
            </span>
          </div>
        </button>

        {/* LIVE quick chat bar & Gifts */}
        {video.isLive && (
          <div className="space-y-2 mt-1 max-w-xs">
            {showGiftMenu && (
              <div className="grid grid-cols-4 gap-1.5 p-2 rounded-2xl bg-black/80 backdrop-blur-md border border-white/15">
                {LIVE_GIFTS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setGiftBanner(`You sent ${g.label}!`);
                      setLiveChats((prev) => [
                        ...prev.slice(-4),
                        { id: String(Date.now()), user: 'mass.jr444', text: `Sent a ${g.label}` },
                      ]);
                      setShowGiftMenu(false);
                      window.setTimeout(() => setGiftBanner(null), 2400);
                    }}
                    className="flex flex-col items-center p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[10px] font-bold"
                  >
                    <span>{g.label}</span>
                    <span className="text-[#FACE15]">{g.coins}c</span>
                  </button>
                ))}
              </div>
            )}
            <form onSubmit={handleSendLiveChat} className="flex items-center gap-1.5">
              <input
                type="text"
                value={liveInput}
                onChange={(e) => setLiveInput(e.target.value)}
                placeholder="Say something in LIVE..."
                className="flex-1 bg-black/50 backdrop-blur-md border border-white/20 rounded-full px-3.5 py-1.5 text-xs text-white placeholder:text-white/60 focus:outline-none focus:border-white/50"
              />
              <button
                type="button"
                onClick={() => setShowGiftMenu((s) => !s)}
                aria-label="Send LIVE gift"
                className="w-8 h-8 rounded-full bg-amber-500 text-black flex items-center justify-center shrink-0"
              >
                {showGiftMenu ? <X className="w-3.5 h-3.5" /> : <Gift className="w-3.5 h-3.5" />}
              </button>
              <button
                type="submit"
                aria-label="Send live chat"
                className="w-8 h-8 rounded-full bg-[#FE2C55] text-white flex items-center justify-center shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
