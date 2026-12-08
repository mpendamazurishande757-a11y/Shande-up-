import React, { useMemo, useState } from 'react';
import { ArrowLeft, Hash, Music2, Play, Search, TrendingUp, X } from 'lucide-react';
import { CreatorSummary, LanguageCode, SoundTrack, VideoItem } from '../types';
import { formatCount } from '../utils/format';
import { t } from '../utils/i18n';

interface SearchViewProps {
  initialQuery?: string;
  videos: VideoItem[];
  creators: CreatorSummary[];
  sounds: SoundTrack[];
  lang: LanguageCode;
  onClose: () => void;
  onPlayVideo: (video: VideoItem, list: VideoItem[]) => void;
  onToggleFollow: (creatorId: string) => void;
  onUseSound: (sound: SoundTrack) => void;
}

const TRENDING_TAGS = ['shandeup', 'STEM', 'dance', 'rooftop', 'music', 'travel', 'LIVE'];

export const SearchView: React.FC<SearchViewProps> = ({
  initialQuery = '',
  videos,
  creators,
  sounds,
  lang,
  onClose,
  onPlayVideo,
  onToggleFollow,
  onUseSound,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [tab, setTab] = useState<'top' | 'videos' | 'users' | 'sounds'>('top');

  const q = query.trim().toLowerCase().replace(/^#/, '');

  const matchedVideos = useMemo(() => {
    const publicVideos = videos.filter((v) => !v.isPrivate);
    if (!q) return publicVideos;
    return publicVideos.filter(
      (v) =>
        v.caption.toLowerCase().includes(q) ||
        v.creatorUsername.toLowerCase().includes(q) ||
        v.creatorName.toLowerCase().includes(q) ||
        v.soundTitle.toLowerCase().includes(q) ||
        v.hashtags.some((h) => h.toLowerCase().includes(q))
    );
  }, [videos, q]);

  const matchedCreators = useMemo(() => {
    if (!q) return creators;
    return creators.filter(
      (c) =>
        c.displayName.toLowerCase().includes(q) ||
        c.username.toLowerCase().includes(q) ||
        c.bio.toLowerCase().includes(q)
    );
  }, [creators, q]);

  const matchedSounds = useMemo(() => {
    if (!q) return sounds;
    return sounds.filter(
      (s) => s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q)
    );
  }, [sounds, q]);

  return (
    <div className="fixed inset-0 z-50 bg-white dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] flex flex-col">
      {/* Top Search Header */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 px-3 py-2.5">
        <div className="max-w-5xl mx-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(lang, 'searchPlaceholder')}
              className="w-full pl-9 pr-9 py-2 rounded-full bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#FE2C55]/50"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="max-w-5xl mx-auto flex items-center gap-6 px-3 pt-2 text-sm font-medium">
          {(['top', 'videos', 'users', 'sounds'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`pb-2 capitalize relative whitespace-nowrap ${
                tab === item
                  ? 'text-[#161823] dark:text-white font-bold'
                  : 'text-[#52545E] dark:text-zinc-400'
              }`}
            >
              {item === 'top' && !q ? 'Discover' : item}
              {tab === item && (
                <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#161823] dark:bg-white rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Results Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Discover Trending Hashtags */}
          {!q && (
            <div>
              <h3 className="text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-2.5 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-[#FE2C55]" />
                <span>Discover · Trending Hashtags</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {TRENDING_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setQuery(tag)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F1F1F2] dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-xs font-medium transition-colors"
                  >
                    <Hash className="w-3 h-3 text-[#FE2C55]" />
                    <span>{tag}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Users */}
          {(tab === 'top' || tab === 'users') && matchedCreators.length > 0 && (
            <div>
              <h3 className="text-sm font-display font-semibold mb-2.5">Creators</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {matchedCreators.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={c.avatar}
                        alt={c.displayName}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{c.displayName}</p>
                        <p className="text-xs text-[#52545E] dark:text-zinc-400 truncate">
                          @{c.username} · {formatCount(c.followers)} followers
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleFollow(c.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                        c.isFollowing
                          ? 'bg-zinc-200 dark:bg-zinc-800 text-[#161823] dark:text-white'
                          : 'bg-[#FE2C55] text-white'
                      }`}
                    >
                      {c.isFollowing ? t(lang, 'following') : t(lang, 'follow')}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sounds */}
          {(tab === 'top' || tab === 'sounds') && matchedSounds.length > 0 && (
            <div>
              <h3 className="text-sm font-display font-semibold mb-2.5">Sounds</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {matchedSounds.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-white shrink-0"
                        style={{ backgroundColor: s.accentColor }}
                      >
                        <Music2 className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{s.title}</p>
                        <p className="text-xs text-[#52545E] dark:text-zinc-400 truncate">
                          {s.artist} · {s.durationSec}s
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onUseSound(s);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#161823] dark:bg-white text-white dark:text-[#161823] text-xs font-semibold shrink-0"
                    >
                      Use sound
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Videos */}
          {(tab === 'top' || tab === 'videos') && (
            <div>
              <h3 className="text-sm font-display font-semibold mb-2.5">
                Videos ({matchedVideos.length})
              </h3>
              {matchedVideos.length === 0 ? (
                <p className="text-sm text-[#52545E] dark:text-zinc-400 py-8 text-center">
                  No matching videos found for "{query}".
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {matchedVideos.map((vid) => (
                    <button
                      key={vid.id}
                      type="button"
                      onClick={() => onPlayVideo(vid, matchedVideos)}
                      className="relative aspect-[9/16] rounded-xl overflow-hidden bg-zinc-900 text-left group"
                    >
                      {vid.posterUrl && (
                        <img
                          src={vid.posterUrl}
                          alt={vid.caption}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute bottom-2 left-2 right-2 text-white">
                        <p className="text-xs line-clamp-2 leading-snug mb-1">{vid.caption}</p>
                        <div className="flex items-center justify-between text-[11px] text-white/80">
                          <span className="truncate">@{vid.creatorUsername}</span>
                          <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
                            <Play className="w-3 h-3 fill-white" />
                            {formatCount(vid.views)}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
