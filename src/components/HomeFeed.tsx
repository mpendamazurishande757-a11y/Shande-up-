import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Search, WifiOff } from 'lucide-react';
import { FeedTab, LanguageCode, SoundTrack, VideoItem } from '../types';
import { t } from '../utils/i18n';
import { VideoCard } from './VideoCard';
import { ShandeUpIcon } from './ShandeUpIcon';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeFeedProps {
  videos: VideoItem[];
  sounds?: SoundTrack[];
  activeTab: FeedTab;
  onChangeTab: (tab: FeedTab) => void;
  isOffline: boolean;
  muted: boolean;
  lang: LanguageCode;
  currentUserId: string;
  isVip?: boolean;
  onOpenVip?: () => void;
  onToggleMute: () => void;
  onOpenSearch: () => void;
  onToggleLike: (videoId: string) => void;
  onForceLike: (videoId: string) => void;
  onToggleSave: (videoId: string) => void;
  onToggleFollow: (creatorId: string) => void;
  onOpenComments: (video: VideoItem) => void;
  onOpenShare: (video: VideoItem) => void;
  onOpenSound: (video: VideoItem) => void;
  onOpenCreator: (creatorId: string) => void;
  onClickHashtag: (tag: string) => void;
  onToggleOfflineSim?: () => void;
  onEndLive?: (videoId: string) => void;
  blockedUsernames?: string[];
  mutedUsernames?: string[];
}

const TABS: { id: FeedTab; labelKey: string }[] = [
  { id: 'LIVE', labelKey: 'live' },
  { id: 'STEM', labelKey: 'stem' },
  { id: 'Community', labelKey: 'community' },
  { id: 'Following', labelKey: 'following' },
  { id: 'For You', labelKey: 'forYou' },
];

export const HomeFeed: React.FC<HomeFeedProps> = ({
  videos,
  sounds,
  activeTab,
  onChangeTab,
  isOffline,
  muted,
  lang,
  currentUserId,
  isVip = false,
  onOpenVip,
  onToggleMute,
  onOpenSearch,
  onToggleLike,
  onForceLike,
  onToggleSave,
  onToggleFollow,
  onOpenComments,
  onOpenShare,
  onOpenSound,
  onOpenCreator,
  onClickHashtag,
  onToggleOfflineSim,
  onEndLive,
  blockedUsernames = [],
  mutedUsernames = [],
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [adDismissed, setAdDismissed] = useState(false);

  const feedVideos = useMemo(() => {
    const excluded = new Set([...blockedUsernames, ...mutedUsernames]);
    const publicVideos = videos.filter((v) => !v.isPrivate && !excluded.has(v.creatorUsername));

    if (isOffline) {
      const offlineList = publicVideos.filter((v) => v.isOfflineAvailable || v.isSaved);
      return offlineList.length > 0 ? offlineList : publicVideos.slice(0, 3);
    }

    switch (activeTab) {
      case 'LIVE': {
        const lives = publicVideos.filter((v) => v.isLive || v.category === 'LIVE');
        return lives.length > 0 ? lives : publicVideos;
      }
      case 'STEM': {
        const stems = publicVideos.filter(
          (v) => v.category === 'STEM' || v.hashtags.some((h) => h.toLowerCase() === 'stem')
        );
        return stems.length > 0 ? stems : publicVideos;
      }
      case 'Community': {
        const comm = publicVideos.filter((v) => v.category === 'Community');
        return comm.length > 0 ? comm : publicVideos;
      }
      case 'Following': {
        return publicVideos.filter((v) => v.isFollowingCreator || v.category === 'Following');
      }
      case 'For You':
      default:
        // VIP videos show first in For You feed
        return [...publicVideos].sort(
          (a, b) =>
            Number(Boolean(b.creatorIsVip || (b.creatorId === currentUserId && isVip))) -
            Number(Boolean(a.creatorIsVip || (a.creatorId === currentUserId && isVip)))
        );
    }
  }, [videos, activeTab, isOffline, blockedUsernames, mutedUsernames, currentUserId, isVip]);

  useEffect(() => {
    setActiveIndex(0);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [activeTab, isOffline]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el || el.clientHeight === 0) return;
    const idx = Math.round(el.scrollTop / el.clientHeight);
    if (idx !== activeIndex && idx >= 0 && idx < feedVideos.length) {
      setActiveIndex(idx);
      if (muted) {
        onToggleMute();
      }
    }
  };

  const scrollToSlide = (targetIdx: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(feedVideos.length - 1, targetIdx));
    el.scrollTo({ top: clamped * el.clientHeight, behavior: 'smooth' });
    if (clamped !== activeIndex) {
      setActiveIndex(clamped);
      if (muted) {
        onToggleMute();
      }
    }
  };

  return (
    <div className="relative w-full h-full bg-black overflow-hidden">
      {/* Top TikTok Navigation Overlay */}
      <header className="absolute top-0 inset-x-0 z-30 pt-3 pb-2 px-3 bg-gradient-to-b from-black/75 via-black/35 to-transparent">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <ShandeUpIcon size={34} />
            <nav
              aria-label="Feed categories"
              className="flex items-center gap-3.5 sm:gap-5 overflow-x-auto no-scrollbar py-1"
            >
            {TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeTab(tab.id)}
                  className={`relative pb-1.5 text-[14px] sm:text-[15px] font-display whitespace-nowrap shrink-0 transition-colors ${
                    selected ? 'text-white font-bold' : 'text-white/70 font-medium hover:text-white'
                  }`}
                >
                  {t(lang, tab.labelKey)}
                  {selected && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-[3px] rounded-full bg-white" />
                  )}
                </button>
              );
            })}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <PWAInstallButton variant="header" />
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search"
              className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition-all shrink-0"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Offline / Poor Connection Notice */}
        {isOffline && (
          <div className="max-w-lg mx-auto mt-1.5 px-3.5 py-2 rounded-xl bg-amber-500/95 text-black text-xs font-semibold flex items-center justify-between gap-2 shadow-lg">
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 shrink-0" />
              <span>{t(lang, 'poorConnection')}</span>
            </div>
            {onToggleOfflineSim && (
              <button
                type="button"
                onClick={onToggleOfflineSim}
                className="px-2 py-0.5 rounded bg-black/15 hover:bg-black/25 text-[11px] font-bold shrink-0"
              >
                Reconnect
              </button>
            )}
          </div>
        )}
      </header>

      {/* Desktop / Quick Vertical Feed Navigation Chevrons */}
      {feedVideos.length > 1 && (
        <div className="hidden md:flex flex-col gap-2 absolute right-5 top-1/2 -translate-y-1/2 z-30">
          <button
            type="button"
            aria-label="Previous video"
            disabled={activeIndex === 0}
            onClick={() => scrollToSlide(activeIndex - 1)}
            className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md text-white hover:bg-white/25 disabled:opacity-30 flex items-center justify-center transition-all"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
          <button
            type="button"
            aria-label="Next video"
            disabled={activeIndex >= feedVideos.length - 1}
            onClick={() => scrollToSlide(activeIndex + 1)}
            className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md text-white hover:bg-white/25 disabled:opacity-30 flex items-center justify-center transition-all"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Vertical Snap-Scroll Video Feed (Swipe up = new video, swipe down = previous) */}
      {feedVideos.length === 0 ? (
        <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center text-white gap-3">
          <p className="font-display font-bold text-lg">No followed videos yet</p>
          <p className="text-sm text-white/70 max-w-xs">
            Follow creators on the For You feed to watch their latest clips here.
          </p>
          <button
            type="button"
            onClick={() => onChangeTab('For You')}
            className="mt-1 px-5 py-2.5 rounded-xl bg-[#FE2C55] text-white text-sm font-bold"
          >
            Explore For You
          </button>
        </div>
      ) : (
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              scrollToSlide(activeIndex + 1);
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              scrollToSlide(activeIndex - 1);
            }
          }}
          className="w-full h-full overflow-y-scroll snap-y snap-mandatory touch-pan-y overscroll-y-contain no-scrollbar outline-none"
        >
          {feedVideos.map((video, idx) => (
            <div key={video.id} className="w-full h-full snap-start snap-always shrink-0">
              <VideoCard
                video={video}
                sounds={sounds}
                isActive={idx === activeIndex}
                isOffline={isOffline}
                muted={muted}
                lang={lang}
                isOwnVideo={video.creatorId === currentUserId}
                currentUserIsVip={isVip}
                onToggleMute={onToggleMute}
                onToggleLike={onToggleLike}
                onForceLike={onForceLike}
                onToggleSave={onToggleSave}
                onToggleFollow={onToggleFollow}
                onOpenComments={onOpenComments}
                onOpenShare={onOpenShare}
                onOpenSound={onOpenSound}
                onOpenCreator={onOpenCreator}
                onClickHashtag={onClickHashtag}
                onEndLive={onEndLive}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
