import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Flame,
  Globe,
  Loader2,
  Music2,
  Pause,
  Play,
  Search,
  SlidersHorizontal,
  Volume2,
  X,
} from 'lucide-react';
import { AppSettings, SoundTrack } from '../types';
import { soundEngine } from '../utils/audio';

interface SoundLibraryModalProps {
  isOpen: boolean;
  sounds: SoundTrack[];
  selectedSoundId: string | null;
  favoriteSoundIds: string[];
  userDisplayName: string;
  userAvatar?: string;
  settings?: AppSettings;
  onUpdateSettings?: (updates: Partial<AppSettings>) => void;
  onToggleFavoriteSound: (soundId: string) => void;
  onAddCustomSound?: (sound: SoundTrack) => void;
  onSelectSound: (sound: SoundTrack | null) => void;
  onClose: () => void;
}

type SoundTabId = 'hot' | 'for_you' | 'favorites' | 'recent';

function formatDuration(sec: number): string {
  const mins = Math.floor(sec / 60);
  const secs = sec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Online Worldwide Music Search (via backend Deezer+iTunes proxy with direct iTunes client fallback)
async function fetchOnlineMusic(query: string, signal?: AbortSignal, mode?: 'trending'): Promise<SoundTrack[]> {
  const q = query.trim();
  try {
    const endpoint = mode === 'trending'
      ? '/api/music/search?mode=trending'
      : `/api/music/search?q=${encodeURIComponent(q)}`;
    const res = await fetch(endpoint, { signal });
    if (res.ok) {
      const data = (await res.json()) as { tracks?: SoundTrack[] };
      if (Array.isArray(data.tracks) && data.tracks.length > 0) {
        return data.tracks;
      }
    }
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') return [];
  }

  // Direct browser iTunes fallback if backend proxy unavailable
  try {
    const fallbackTerm = q || 'Diamond Platnumz Zuchu';
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(fallbackTerm)}&entity=song&limit=25`;
    const res = await fetch(url, { signal });
    if (!res.ok) return [];
    const data = await res.json();
    if (!data.results || !Array.isArray(data.results)) return [];

    return data.results
      .filter((r: { previewUrl?: string }) => Boolean(r.previewUrl))
      .map((r: {
        trackId: number;
        trackName?: string;
        artistName?: string;
        artworkUrl100?: string;
        artworkUrl60?: string;
        previewUrl?: string;
        trackTimeMillis?: number;
      }) => ({
        id: `itunes_${r.trackId}`,
        title: r.trackName || 'Song',
        artist: r.artistName || 'Unknown Artist',
        coverUrl: r.artworkUrl100 || r.artworkUrl60 || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150',
        audioUrl: r.previewUrl,
        durationSec: r.trackTimeMillis ? Math.round(r.trackTimeMillis / 1000) : 30,
        bpm: 120,
        baseFreq: 220,
        accentColor: '#FE2C55',
        category: 'trending' as const,
        isCommercial: true,
        usageCount: 150000,
      }));
  } catch {
    return [];
  }
}

export const SoundLibraryModal: React.FC<SoundLibraryModalProps> = ({
  isOpen,
  sounds,
  selectedSoundId,
  favoriteSoundIds,
  onToggleFavoriteSound,
  onAddCustomSound,
  onSelectSound,
  onClose,
}) => {
  const [tab, setTab] = useState<SoundTabId>('for_you');
  const [query, setQuery] = useState('');
  const [isSearchingOnline, setIsSearchingOnline] = useState(false);
  const [onlineTrending, setOnlineTrending] = useState<SoundTrack[]>([]);
  const [onlineResults, setOnlineResults] = useState<SoundTrack[]>([]);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [volume, setVolume] = useState<number>(100);
  const [showVolumeControl, setShowVolumeControl] = useState<boolean>(false);
  const [recentPlayed, setRecentPlayed] = useState<SoundTrack[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const allKnownSounds = useMemo(() => {
    const map = new Map<string, SoundTrack>();
    onlineResults.forEach((s) => map.set(s.id, s));
    onlineTrending.forEach((s) => {
      if (!map.has(s.id)) map.set(s.id, s);
    });
    sounds.forEach((s) => {
      if (!map.has(s.id)) map.set(s.id, s);
    });
    return Array.from(map.values());
  }, [onlineResults, onlineTrending, sounds]);

  const selectedSound = useMemo(
    () => allKnownSounds.find((s) => s.id === selectedSoundId) || allKnownSounds[0] || null,
    [allKnownSounds, selectedSoundId]
  );

  // Load real trending songs from the internet immediately when Add sound opens
  useEffect(() => {
    if (!isOpen) return;
    setTimeout(() => searchInputRef.current?.focus(), 120);
    if (onlineTrending.length > 0) return;

    const ac = new AbortController();
    setIsSearchingOnline(true);
    fetchOnlineMusic('', ac.signal, 'trending')
      .then((tracks) => {
        if (!ac.signal.aborted && tracks.length > 0) {
          setOnlineTrending(tracks);
        }
        setIsSearchingOnline(false);
      })
      .catch(() => setIsSearchingOnline(false));

    return () => ac.abort();
  }, [isOpen, onlineTrending.length]);

  // Debounced real-time online search over the internet (Diamond, Zuchu, Aminu dantori, etc.)
  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setOnlineResults([]);
      setIsSearchingOnline(false);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsSearchingOnline(true);
    const timer = setTimeout(() => {
      fetchOnlineMusic(q, controller.signal)
        .then((res) => {
          setOnlineResults(res);
          setIsSearchingOnline(false);
        })
        .catch(() => {
          setIsSearchingOnline(false);
        });
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const displayedSounds = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (q) {
      const seen = new Set<string>();
      const combined: SoundTrack[] = [];

      // Prioritize real internet tracks with real MP3/M4A audio previews
      onlineResults.forEach((s) => {
        const key = `${s.title.toLowerCase()}__${s.artist.toLowerCase()}`;
        if (!seen.has(key)) {
          seen.add(key);
          combined.push(s);
        }
      });

      // Add matching local/viral tracks (e.g. Aminu dantori) only if not already matched online
      sounds
        .filter((s) => s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q))
        .forEach((s) => {
          const key = `${s.title.toLowerCase()}__${s.artist.toLowerCase()}`;
          if (!seen.has(key)) {
            seen.add(key);
            combined.push(s);
          }
        });

      return combined;
    }

    const baseOnlineList = onlineTrending.length > 0 ? onlineTrending : sounds;

    if (tab === 'for_you') {
      return baseOnlineList;
    }
    if (tab === 'favorites') {
      return allKnownSounds.filter((s) => favoriteSoundIds.includes(s.id));
    }
    if (tab === 'recent') {
      if (recentPlayed.length > 0) return recentPlayed;
      return baseOnlineList.slice(0, 15);
    }
    if (tab === 'hot') {
      return [...baseOnlineList].sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0));
    }

    return baseOnlineList;
  }, [allKnownSounds, onlineTrending, sounds, tab, query, favoriteSoundIds, onlineResults, recentPlayed]);

  if (!isOpen) return null;

  const handleClose = () => {
    if (!selectedSoundId) {
      soundEngine.stop();
    }
    setPreviewId(null);
    onClose();
  };

  const handleSelectAndPlay = (s: SoundTrack) => {
    soundEngine.stop();
    soundEngine.playTrack(s.id, s.bpm, s.baseFreq, s.audioUrl, {
      volume: volume / 100,
    });
    setPreviewId(s.id);
    setRecentPlayed((prev) => [s, ...prev.filter((p) => p.id !== s.id)].slice(0, 20));
    onAddCustomSound?.(s);
    onSelectSound(s);
  };

  const handleTogglePlay = (e: React.MouseEvent, s: SoundTrack) => {
    e.stopPropagation();
    if (previewId === s.id) {
      soundEngine.stop();
      setPreviewId(null);
    } else {
      soundEngine.stop();
      soundEngine.playTrack(s.id, s.bpm, s.baseFreq, s.audioUrl, {
        volume: volume / 100,
      });
      setPreviewId(s.id);
      setRecentPlayed((prev) => [s, ...prev.filter((p) => p.id !== s.id)].slice(0, 20));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end justify-center"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-[#121216] text-[#161823] dark:text-[#F5F5F7] rounded-t-3xl h-[86vh] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-200"
      >
        {/* 1. JUU: Add sound & X */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 dark:border-zinc-800/80">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="px-3.5 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center gap-2 max-w-[300px] truncate text-xs font-bold text-zinc-900 dark:text-zinc-100">
              <Music2 className="w-4 h-4 text-[#FE2C55] shrink-0" />
              <span className="truncate">
                {selectedSound ? `Add sound · ${selectedSound.title}` : 'Add sound'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close sound library"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2. SEARCH BAR JUU: Real-time Internet search */}
        <div className="px-4 pt-2.5 pb-2">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search wimbo au msanii (Diamond, Zuchu, Aminu dantori)..."
              className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 text-xs font-medium border border-transparent focus:border-zinc-300 dark:focus:border-zinc-700 focus:outline-none transition-all placeholder:text-zinc-400"
            />
            {isSearchingOnline ? (
              <Loader2 className="w-4 h-4 text-[#FE2C55] animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
            ) : query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}
          </div>
          {query && (
            <div className="flex items-center gap-1.5 mt-1.5 px-1 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
              <Globe className="w-3 h-3 text-[#25F4EE]" />
              <span>
                {isSearchingOnline
                  ? 'Inatafuta nyimbo halisi mtandaoni...'
                  : `Nyimbo halisi mtandaoni (${displayedSounds.length})`}
              </span>
            </div>
          )}
        </div>

        {/* 3. TABS: Hot | For You | Favorites | Recent */}
        <div className="flex items-center justify-between px-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar text-sm font-semibold">
            {[
              { id: 'hot' as const, label: 'Hot', icon: Flame },
              { id: 'for_you' as const, label: 'For You' },
              { id: 'favorites' as const, label: 'Favorites' },
              { id: 'recent' as const, label: 'Recent' },
            ].map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id);
                    if (query) setQuery('');
                  }}
                  className={`pb-2.5 pt-1 relative whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                    active
                      ? 'text-black dark:text-white font-bold'
                      : 'text-zinc-400 dark:text-zinc-500 hover:text-black dark:hover:text-white'
                  }`}
                >
                  {t.icon && <t.icon className={`w-3.5 h-3.5 ${active ? 'text-[#FE2C55]' : 'text-zinc-400'}`} />}
                  <span>{t.label}</span>
                  {active && (
                    <span className="absolute bottom-0 inset-x-0 h-[2.5px] bg-black dark:bg-white rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. ORODHA YA NYIMBO: Jina la wimbo, Jina la msanii, Muda */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          {displayedSounds.map((s) => {
            const isPlaying = previewId === s.id;
            const isSelected = selectedSoundId === s.id;
            const isFav = favoriteSoundIds.includes(s.id);

            return (
              <div
                key={s.id}
                onClick={() => handleSelectAndPlay(s)}
                className={`flex items-center justify-between gap-3 p-2.5 rounded-2xl cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-zinc-100 dark:bg-zinc-800/90 ring-1 ring-zinc-300 dark:ring-zinc-700'
                    : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                }`}
              >
                {/* Picha ndogo kushoto with Play button */}
                <div
                  onClick={(e) => handleTogglePlay(e, s)}
                  className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-zinc-800 shadow-sm flex items-center justify-center text-white"
                  style={{ backgroundColor: s.accentColor || '#18181b' }}
                >
                  {s.coverUrl ? (
                    <img
                      src={s.coverUrl}
                      alt={s.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-black/35 flex items-center justify-center transition-opacity hover:bg-black/20">
                    {isPlaying ? (
                      <Pause className="w-5 h-5 fill-white text-white drop-shadow" />
                    ) : (
                      <Play className="w-5 h-5 fill-white text-white ml-0.5 drop-shadow" />
                    )}
                  </div>
                </div>

                {/* Jina la wimbo + Jina la msanii + Muda */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate leading-snug">
                    {s.title}
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                    {s.artist} · {formatDuration(s.durationSec)}
                  </p>
                </div>

                {/* Kulia: Checkmark & Bookmark */}
                <div
                  className="flex items-center gap-1.5 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  {isSelected && (
                    <span className="w-7 h-7 rounded-full bg-[#FE2C55] text-white flex items-center justify-center shadow-md animate-in zoom-in-50 duration-150">
                      <Check className="w-4 h-4 stroke-[2.8]" />
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleFavoriteSound(s.id)}
                    aria-label={isFav ? 'Remove bookmark' : 'Bookmark sound'}
                    className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 transition-colors"
                  >
                    <Bookmark
                      className={`w-5 h-5 ${
                        isFav
                          ? 'fill-[#FACE15] text-[#FACE15]'
                          : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })}

          {displayedSounds.length === 0 && (
            <div className="py-16 text-center text-xs text-zinc-400 space-y-2">
              <Globe className="w-8 h-8 mx-auto text-zinc-300 dark:text-zinc-600 animate-pulse" />
              <p>
                {tab === 'favorites'
                  ? 'Haujaweka wimbo wowote kwenye Favorites.'
                  : isSearchingOnline
                  ? 'Inatafuta nyimbo mtandaoni...'
                  : 'Andika jina la wimbo au msanii juu (mfano Diamond, Zuchu)...'}
              </p>
            </div>
          )}
        </div>

        {/* Volume popover slider */}
        {showVolumeControl && (
          <div className="px-5 py-2.5 bg-zinc-50 dark:bg-zinc-900/90 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
            <Volume2 className="w-4 h-4 text-zinc-500" />
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => {
                const v = Number(e.target.value);
                setVolume(v);
                soundEngine.setVolume(v / 100);
              }}
              className="flex-1 accent-[#FE2C55]"
            />
            <span className="text-xs font-bold w-9 text-right tabular-nums">{volume}%</span>
          </div>
        )}

        {/* 5. CHINI KABISA: Sound kushoto, Volume kulia */}
        <div className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121216] px-5 py-3 flex items-center justify-between">
          {/* Sound kushoto */}
          <button
            type="button"
            onClick={() => {
              if (selectedSound) {
                handleSelectAndPlay(selectedSound);
              }
            }}
            className="flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-zinc-100 hover:text-[#FE2C55] transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-[#FE2C55]/15 text-[#FE2C55] flex items-center justify-center">
              <Music2 className="w-3.5 h-3.5" />
            </div>
            <span>Sound</span>
          </button>

          {/* Volume kulia */}
          <button
            type="button"
            onClick={() => setShowVolumeControl((v) => !v)}
            className={`flex items-center gap-2 text-xs font-bold transition-colors ${
              showVolumeControl
                ? 'text-[#FE2C55]'
                : 'text-zinc-900 dark:text-zinc-100 hover:text-[#FE2C55]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Volume</span>
          </button>
        </div>
      </div>
    </div>
  );
};
