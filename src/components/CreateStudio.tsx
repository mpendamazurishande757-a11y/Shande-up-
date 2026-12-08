import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Captions,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Crop,
  Crown,
  Flame,
  Folder,
  Gauge,
  Globe,
  ImagePlus,
  Lock,
  MapPin,
  Maximize2,
  Mic,
  MicOff,
  Minus,
  Music2,
  Pause,
  Play,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  Save,
  Scissors,
  Search,
  Settings,
  SlidersHorizontal,
  Smile,
  Sparkles,
  SplitSquareHorizontal,
  Square,
  SquareDashedBottom,
  Trash2,
  Type,
  Users,
  Video,
  Volume2,
  VolumeX,
  Wand2,
  X,
  Zap,
  ZapOff,
} from 'lucide-react';
import {
  AppSettings,
  BeautifySettings,
  CustomEffectOverlay,
  FeedTab,
  SoundEffectPreset,
  SoundTrack,
  UserProfile,
  VideoEffectId,
  VideoFilterId,
  VideoItem,
  VideoSticker,
} from '../types';
import { soundEngine } from '../utils/audio';
import {
  CAMERA_EFFECTS,
  CAMERA_FILTERS,
  EFFECT_CATEGORIES,
  EffectLibraryCategory,
  EffectVisualOverlay,
  FILTER_CATEGORIES,
  FilterCategory,
  SUPERSTAR_ARTIST_QUERIES,
  computeCombinedVideoFilterCss,
  computeEffectTransform,
  customEffectToCameraDef,
  getInfiniteEffectsForTab,
} from '../utils/filtersAndEffects';
import { saveMediaBlob } from '../utils/mediaStore';
import { ASSET_IMAGES } from '../data/seedData';
import { EffectHouseModal } from './EffectHouseModal';
import { SoundLibraryModal } from './SoundLibraryModal';
import { StickerCanvas } from './StickerLayer';
import { StickerLibraryModal } from './StickerLibraryModal';

interface CreateStudioProps {
  user: UserProfile;
  sounds: SoundTrack[];
  initialSound?: SoundTrack | null;
  favoriteSoundIds: string[];
  settings?: AppSettings;
  onUpdateSettings?: (updates: Partial<AppSettings>) => void;
  onToggleFavoriteSound: (soundId: string) => void;
  onAddCustomSound?: (sound: SoundTrack) => void;
  onUseSoundCount?: (soundId: string) => void;
  onOpenVip?: () => void;
  onClose: () => void;
  onPublish: (video: VideoItem) => void;
  onUpdateUser?: (updates: Partial<UserProfile>) => void;
}

type CameraMode = '10m' | '60s' | '15s' | 'PHOTO' | 'TEXT';
type CameraRatio = 'full' | '3:4' | '1:1';

const TEXT_BG_GRADIENTS: [string, string, string][] = [
  ['#161823', '#FE2C55', '#FF6B81'],
  ['#090d16', '#0e7490', '#25F4EE'],
  ['#1e1b4b', '#4f46e5', '#a855f7'],
  ['#111827', '#374151', '#000000'],
];

const QUICK_HASHTAGS = ['shandeup', 'fyp', 'dance', 'STEM', 'music', 'viral', 'Community'];

type TemplateCategory = 'For You' | 'Viral Song' | 'Trendy' | 'AI' | 'Monthly';

interface CreateTemplateItem {
  id: string;
  title: string;
  category: TemplateCategory;
  coverUrl: string;
  statsLabel: string;
  clipsCount: number;
  filterPreset: VideoFilterId;
  effectPreset: VideoEffectId;
  soundId: string;
}

const CREATE_TEMPLATES: CreateTemplateItem[] = [
  {
    id: 'tpl_filter_estetik',
    title: 'FILTER ESTETIK',
    category: 'For You',
    coverUrl: ASSET_IMAGES.danceCover,
    statsLabel: '588.7K videos • 1 clip',
    clipsCount: 1,
    filterPreset: 'vivid',
    effectPreset: 'sparkle',
    soundId: 'snd_1',
  },
  {
    id: 'tpl_transition',
    title: 'TRANSITION',
    category: 'For You',
    coverUrl: ASSET_IMAGES.stemCover,
    statsLabel: '40K videos • 6 clips',
    clipsCount: 6,
    filterPreset: 'cyber',
    effectPreset: 'glitch',
    soundId: 'snd_2',
  },
  {
    id: 'tpl_amapiano_beat',
    title: 'AMAPIANO BEAT DROP',
    category: 'Viral Song',
    coverUrl: ASSET_IMAGES.zaraAvatar,
    statsLabel: '312.4K videos • 4 clips',
    clipsCount: 4,
    filterPreset: 'warm',
    effectPreset: 'neon',
    soundId: 'snd_4',
  },
  {
    id: 'tpl_noir_cinema',
    title: 'B&W CINEMA',
    category: 'Trendy',
    coverUrl: ASSET_IMAGES.massAvatar,
    statsLabel: '128.2K videos • 3 clips',
    clipsCount: 3,
    filterPreset: 'noir',
    effectPreset: 'vhs',
    soundId: 'snd_6',
  },
  {
    id: 'tpl_ai_glow',
    title: 'AI PORTRAIT GLOW',
    category: 'AI',
    coverUrl: ASSET_IMAGES.leoAvatar,
    statsLabel: '94.5K videos • 2 clips',
    clipsCount: 2,
    filterPreset: 'cyber',
    effectPreset: 'sparkle',
    soundId: 'snd_8',
  },
  {
    id: 'tpl_monthly_recap',
    title: 'MONTHLY DUMP',
    category: 'Monthly',
    coverUrl: ASSET_IMAGES.travelCover,
    statsLabel: '215K videos • 8 clips',
    clipsCount: 8,
    filterPreset: 'vintage',
    effectPreset: 'none',
    soundId: 'snd_3',
  },
];

interface SavedDraftItem {
  id: string;
  caption: string;
  hashtags: string;
  location?: string;
  scheduledAt?: string;
  visibility: 'everyone' | 'friends' | 'only_you';
  filter?: VideoFilterId;
  effect?: VideoEffectId;
  beauty?: boolean;
  beautify?: BeautifySettings;
  overlayText?: string;
  stickers?: VideoSticker[];
  posterUrl?: string;
  createdAt: string;
}

const SPEED_OPTIONS = [0.3, 0.5, 1, 2, 3];
const LOCATION_SUGGESTIONS = [
  'Dar es Salaam',
  'Nairobi',
  'Lagos',
  'Johannesburg',
  'London',
  'New York',
];

const DRAFTS_STORAGE_KEY = 'shande_up_drafts_v1';
const CUSTOM_EFFECTS_STORAGE_KEY = 'shande_up_custom_effects_v1';

function loadSavedDrafts(): SavedDraftItem[] {
  try {
    const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedDraftItem[]) : [];
  } catch {
    return [];
  }
}

function loadSavedCustomEffects(): CustomEffectOverlay[] {
  try {
    const raw = localStorage.getItem(CUSTOM_EFFECTS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CustomEffectOverlay[]) : [];
  } catch {
    return [];
  }
}

export const CreateStudio: React.FC<CreateStudioProps> = ({
  user,
  sounds,
  initialSound = null,
  favoriteSoundIds,
  settings,
  onUpdateSettings,
  onToggleFavoriteSound,
  onAddCustomSound,
  onUseSoundCount,
  onOpenVip,
  onClose,
  onPublish,
  onUpdateUser,
}) => {
  const [step, setStep] = useState<'camera' | 'edit' | 'post'>('camera');

  // Camera & Recording refs
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const virtualCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const effectsCarouselRef = useRef<HTMLDivElement | null>(null);
  const swipeTouchStartXRef = useRef<number | null>(null);

  const [cameraReady, setCameraReady] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedPreviewUrl, setRecordedPreviewUrl] = useState<string | null>(null);
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState<string | null>(null);

  // Exact TikTok Right Rail State
  const [flashOn, setFlashOn] = useState(false);
  const [timerSec, setTimerSec] = useState<0 | 3 | 10>(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [ratio, setRatio] = useState<CameraRatio>('full');
  const [micMuted, setMicMuted] = useState(true); // Mic with red OFF by default matching screenshot
  const [expandedTools, setExpandedTools] = useState(false);

  // Expanded Right Tools (Speed, Beautify, Filters, Effects, Text)
  const [speed, setSpeed] = useState<number>(1);
  const [showSpeedBar, setShowSpeedBar] = useState(false);
  const [beauty, setBeauty] = useState(true);
  const [beautify, setBeautify] = useState<BeautifySettings>({
    smoothSkin: 60,
    whiten: 45,
    slimFace: 20,
    bigEyes: 15,
  });
  const [filter, setFilter] = useState<VideoFilterId>('natural');
  const [effect, setEffect] = useState<VideoEffectId>('none');
  const [activeCustomEffect, setActiveCustomEffect] = useState<CustomEffectOverlay | null>(null);
  const [customEffects, setCustomEffects] = useState<CustomEffectOverlay[]>(() => loadSavedCustomEffects());
  const [showEffectHouseModal, setShowEffectHouseModal] = useState(false);
  const effectsGridRef = useRef<HTMLDivElement | null>(null);
  const artistTrackCacheRef = useRef<Record<string, SoundTrack>>({});
  const [mwanga, setMwanga] = useState<number>(1);
  const [activeCat, setActiveCat] = useState<string>('Filter Estetik');
  const [tiktokUploadModalOpen, setTiktokUploadModalOpen] = useState(false);
  const [activeCircleKey, setActiveCircleKey] = useState<string | null>('kawaida');
  const [activeEffectUid, setActiveEffectUid] = useState<string | null>(null);
  const [bookmarkedEffects, setBookmarkedEffects] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('shande_up_saved_effects_v1');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [showSavedEffectsOnly, setShowSavedEffectsOnly] = useState(false);
  const [effectsVisibleCount, setEffectsVisibleCount] = useState(40);

  // Sync shared custom effects created on the server so Trending updates immediately
  useEffect(() => {
    let active = true;
    fetch('/api/effects')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { effects?: CustomEffectOverlay[] } | null) => {
        if (!active || !data?.effects || !Array.isArray(data.effects)) return;
        setCustomEffects((prev) => {
          const map = new Map<string, CustomEffectOverlay>();
          [...data.effects!, ...prev].forEach((ce) => {
            if (ce?.uid && !map.has(ce.uid)) map.set(ce.uid, ce);
          });
          const merged = Array.from(map.values());
          try {
            localStorage.setItem(CUSTOM_EFFECTS_STORAGE_KEY, JSON.stringify(merged));
          } catch {
            // ignore
          }
          return merged;
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Preload real songs for Trending Superstar Artist Effects so tapping plays immediately
  useEffect(() => {
    let active = true;
    const preloadArtistTracks = async () => {
      await Promise.all(
        SUPERSTAR_ARTIST_QUERIES.map(async (q) => {
          try {
            const res = await fetch(`/api/music/search?q=${encodeURIComponent(q)}`);
            if (!res.ok || !active) return;
            const data = (await res.json()) as { tracks?: SoundTrack[] };
            const track = data.tracks?.[0];
            if (track && track.audioUrl && active) {
              const fullKey = q.toLowerCase();
              const firstWord = fullKey.split(' ')[0];
              artistTrackCacheRef.current[fullKey] = track;
              if (firstWord) artistTrackCacheRef.current[firstWord] = track;
              onAddCustomSound?.(track);
            }
          } catch {
            // Keep silent fallback if offline
          }
        })
      );
    };
    preloadArtistTracks();
    return () => {
      active = false;
    };
  }, []);

  // Bottom Sheets for Filters, Effects Library & Beautify
  const [showFiltersSheet, setShowFiltersSheet] = useState(false);
  const [activeFilterTab, setActiveFilterTab] = useState<FilterCategory>('Portrait');
  const [showEffectsSheet, setShowEffectsSheet] = useState(false);
  const [activeEffectTab, setActiveEffectTab] = useState<EffectLibraryCategory>('Trending');
  const [showBeautifySheet, setShowBeautifySheet] = useState(false);

  // Stickers & Edit Studio State
  const [stickers, setStickers] = useState<VideoSticker[]>([]);
  const [showStickerModal, setShowStickerModal] = useState(false);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(100);
  const [splitPoints, setSplitPoints] = useState<number[]>([]);
  const [selectedSegmentIdx, setSelectedSegmentIdx] = useState(0);
  const [voiceoverRecorded, setVoiceoverRecorded] = useState(false);
  const [captionsEnabled, setCaptionsEnabled] = useState(
    Boolean(settings?.autoCaptionsFromSound)
  );
  const [soundVolume, setSoundVolume] = useState(100);
  const [micVolume, setMicVolume] = useState(65);
  const [soundTrimStartSec, setSoundTrimStartSec] = useState(0);
  const [voiceEffectsEnabled, setVoiceEffectsEnabled] = useState(false);
  const [soundEffect, setSoundEffect] = useState<SoundEffectPreset>('none');
  const [activeEditPanel, setActiveEditPanel] = useState<
    'none' | 'trim' | 'split' | 'volume' | 'voiceover' | 'speed'
  >('none');

  // Mode: 10m, 60s, 15s, PHOTO, TEXT (default is PHOTO)
  const [mode, setMode] = useState<CameraMode>('PHOTO');
  const [textPostContent, setTextPostContent] = useState('');
  const [textBgIndex, setTextBgIndex] = useState(0);

  // Modals & Camera Audio
  const [selectedSound, setSelectedSound] = useState<SoundTrack | null>(
    initialSound ||
      sounds.find((s) => s.title.toLowerCase().includes('gut genug')) ||
      sounds[0] ||
      null
  );
  const [showSoundModal, setShowSoundModal] = useState(false);
  const [cameraSoundMuted, setCameraSoundMuted] = useState(false);

  const [bottomStudioTab, setBottomStudioTab] = useState<'CAMERA' | 'CREATE'>('CAMERA');
  const [createSubPanel, setCreateSubPanel] = useState<'menu' | 'live' | 'template'>('menu');
  const [liveTitle, setLiveTitle] = useState('Chill studio & hangout — drop a comment!');
  const [wideFrame, setWideFrame] = useState(false);
  const [draftSavedToast, setDraftSavedToast] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<SavedDraftItem[]>(() => loadSavedDrafts());
  const draftCount = drafts.length;

  // Create Page (CREATE tab) state
  const [templateTab, setTemplateTab] = useState<TemplateCategory>('For You');
  const [templateSearchOpen, setTemplateSearchOpen] = useState(false);
  const [templateQuery, setTemplateQuery] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState<CreateTemplateItem | null>(null);
  const [showDraftsModal, setShowDraftsModal] = useState(false);
  const [showCreateToolModal, setShowCreateToolModal] = useState<'none' | 'aiself' | 'cutout' | 'settings'>('none');
  const [autoSaveDrafts, setAutoSaveDrafts] = useState(true);
  const [hdUpload, setHdUpload] = useState(settings?.videoQualityHd !== false);
  const [cutoutShape, setCutoutShape] = useState<'none' | 'circle' | 'square' | 'split'>('none');

  const [overlayText, setOverlayText] = useState('');
  const [showTextModal, setShowTextModal] = useState(false);
  const [textDraft, setTextDraft] = useState('');

  // Post Details page state
  const [caption, setCaption] = useState('');
  const [hashtagsInput, setHashtagsInput] = useState('#shandeup');
  const [locationInput, setLocationInput] = useState('');
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduledAt, setScheduledAt] = useState(() => {
    const dt = new Date(Date.now() + 3600 * 1000);
    return dt.toISOString().slice(0, 16);
  });
  const [visibility, setVisibility] = useState<'everyone' | 'friends' | 'only_you'>(
    settings?.whoCanWatchVideos || 'everyone'
  );
  const [allowComments, setAllowComments] = useState(true);
  const [allowDuet, setAllowDuet] = useState(true);
  const [allowStitch, setAllowStitch] = useState(true);
  const [saveToDevice, setSaveToDevice] = useState(true);
  const [category, setCategory] = useState<FeedTab>('For You');
  const [posting, setPosting] = useState(false);

  const maxDuration = mode === '10m' ? 600 : mode === '60s' ? 60 : 15;

  // Start front mirror camera stream reliably (with safe fallback constraints)
  useEffect(() => {
    if (step !== 'camera' || recordedPreviewUrl || capturedPhotoUrl || mode === 'TEXT') return;

    let cancelled = false;
    const startCamera = async () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraReady(false);
        return;
      }
      let stream: MediaStream | null = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 1920 },
          },
          audio: false,
        });
      } catch {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        } catch {
          stream = null;
        }
      }

      if (cancelled) {
        stream?.getTracks().forEach((tr) => tr.stop());
        return;
      }
      if (!stream) {
        setCameraReady(false);
        return;
      }

      streamRef.current = stream;
      if (videoPreviewRef.current) {
        videoPreviewRef.current.srcObject = stream;
        videoPreviewRef.current.play().catch(() => {});
      }
      setCameraReady(true);
    };

    startCamera();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
      }
    };
  }, [step, facingMode, recordedPreviewUrl, capturedPhotoUrl, mode]);

  // Keep stream attached to <video> whenever camera view re-mounts or updates
  useEffect(() => {
    if (cameraReady && streamRef.current && videoPreviewRef.current) {
      if (videoPreviewRef.current.srcObject !== streamRef.current) {
        videoPreviewRef.current.srcObject = streamRef.current;
      }
      videoPreviewRef.current.play().catch(() => {});
    }
  }, [cameraReady, facingMode, step, mode, recordedPreviewUrl, capturedPhotoUrl]);

  // Animated virtual studio canvas when hardware camera isn't present
  useEffect(() => {
    if (step !== 'camera' || cameraReady || recordedPreviewUrl || capturedPhotoUrl || mode === 'TEXT') return;
    const canvas = virtualCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const tSec = (now - start) / 1000;
      const w = canvas.width;
      const h = canvas.height;

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#14151c');
      grad.addColorStop(0.5 + Math.sin(tSec * 0.8) * 0.1, '#272936');
      grad.addColorStop(1, '#101116');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle studio light orb
      const orbGrad = ctx.createRadialGradient(
        w * (0.5 + Math.sin(tSec * 0.6) * 0.12),
        h * 0.42,
        12,
        w * 0.5,
        h * 0.42,
        180
      );
      orbGrad.addColorStop(0, flashOn ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.16)');
      orbGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = orbGrad;
      ctx.fillRect(0, 0, w, h);

      // Soft focus silhouette frame
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.36, 46, 0, Math.PI * 2);
      ctx.stroke();

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [step, cameraReady, recordedPreviewUrl, capturedPhotoUrl, mode, flashOn]);

  // Recording progress timer
  useEffect(() => {
    if (!isRecording) return;
    const interval = window.setInterval(() => {
      setRecordSeconds((prev) => {
        if (prev + 0.1 >= maxDuration) {
          stopRecording();
          return maxDuration;
        }
        return Number((prev + 0.1).toFixed(1));
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [isRecording, maxDuration]);

  // Play selected sound live on Camera or Edit studio without interrupting an active user-started stream
  useEffect(() => {
    if (
      (step === 'camera' || step === 'edit') &&
      bottomStudioTab === 'CAMERA' &&
      selectedSound &&
      !cameraSoundMuted &&
      !showSoundModal
    ) {
      if (!soundEngine.isPlaying(selectedSound.id)) {
        soundEngine.playTrack(
          selectedSound.id,
          selectedSound.bpm,
          selectedSound.baseFreq,
          selectedSound.audioUrl,
          {
            volume: soundVolume / 100,
            startOffsetSec: soundTrimStartSec,
            effect: voiceEffectsEnabled ? soundEffect : 'none',
          }
        );
      } else {
        soundEngine.setVolume(soundVolume / 100);
      }
    } else if (!showSoundModal) {
      soundEngine.stop();
    }
  }, [
    step,
    bottomStudioTab,
    selectedSound,
    cameraSoundMuted,
    showSoundModal,
    soundVolume,
    soundTrimStartSec,
    voiceEffectsEnabled,
    soundEffect,
  ]);

  useEffect(() => {
    return () => {
      soundEngine.stop();
      if (recordedPreviewUrl) URL.revokeObjectURL(recordedPreviewUrl);
    };
  }, [recordedPreviewUrl]);

  const handleAddSticker = (preset: Omit<VideoSticker, 'id' | 'x' | 'y' | 'scale' | 'rotation'>) => {
    setStickers((prev) => [
      ...prev,
      {
        ...preset,
        id: `stk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        x: 36 + ((prev.length * 14) % 34),
        y: 34 + ((prev.length * 12) % 34),
        scale: 1,
        rotation: 0,
      },
    ]);
  };

  const handleResetCamera = () => {
    if (isRecording) stopRecording();
    soundEngine.stop();
    setFilter('none');
    setEffect('none');
    setActiveCustomEffect(null);
    setActiveEffectUid(null);
    setActiveCircleKey(null);
    setBeauty(false);
    setSpeed(1);
    setOverlayText('');
    setStickers([]);
    setRecordSeconds(0);
    setRecordedBlob(null);
    setCapturedPhotoUrl(null);
    if (recordedPreviewUrl) {
      URL.revokeObjectURL(recordedPreviewUrl);
      setRecordedPreviewUrl(null);
    }
  };

  const ongezaMwanga = () => {
    setMwanga((m) => {
      const next = m >= 2 ? 1 : Number((m + 0.3).toFixed(1));
      setDraftSavedToast(`💡 Mwanga umeongezwa (${Math.round(next * 100)}%)! Sura inaonekana vizuri!`);
      setTimeout(() => setDraftSavedToast(null), 2000);
      return next;
    });
  };

  const badilishaKamera = () => {
    setFacingMode((m) => {
      const next = m === 'user' ? 'environment' : 'user';
      setDraftSavedToast(next === 'user' ? 'Kamera ya MBELE - Kioo Live!' : 'Kamera ya NYUMA - Unaona mbele yako!');
      setTimeout(() => setDraftSavedToast(null), 2200);
      return next;
    });
  };

  const syncSoundForEffect = (soundId?: string, queryHint?: string) => {
    const q = (queryHint || '').toLowerCase().trim();
    const firstWord = q.split(/\s+/)[0] || '';
    const cache = artistTrackCacheRef.current;

    const cachedArtistTrack =
      (q ? cache[q] : undefined) ||
      (firstWord ? cache[firstWord] : undefined);

    const playNow = (track: SoundTrack) => {
      setSelectedSound(track);
      if (!cameraSoundMuted) {
        soundEngine.playTrack(
          track.id,
          track.bpm,
          track.baseFreq,
          track.audioUrl,
          {
            volume: soundVolume / 100,
            startOffsetSec: soundTrimStartSec,
            effect: voiceEffectsEnabled ? soundEffect : 'none',
          }
        );
      }
    };

    const localMatched =
      cachedArtistTrack ||
      (soundId ? sounds.find((s) => s.id === soundId) : undefined) ||
      (q
        ? sounds.find(
            (s) =>
              s.title.toLowerCase().includes(q) ||
              s.artist.toLowerCase().includes(q) ||
              (firstWord.length >= 4 &&
                (s.title.toLowerCase().includes(firstWord) ||
                  s.artist.toLowerCase().includes(firstWord)))
          )
        : undefined);

    if (localMatched) {
      playNow(localMatched);
      return;
    }

    // Fallback immediate playback while fetching real online artist track if not yet cached
    if (sounds.length > 0) {
      const fallbackTrack =
        sounds[
          Math.abs(
            (queryHint || soundId || '')
              .split('')
              .reduce((acc, c) => acc + c.charCodeAt(0), 0)
          ) % sounds.length
        ];
      if (fallbackTrack) playNow(fallbackTrack);
    }

    if (queryHint && queryHint.trim().length >= 3) {
      fetch(`/api/music/search?q=${encodeURIComponent(queryHint.trim())}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { tracks?: SoundTrack[] } | null) => {
          const onlineTrack = data?.tracks?.[0];
          if (onlineTrack && onlineTrack.audioUrl) {
            cache[q] = onlineTrack;
            if (firstWord) cache[firstWord] = onlineTrack;
            onAddCustomSound?.(onlineTrack);
            playNow(onlineTrack);
          }
        })
        .catch(() => {});
    }
  };

  const handlePostTikTok = () => {
    if (recordedBlob) {
      const url = URL.createObjectURL(recordedBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'SHANDE-UP-video.mp4';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else if (capturedPhotoUrl) {
      const a = document.createElement('a');
      a.href = capturedPhotoUrl;
      a.download = 'SHANDE-UP-sura.png';
      a.click();
    }
    setTiktokUploadModalOpen(true);
  };

  const capturePhotoFrame = () => {
    // Capture from live camera or virtual canvas
    const temp = document.createElement('canvas');
    temp.width = 720;
    temp.height = 1280;
    const ctx = temp.getContext('2d');
    if (ctx) {
      if (combinedFilterCss && combinedFilterCss !== 'none') {
        ctx.filter = combinedFilterCss;
      }
      ctx.save();
      if (facingMode === 'user') {
        ctx.translate(temp.width, 0);
        ctx.scale(-1, 1);
      }
      if (cameraReady && videoPreviewRef.current) {
        ctx.drawImage(videoPreviewRef.current, 0, 0, temp.width, temp.height);
      } else {
        const fallbackImg = document.getElementById('camera-portrait-face') as HTMLImageElement | null;
        if (fallbackImg && fallbackImg.complete) {
          try {
            ctx.drawImage(fallbackImg, 0, 0, temp.width, temp.height);
          } catch {
            if (virtualCanvasRef.current) {
              ctx.drawImage(virtualCanvasRef.current, 0, 0, temp.width, temp.height);
            }
          }
        } else if (virtualCanvasRef.current) {
          ctx.drawImage(virtualCanvasRef.current, 0, 0, temp.width, temp.height);
        } else {
          ctx.fillStyle = '#18181b';
          ctx.fillRect(0, 0, temp.width, temp.height);
        }
      }
      ctx.restore();

      const dataUrl = temp.toDataURL('image/png');
      setCapturedPhotoUrl(dataUrl);
      setRecordSeconds(8);

      // Instant download matching piga() in HTML mockup
      const link = document.createElement('a');
      link.download = 'SHANDE-UP.png';
      link.href = dataUrl;
      link.click();

      // Update user avatar & auto-publish photo to profile matching prompt!
      onUpdateUser?.({ avatar: dataUrl });

      const newPhotoItem: VideoItem = {
        id: `photo_${Date.now()}`,
        creatorId: user.id,
        creatorName: user.displayName,
        creatorUsername: user.username,
        creatorAvatar: dataUrl,
        creatorFollowers: user.followerCount,
        isFollowingCreator: false,
        caption: `Picha Yangu ✨ #SHANDEUP #Mbeya #Tanzania`,
        hashtags: ['SHANDEUP', 'sura', 'picha', 'Tanzania'],
        soundId: selectedSound?.id || 'snd_1',
        soundTitle: selectedSound ? `${selectedSound.title} - ${selectedSound.artist}` : 'Original Sound - SHANDE UP',
        category: 'For You',
        posterUrl: dataUrl,
        sceneTheme: 'custom',
        accentGradient: ['#18181b', '#be123c', '#FE2C55'],
        likes: 1,
        isLiked: true,
        comments: [],
        shares: 0,
        saves: 1,
        isSaved: true,
        isReposted: false,
        isOfflineAvailable: true,
        views: 1,
        isPrivate: false,
        isUserPost: true,
        creatorIsVip: Boolean(user.isVip),
        filter,
        durationSec: 10,
        createdAt: 'Just now',
      };

      setDraftSavedToast('CHAP! 📸 Picha Imepigwa! Nenda Me kuiona! Sura yako inaonekana!');
      setTimeout(() => {
        onPublish(newPhotoItem);
      }, 900);
    }
  };

  const startActualRecording = () => {
    if (mode === 'PHOTO') {
      capturePhotoFrame();
      return;
    }
    if (mode === 'TEXT') {
      setStep('post');
      return;
    }

    recordedChunksRef.current = [];
    setRecordSeconds(0);
    setRecordedBlob(null);
    if (recordedPreviewUrl) {
      URL.revokeObjectURL(recordedPreviewUrl);
      setRecordedPreviewUrl(null);
    }

    let captureStream: MediaStream | null = streamRef.current;
    if (!captureStream && virtualCanvasRef.current?.captureStream) {
      captureStream = virtualCanvasRef.current.captureStream(30);
    }

    if (captureStream && typeof MediaRecorder !== 'undefined') {
      try {
        const recorder = new MediaRecorder(captureStream);
        mediaRecorderRef.current = recorder;
        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) recordedChunksRef.current.push(ev.data);
        };
        recorder.onstop = () => {
          if (recordedChunksRef.current.length > 0) {
            const blob = new Blob(recordedChunksRef.current, { type: recorder.mimeType || 'video/webm' });
            setRecordedBlob(blob);
            setRecordedPreviewUrl(URL.createObjectURL(blob));
          }
        };
        recorder.start(250);
      } catch {
        // Fallback timed recording
      }
    }

    if (selectedSound && !cameraSoundMuted) {
      soundEngine.playTrack(
        selectedSound.id,
        selectedSound.bpm,
        selectedSound.baseFreq,
        selectedSound.audioUrl
      );
    }
    setIsRecording(true);
  };

  const stopRecording = () => {
    setIsRecording(false);
    if (!selectedSound || cameraSoundMuted) {
      soundEngine.stop();
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else if (!recordedPreviewUrl) {
      setRecordSeconds((s) => (s > 0.5 ? s : 3));
    }
  };

  const handleShutterPress = () => {
    if (isRecording) {
      stopRecording();
      return;
    }

    if (timerSec > 0) {
      setCountdown(timerSec);
      let remaining: number = timerSec;
      const timer = window.setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          window.clearInterval(timer);
          setCountdown(null);
          startActualRecording();
        } else {
          setCountdown(remaining);
        }
      }, 1000);
    } else {
      startActualRecording();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (recordedPreviewUrl) URL.revokeObjectURL(recordedPreviewUrl);

    if (file.type.startsWith('video/')) {
      const url = URL.createObjectURL(file);
      const probe = document.createElement('video');
      probe.preload = 'metadata';
      probe.onloadedmetadata = () => {
        const dur = Number.isFinite(probe.duration) ? Math.round(probe.duration) : 12;
        if (dur > 180 && !user.isVip) {
          URL.revokeObjectURL(url);
          e.target.value = '';
          onOpenVip?.();
          return;
        }
        setRecordedBlob(file);
        setRecordedPreviewUrl(url);
        setCapturedPhotoUrl(null);
        setRecordSeconds(Math.min(user.isVip ? 600 : 180, Math.max(3, dur)));
      };
      probe.onerror = () => {
        setRecordedBlob(file);
        setRecordedPreviewUrl(url);
        setCapturedPhotoUrl(null);
        setRecordSeconds(12);
      };
      probe.src = url;
    } else if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setCapturedPhotoUrl(reader.result);
          setRecordedBlob(null);
          setRecordedPreviewUrl(null);
          setRecordSeconds(15);
          setMode('PHOTO');
          setStep('edit');
        }
      };
      reader.readAsDataURL(file);
    }
  };



  const hasClip =
    Boolean(recordedPreviewUrl) ||
    Boolean(capturedPhotoUrl) ||
    recordSeconds > 0 ||
    (mode === 'TEXT' && textPostContent.trim().length > 0);

  const handleGoNext = () => {
    if (isRecording) stopRecording();
    if (mode === 'TEXT' && textPostContent.trim() && !overlayText) {
      setOverlayText(textPostContent.trim());
    }
    setStep('edit');
  };

  const blobToDataUrl = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') resolve(reader.result);
        else reject(new Error('Failed to read blob'));
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });

  const uploadMediaToServer = async (id: string, dataUrl: string, kind: 'video' | 'image'): Promise<string | null> => {
    try {
      const res = await fetch('/api/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, dataUrl, kind }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { url?: string };
      return data.url || null;
    } catch {
      return null;
    }
  };

  const handlePublish = async () => {
    setPosting(true);
    const id = `vid_post_${Date.now()}`;
    let mediaBlobKey: string | undefined;
    let uploadedVideoUrl: string | undefined;
    let uploadedPosterUrl: string | undefined =
      mode === 'TEXT' ? undefined : ASSET_IMAGES.danceCover;

    if (recordedBlob) {
      mediaBlobKey = `blob_${id}`;
      await saveMediaBlob(mediaBlobKey, recordedBlob);
      if (recordedBlob.size <= 12 * 1024 * 1024) {
        try {
          const dataUrl = await blobToDataUrl(recordedBlob);
          const serverUrl = await uploadMediaToServer(id, dataUrl, 'video');
          if (serverUrl) uploadedVideoUrl = serverUrl;
        } catch {
          // Keep local IndexedDB blob fallback
        }
      }
    }

    if (capturedPhotoUrl) {
      if (capturedPhotoUrl.startsWith('data:image/')) {
        const photoBlob = await fetch(capturedPhotoUrl).then((r) => r.blob()).catch(() => null);
        if (photoBlob && !mediaBlobKey) {
          mediaBlobKey = `poster_${id}`;
          await saveMediaBlob(mediaBlobKey, photoBlob);
        }
        const serverPoster = await uploadMediaToServer(`${id}_poster`, capturedPhotoUrl, 'image');
        uploadedPosterUrl = serverPoster || capturedPhotoUrl;
      } else {
        uploadedPosterUrl = capturedPhotoUrl;
      }
    }

    const parsedTags = hashtagsInput
      .split(/[\s,]+/)
      .map((tag) => tag.replace(/^#/, '').trim())
      .filter(Boolean);

    const activeGradient =
      mode === 'TEXT'
        ? TEXT_BG_GRADIENTS[textBgIndex]
        : filter === 'noir'
        ? (['#09090b', '#27272a', '#52525b'] as [string, string, string])
        : (['#18181b', '#be123c', '#FE2C55'] as [string, string, string]);

    const newVideo: VideoItem = {
      id,
      creatorId: user.id,
      creatorName: user.displayName,
      creatorUsername: user.username,
      creatorAvatar: user.avatar,
      creatorFollowers: user.followerCount,
      isFollowingCreator: false,
      caption: caption.trim() || (mode === 'TEXT' && textPostContent.trim() ? textPostContent.trim() : 'Shot on SHANDE UP'),
      hashtags: parsedTags.length > 0 ? parsedTags : ['shandeup'],
      soundId: selectedSound?.id || 'snd_1',
      soundTitle: selectedSound
        ? `${selectedSound.title} - ${selectedSound.artist}`
        : `Original Sound - ${user.displayName}`,
      soundAudioUrl: selectedSound?.audioUrl,
      category,
      videoUrl: uploadedVideoUrl,
      mediaBlobKey,
      posterUrl: uploadedPosterUrl,
      sceneTheme: 'custom',
      accentGradient: activeGradient,
      likes: 0,
      isLiked: false,
      comments: [],
      shares: 0,
      saves: saveToDevice ? 1 : 0,
      isSaved: saveToDevice,
      isReposted: false,
      isOfflineAvailable: saveToDevice,
      views: 1,
      isPrivate: visibility === 'only_you',
      visibility,
      allowComments,
      allowDuet,
      allowStitch,
      isUserPost: true,
      creatorIsVip: Boolean(user.isVip),
      filter,
      effect,
      customEffect: activeCustomEffect || undefined,
      beauty,
      beautify: beauty ? beautify : undefined,
      overlayText: overlayText || (mode === 'TEXT' ? textPostContent.trim() : undefined),
      stickers,
      playbackSpeed: speed,
      durationSec: Math.max(3, Math.round((recordSeconds || 12) * ((trimEnd - trimStart) / 100))),
      createdAt: scheduleEnabled ? `Scheduled · ${scheduledAt.replace('T', ' ')}` : 'Just now',
      soundVolume,
      originalVolume: micVolume,
      soundTrimStartSec,
      soundEffect: voiceEffectsEnabled ? soundEffect : 'none',
      allowUseSound: settings?.allowOthersUseMySound !== false,
      location: locationInput.trim() || undefined,
      scheduledAt: scheduleEnabled ? scheduledAt : undefined,
    };

    soundEngine.stop();
    setPosting(false);
    onPublish(newVideo);
  };

  const baseFilterCss = computeCombinedVideoFilterCss(
    filter,
    beauty,
    beauty ? beautify : undefined
  );
  const combinedFilterCss = [
    baseFilterCss !== 'none' ? baseFilterCss : '',
    mwanga !== 1 ? `brightness(${mwanga})` : '',
  ]
    .filter(Boolean)
    .join(' ') || 'none';

  const ratioFrameClass =
    ratio === '1:1'
      ? 'aspect-square max-h-[65%] my-auto mx-3 rounded-2xl'
      : ratio === '3:4'
      ? 'aspect-[3/4] max-h-[82%] my-auto mx-2 rounded-2xl'
      : wideFrame
      ? 'w-[94%] h-[92%] my-auto rounded-2xl'
      : 'w-full h-full';

  // -------------------- STEP 2 & 3 WRAPPER --------------------
  const renderSharedModals = () => (
    <>
      {/* FILTERS BOTTOM SHEET (6 TikTok tabs + all 31 filters) */}
      {showFiltersSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center"
          onClick={() => setShowFiltersSheet(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#14141B] text-white rounded-t-3xl p-4 pb-6 space-y-4 border-t border-white/10"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-[#25F4EE]" />
                <h2 className="font-display font-bold text-base">Filters</h2>
              </div>
              <div className="flex items-center gap-2">
                {filter !== 'none' && (
                  <button
                    type="button"
                    onClick={() => setFilter('none')}
                    className="px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-semibold hover:bg-white/20"
                  >
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowFiltersSheet(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* 6 Filter Tabs: Portrait, Landscape, Food, Vibe, Retro, Movie */}
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar border-b border-white/10 text-xs font-bold">
              {FILTER_CATEGORIES.map((cat) => {
                const active = activeFilterTab === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveFilterTab(cat)}
                    className={`pb-2.5 relative whitespace-nowrap shrink-0 transition-colors ${
                      active ? 'text-white' : 'text-white/50 hover:text-white/80'
                    }`}
                  >
                    {cat}
                    {active && (
                      <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#FE2C55] rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Filter Color Swatches */}
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => setFilter('none')}
                className="flex flex-col items-center gap-1.5 shrink-0"
              >
                <div
                  className={`w-14 h-16 rounded-xl border-2 flex items-center justify-center bg-zinc-800 ${
                    filter === 'none' ? 'border-[#FE2C55]' : 'border-white/15'
                  }`}
                >
                  <X className="w-5 h-5 text-white/60" />
                </div>
                <span className="text-[11px] font-semibold text-white/80">None</span>
              </button>

              {CAMERA_FILTERS.filter((f) => f.category === activeFilterTab).map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className="flex flex-col items-center gap-1.5 shrink-0"
                  >
                    <div
                      className={`w-14 h-16 rounded-xl overflow-hidden border-2 relative transition-transform ${
                        active ? 'border-[#FE2C55] scale-105' : 'border-white/15'
                      }`}
                    >
                      <img
                        src={ASSET_IMAGES.danceCover}
                        alt={f.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                        style={{ filter: f.css }}
                      />
                      {f.tintColor && (
                        <div
                          className="absolute inset-0 mix-blend-color"
                          style={{
                            backgroundColor: f.tintColor,
                            opacity: f.tintOpacity ?? 0.2,
                          }}
                        />
                      )}
                      <span
                        className="absolute top-1.5 right-1.5 w-3 h-3 rounded-full border border-white/70"
                        style={{ backgroundColor: f.swatchColor }}
                      />
                    </div>
                    <span
                      className={`text-[11px] font-semibold whitespace-nowrap ${
                        active ? 'text-[#FE2C55]' : 'text-white/85'
                      }`}
                    >
                      {f.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* VIEW ALL EFFECTS BOTTOM SHEET (Save kushoto, Tengeneza Effect Yako, Trending | Games juu, 4-column infinite face grid) */}
      {showEffectsSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-end justify-center"
          onClick={() => setShowEffectsSheet(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#14141B] text-white rounded-t-3xl p-4 pb-5 space-y-3 border-t border-white/10 max-h-[76vh] flex flex-col"
          >
            {/* Header: Save kushoto, Tengeneza Effect Yako, Reset/Close kulia */}
            <div className="flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const targetKey = activeEffectUid || activeCircleKey || effect;
                    if (effect !== 'none' && targetKey) {
                      setBookmarkedEffects((prev) => {
                        const exists = prev.includes(targetKey);
                        const next = exists ? prev.filter((x) => x !== targetKey) : [targetKey, ...prev];
                        try {
                          localStorage.setItem('shande_up_saved_effects_v1', JSON.stringify(next));
                        } catch {
                          // ignore
                        }
                        setDraftSavedToast(exists ? 'Effect imeondolewa kwenye Save' : '⭐ Effect imehifadhiwa (Saved)!');
                        setTimeout(() => setDraftSavedToast(null), 1800);
                        return next;
                      });
                    } else {
                      setShowSavedEffectsOnly((s) => !s);
                    }
                  }}
                  className={`px-2.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 border transition-colors ${
                    (effect !== 'none' && bookmarkedEffects.includes(activeEffectUid || activeCircleKey || effect)) ||
                    showSavedEffectsOnly
                      ? 'bg-[#FACE15] text-black border-[#FACE15]'
                      : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${
                      effect !== 'none' && bookmarkedEffects.includes(activeEffectUid || activeCircleKey || effect)
                        ? 'fill-black'
                        : ''
                    }`}
                  />
                  <span>Save{bookmarkedEffects.length > 0 ? ` (${bookmarkedEffects.length})` : ''}</span>
                </button>
                {bookmarkedEffects.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowSavedEffectsOnly((s) => !s)}
                    className={`px-2 py-1.5 rounded-full text-[11px] font-bold transition-colors ${
                      showSavedEffectsOnly
                        ? 'bg-[#25F4EE] text-black'
                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                    }`}
                  >
                    Saved
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowEffectHouseModal(true)}
                className="px-3 py-1.5 rounded-full bg-gradient-to-r from-[#FE2C55] to-[#FF5E7E] hover:brightness-110 text-white text-[11px] font-display font-extrabold flex items-center gap-1.5 shadow-lg shadow-[#FE2C55]/25 whitespace-nowrap shrink-0"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Tengeneza Effect Yako</span>
              </button>

              <div className="flex items-center gap-1">
                {(effect !== 'none' || activeCustomEffect) && (
                  <button
                    type="button"
                    onClick={() => {
                      setEffect('none');
                      setActiveCustomEffect(null);
                      setFilter('natural');
                      setActiveEffectUid(null);
                      setActiveCircleKey('kawaida');
                    }}
                    className="px-2 py-1 rounded-full bg-white/10 text-[11px] font-semibold"
                  >
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowEffectsSheet(false)}
                  aria-label="Close effects"
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Category Tabs: Trending | Games | AI | Face | Animal | Funny | ... */}
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar border-b border-white/10 text-xs font-bold shrink-0">
              {EFFECT_CATEGORIES.map((cat) => {
                const active = !showSavedEffectsOnly && activeEffectTab === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setShowSavedEffectsOnly(false);
                      setActiveEffectTab(cat);
                      setEffectsVisibleCount(40);
                    }}
                    className={`pb-2.5 relative whitespace-nowrap shrink-0 transition-colors ${
                      active ? 'text-white' : 'text-white/50 hover:text-white/80'
                    }`}
                  >
                    {cat}
                    {active && (
                      <span className="absolute bottom-0 inset-x-0 h-0.5 bg-white rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* 4-Column Infinite Face Effects Grid */}
            <div
              ref={effectsGridRef}
              onScroll={(e) => {
                if (showSavedEffectsOnly) return;
                const el = e.currentTarget;
                if (el.scrollTop + el.clientHeight >= el.scrollHeight - 220) {
                  setEffectsVisibleCount((prev) => prev + 24);
                }
              }}
              className="grid grid-cols-4 gap-2 overflow-y-auto pt-1 pr-0.5"
            >
              {/* Normal / Reset Face Tile */}
              {!showSavedEffectsOnly && (
                <button
                  type="button"
                  onClick={() => {
                    setEffect('none');
                    setActiveCustomEffect(null);
                    setFilter('natural');
                    setActiveEffectUid(null);
                    setActiveCircleKey('kawaida');
                    syncSoundForEffect('snd_gut_genug', 'Gut Genug');
                  }}
                  className={`p-1.5 rounded-2xl border flex flex-col items-center gap-1 transition-all ${
                    effect === 'none' && !activeCustomEffect
                      ? 'border-[#FE2C55] bg-[#FE2C55]/20'
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className="w-full aspect-square rounded-xl overflow-hidden border border-white/25 bg-zinc-900 relative">
                    <img
                      src="https://randomuser.me/api/portraits/women/65.jpg"
                      alt="Kawaida"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-0.5 right-0.5 text-[11px] drop-shadow">🙂</span>
                  </div>
                  <span className="text-[10px] font-semibold text-center leading-tight line-clamp-1 w-full">
                    Kawaida
                  </span>
                </button>
              )}

              {(() => {
                const customDefs = customEffects.map(customEffectToCameraDef);
                const items = showSavedEffectsOnly
                  ? [...customDefs, ...CAMERA_EFFECTS].filter((ef) =>
                      bookmarkedEffects.includes(ef.uid || ef.id) || bookmarkedEffects.includes(ef.id)
                    )
                  : getInfiniteEffectsForTab(activeEffectTab, effectsVisibleCount, customDefs);

                if (showSavedEffectsOnly && items.length === 0) {
                  return (
                    <div className="col-span-4 py-10 text-center space-y-1.5 text-white/60">
                      <Bookmark className="w-8 h-8 mx-auto text-white/40" />
                      <p className="text-xs font-bold">Hakuna effect iliyohifadhiwa bado</p>
                      <p className="text-[11px]">Gusa alama ya Save kwenye effect yoyote uipendayo.</p>
                    </div>
                  );
                }

                return (
                  <>
                    {items.map((ef, idx) => {
                      const itemKey = ef.uid || `${ef.id}_${idx}`;
                      const active = activeEffectUid
                        ? activeEffectUid === itemKey
                        : !activeCustomEffect && effect === ef.id;
                      const saved =
                        bookmarkedEffects.includes(itemKey) || bookmarkedEffects.includes(ef.id);
                      const locked = Boolean(ef.isVipOnly && !user.isVip);
                      const thumbCss = ef.filterPreset
                        ? computeCombinedVideoFilterCss(ef.filterPreset, false)
                        : 'none';
                      return (
                        <div
                          key={itemKey}
                          className={`relative p-1.5 rounded-2xl border flex flex-col items-center gap-1 transition-all ${
                            active
                              ? 'border-[#25F4EE] bg-[#25F4EE]/20 ring-1 ring-[#25F4EE]'
                              : 'border-white/10 bg-white/5 hover:bg-white/10'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              if (locked) {
                                onOpenVip?.();
                                return;
                              }
                              setEffect(ef.id);
                              setActiveCustomEffect(ef.customEffect || null);
                              if (ef.filterPreset) setFilter(ef.filterPreset);
                              setActiveEffectUid(itemKey);
                              setActiveCircleKey(ef.id);
                              syncSoundForEffect(ef.soundId, ef.soundQuery || ef.label);
                            }}
                            className="flex flex-col items-center gap-1 w-full"
                          >
                            <div className="w-full aspect-square rounded-xl overflow-hidden border border-white/25 relative bg-zinc-900">
                              <img
                                src={
                                  ef.faceImg ||
                                  `https://randomuser.me/api/portraits/${idx % 2 === 0 ? 'women' : 'men'}/${21 + ((idx * 3) % 68)}.jpg`
                                }
                                alt={ef.label}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                                style={{ filter: thumbCss !== 'none' ? thumbCss : undefined }}
                              />
                              {ef.isUserCreated && (
                                <span className="absolute top-0.5 left-0.5 px-1 py-0.2 rounded bg-[#FE2C55] text-[8px] font-extrabold text-white shadow">
                                  MPYA
                                </span>
                              )}
                              <span className="absolute bottom-0.5 right-0.5 text-xs drop-shadow">
                                {ef.emoji}
                              </span>
                            </div>
                            <span className="text-[10px] font-semibold text-center leading-tight line-clamp-1 w-full">
                              {ef.label}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setBookmarkedEffects((prev) => {
                                const next = prev.includes(itemKey)
                                  ? prev.filter((x) => x !== itemKey)
                                  : [itemKey, ...prev];
                                try {
                                  localStorage.setItem('shande_up_saved_effects_v1', JSON.stringify(next));
                                } catch {
                                  // ignore
                                }
                                return next;
                              });
                            }}
                            aria-label="Save effect"
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/55 flex items-center justify-center text-white/80 hover:text-[#FACE15]"
                          >
                            <Bookmark
                              className={`w-3 h-3 ${
                                saved ? 'fill-[#FACE15] text-[#FACE15]' : ''
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}
                    {!showSavedEffectsOnly && (
                      <div className="col-span-4 py-2 flex justify-center">
                        <button
                          type="button"
                          onClick={() => setEffectsVisibleCount((prev) => prev + 24)}
                          className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-bold text-white/75"
                        >
                          Effects nyingi zaidi...
                        </button>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* BEAUTIFY BOTTOM SHEET (Smooth skin, Whiten, Slim face, Big eyes + On/Off) */}
      {showBeautifySheet && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center"
          onClick={() => setShowBeautifySheet(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#14141B] text-white rounded-t-3xl p-4 pb-6 space-y-4 border-t border-white/10"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#FE2C55]" />
                <h2 className="font-display font-bold text-base">Beautify</h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={beauty}
                  onClick={() => setBeauty((b) => !b)}
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    beauty ? 'bg-[#FE2C55] text-white' : 'bg-white/15 text-white/70'
                  }`}
                >
                  Beauty {beauty ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowBeautifySheet(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              {(
                [
                  { key: 'smoothSkin' as const, label: 'Smooth skin' },
                  { key: 'whiten' as const, label: 'Whiten' },
                  { key: 'slimFace' as const, label: 'Slim face' },
                  { key: 'bigEyes' as const, label: 'Big eyes' },
                ] as const
              ).map((slider) => (
                <div key={slider.key} className="flex items-center gap-3">
                  <span className="w-24 font-semibold text-white/80">{slider.label}</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={beautify[slider.key]}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setBeauty(true);
                      setBeautify((prev) => ({ ...prev, [slider.key]: val }));
                    }}
                    className="flex-1 accent-[#FE2C55]"
                  />
                  <span className="w-9 text-right tabular-nums text-white/70">
                    {beautify[slider.key]}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <SoundLibraryModal
        isOpen={showSoundModal}
        sounds={sounds}
        selectedSoundId={selectedSound?.id ?? null}
        favoriteSoundIds={favoriteSoundIds}
        userDisplayName={user.displayName}
        userAvatar={user.avatar}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
        onToggleFavoriteSound={onToggleFavoriteSound}
        onAddCustomSound={onAddCustomSound}
        onSelectSound={(snd) => {
          setSelectedSound(snd);
          setSoundVolume(100);
          setMicMuted(false);
          setSoundTrimStartSec(0);
          setCameraSoundMuted(false);
          setShowSoundModal(false);
          if (snd) {
            onUseSoundCount?.(snd.id);
            setDraftSavedToast(
              `🎵 Wimbo huu utachezwa ukiposti TikTok (${snd.title} - ${snd.artist})`
            );
            setTimeout(() => setDraftSavedToast(null), 3000);
          }
        }}
        onClose={() => setShowSoundModal(false)}
      />

      <StickerLibraryModal
        isOpen={showStickerModal}
        sounds={sounds}
        selectedSound={selectedSound}
        userUsername={user.username}
        isVip={Boolean(user.isVip)}
        onOpenVip={onOpenVip}
        onAddSticker={handleAddSticker}
        onClose={() => setShowStickerModal(false)}
      />

      {showTextModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-zinc-900 text-[#161823] dark:text-white rounded-2xl p-4 space-y-3">
            <h3 className="font-display font-bold text-sm">Add Text Overlay</h3>
            <input
              type="text"
              autoFocus
              value={textDraft}
              onChange={(e) => setTextDraft(e.target.value)}
              placeholder="Write something on your video..."
              className="w-full px-3 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-800 text-sm focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowTextModal(false)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setOverlayText(textDraft.trim());
                  setShowTextModal(false);
                }}
                className="px-4 py-2 rounded-lg bg-[#FE2C55] text-white text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POST TIKTOK MODAL */}
      {tiktokUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#161823] text-white rounded-3xl p-6 border border-white/10 text-center space-y-4 shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-[#FE2C55]/20 text-[#FE2C55] flex items-center justify-center text-3xl mx-auto">
              📤
            </div>
            <div>
              <h3 className="font-display font-bold text-lg">POST TIKTOK</h3>
              <p className="text-sm text-zinc-300 mt-2">
                Video / Picha yako imeshahifadhiwa kwenye Gallery! Sasa gusa kitufe hapa chini kwenda TikTok kuipost mara moja!
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <a
                href="https://www.tiktok.com/upload"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setTiktokUploadModalOpen(false)}
                className="w-full py-3 rounded-xl bg-[#FE2C55] hover:bg-[#e52349] text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-lg"
              >
                <span>Fungua TikTok Upload</span>
                <span>↗</span>
              </a>
              <button
                type="button"
                onClick={() => setTiktokUploadModalOpen(false)}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white/80 font-semibold text-xs"
              >
                Funga
              </button>
            </div>
          </div>
        </div>
      )}
      <EffectHouseModal
        isOpen={showEffectHouseModal}
        sounds={sounds}
        userDisplayName={user.displayName}
        userAvatar={user.avatar}
        defaultSound={selectedSound}
        liveVideoRef={videoPreviewRef}
        cameraReady={cameraReady}
        onOpenSoundPicker={() => setShowSoundModal(true)}
        onPublishEffect={(created, chosenSound) => {
          setCustomEffects((prev) => {
            const next = [created, ...prev.filter((x) => x.uid !== created.uid)];
            try {
              localStorage.setItem(CUSTOM_EFFECTS_STORAGE_KEY, JSON.stringify(next));
            } catch {
              // ignore
            }
            return next;
          });
          fetch('/api/effects', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(created),
          }).catch(() => {});

          setEffect(created.baseEffect);
          setActiveCustomEffect(created);
          setFilter(created.filterPreset);
          setActiveEffectUid(created.uid);
          setActiveCircleKey(null);

          if (chosenSound) {
            setSelectedSound(chosenSound);
            setCameraSoundMuted(false);
            soundEngine.playTrack(
              chosenSound.id,
              chosenSound.bpm,
              chosenSound.baseFreq,
              chosenSound.audioUrl,
              {
                volume: soundVolume / 100,
                startOffsetSec: soundTrimStartSec,
                effect: voiceEffectsEnabled ? soundEffect : 'none',
              }
            );
          }

          setShowEffectHouseModal(false);
          setShowSavedEffectsOnly(false);
          setActiveEffectTab('Trending');
          setShowEffectsSheet(true);
          requestAnimationFrame(() => {
            if (effectsGridRef.current) effectsGridRef.current.scrollTop = 0;
          });
          setDraftSavedToast(`✨ Effect "${created.label}" imewekwa kwenye Trending!`);
          setTimeout(() => setDraftSavedToast(null), 2600);
        }}
        onClose={() => setShowEffectHouseModal(false)}
      />
    </>
  );

  // -------------------- STEP 2: FULL TIKTOK EDIT STUDIO (Trim, Text, Stickers, Effects, Filters, Music, Voiceover, Captions, Speed, Volume) --------------------
  if (step === 'edit') {
    return (
      <div className="fixed inset-0 z-50 bg-black text-white flex flex-col overflow-hidden">
        {/* Top Bar: Rudi nyuma | Add sound "Golden Rooftop Groove" | Next nyekundu */}
        <header className="flex items-center justify-between gap-2 px-3 py-3 z-30 shrink-0">
          <button
            type="button"
            onClick={() => setStep('camera')}
            className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 shrink-0"
            aria-label="Back to camera"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {draftSavedToast && (
            <div className="absolute top-14 inset-x-4 z-50 flex justify-center pointer-events-none">
              <div className="px-4 py-2 rounded-full bg-black/90 backdrop-blur-md border border-white/25 text-white text-xs font-bold shadow-2xl flex items-center gap-2">
                <Music2 className="w-4 h-4 text-[#25F4EE]" />
                <span>{draftSavedToast}</span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowSoundModal(true)}
            className="px-3.5 py-2 rounded-full bg-white/15 border border-white/20 flex items-center justify-center gap-1.5 text-xs font-semibold min-w-0 max-w-[230px] sm:max-w-xs hover:bg-white/25 transition-colors"
          >
            <Music2 className="w-3.5 h-3.5 text-[#25F4EE] shrink-0" />
            <span className="truncate">
              {selectedSound ? `Add sound "${selectedSound.title}"` : 'Add sound "Golden Rooftop Groove"'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.stop();
              setStep('post');
            }}
            className="px-4 py-2 rounded-full bg-[#FE2C55] text-white text-xs font-display font-bold shadow-md shadow-[#FE2C55]/30 hover:bg-[#e52349] shrink-0"
          >
            Next
          </button>
        </header>

        {/* Preview Stage with Draggable/Resizable/Rotatable Stickers & Crop Ratio */}
        <div className="relative flex-1 mx-3 rounded-2xl overflow-hidden bg-black flex items-center justify-center">
          <div
            className={`relative w-full h-full flex items-center justify-center overflow-hidden rounded-2xl transition-all duration-200 ${
              ratio === '3:4'
                ? 'max-h-full aspect-[3/4] mx-auto my-auto'
                : ratio === '1:1'
                ? 'max-w-full aspect-square mx-auto my-auto'
                : 'w-full h-full'
            }`}
          >
          {recordedPreviewUrl ? (
            <video
              src={recordedPreviewUrl}
              autoPlay
              loop
              playsInline
              muted={micVolume === 0}
              className="w-full h-full object-cover"
              style={{ filter: combinedFilterCss }}
            />
          ) : mode === 'TEXT' ? (
            <div
              className="w-full h-full flex items-center justify-center p-6"
              style={{
                background: `linear-gradient(135deg, ${TEXT_BG_GRADIENTS[textBgIndex][0]}, ${TEXT_BG_GRADIENTS[textBgIndex][1]}, ${TEXT_BG_GRADIENTS[textBgIndex][2]})`,
              }}
            >
              <p className="font-display font-bold text-2xl text-center">{textPostContent}</p>
            </div>
          ) : (
            <img
              src={capturedPhotoUrl || ASSET_IMAGES.danceCover}
              alt="Edit preview"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              style={{ filter: combinedFilterCss }}
            />
          )}

          {/* Filter tint + Visual Effect Overlay */}
          <EffectVisualOverlay
            filter={filter}
            effect={effect}
            customEffect={activeCustomEffect || undefined}
          />

          {overlayText && (
            <div className="absolute inset-x-8 top-1/4 flex justify-center pointer-events-none z-10">
              <span className="px-4 py-1.5 rounded-xl bg-black/65 text-white font-display font-bold text-lg shadow-lg">
                {overlayText}
              </span>
            </div>
          )}

          {splitPoints.length > 0 && (
            <div className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md text-[10px] font-bold text-[#25F4EE]">
              {splitPoints.length + 1} Split Clips · Active #{selectedSegmentIdx + 1}
            </div>
          )}

          {/* Movable, Resizable, Rotatable Stickers Canvas */}
          <StickerCanvas stickers={stickers} editable={true} onChangeStickers={setStickers} />
          </div>

          {/* Right Vertical TikTok Edit Rail: Stickers, Text, Filters, Effects, Beautify, Sound, Trim */}
          <div className="absolute right-2.5 top-3 z-30 flex flex-col items-center gap-3 py-1">
            {[
              { id: 'stickers', label: 'Stickers', icon: Smile, active: stickers.length > 0, action: () => setShowStickerModal(true) },
              { id: 'text', label: 'Text', icon: Type, active: Boolean(overlayText), action: () => { setTextDraft(overlayText); setShowTextModal(true); } },
              { id: 'filters', label: 'Filters', icon: Wand2, active: filter !== 'none', action: () => setShowFiltersSheet(true) },
              { id: 'effects', label: 'Effects', icon: Sparkles, active: effect !== 'none', action: () => setShowEffectsSheet(true) },
              { id: 'beautify', label: 'Beautify', icon: Sparkles, active: beauty, action: () => setShowBeautifySheet(true) },
              { id: 'music', label: 'Sound', icon: Music2, active: Boolean(selectedSound), action: () => setShowSoundModal(true) },
              { id: 'trim', label: 'Trim', icon: Scissors, active: trimStart > 0 || trimEnd < 100 || activeEditPanel === 'trim', action: () => setActiveEditPanel((p) => (p === 'trim' ? 'none' : 'trim')) },
            ].map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={tool.action}
                  className="flex flex-col items-center gap-0.5 min-w-[44px] shrink-0"
                >
                  <div
                    className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center shadow ${
                      tool.active ? 'bg-[#FE2C55] text-white' : 'bg-black/55 text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-semibold text-white drop-shadow">{tool.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Edit Sub-Panels (Trim, Split, Speed, Volume, Voiceover) */}
        {activeEditPanel === 'trim' && (
          <div className="px-4 py-3 bg-[#14141B] border-t border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Trim Clip ({trimStart}% – {trimEnd}%)</span>
              <button type="button" onClick={() => setActiveEditPanel('none')} className="text-[#25F4EE]">Done</button>
            </div>
            <div className="flex items-center gap-3">
              <input type="range" min={0} max={80} value={trimStart} onChange={(e) => setTrimStart(Math.min(Number(e.target.value), trimEnd - 15))} className="flex-1 accent-[#FE2C55]" />
              <input type="range" min={20} max={100} value={trimEnd} onChange={(e) => setTrimEnd(Math.max(Number(e.target.value), trimStart + 15))} className="flex-1 accent-[#25F4EE]" />
            </div>
          </div>
        )}

        {activeEditPanel === 'split' && (
          <div className="px-4 py-3 bg-[#14141B] border-t border-white/10 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Split Clip ({splitPoints.length + 1} segments)</span>
              <button type="button" onClick={() => setActiveEditPanel('none')} className="text-[#25F4EE]">Done</button>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {[0, ...splitPoints, 100].slice(0, -1).map((startPct, idx, arr) => {
                const endPct = idx + 1 < arr.length ? arr[idx + 1] : 100;
                const active = selectedSegmentIdx === idx;
                return (
                  <button
                    key={`${startPct}-${idx}`}
                    type="button"
                    onClick={() => setSelectedSegmentIdx(idx)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border shrink-0 ${
                      active
                        ? 'border-[#FE2C55] bg-[#FE2C55]/20 text-white'
                        : 'border-white/15 bg-white/5 text-white/75'
                    }`}
                  >
                    Clip {idx + 1} ({startPct}%–{endPct}%)
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const nextSplit = Math.round(
                    ((splitPoints.length + 1) / (splitPoints.length + 2)) * 100
                  );
                  if (!splitPoints.includes(nextSplit)) {
                    setSplitPoints((prev) => [...prev, nextSplit].sort((a, b) => a - b));
                  }
                }}
                className="flex-1 py-2 rounded-xl bg-[#FE2C55] text-white text-xs font-bold"
              >
                Split at playhead
              </button>
              {splitPoints.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSplitPoints([]);
                    setSelectedSegmentIdx(0);
                  }}
                  className="px-3 py-2 rounded-xl bg-white/10 text-xs font-semibold"
                >
                  Merge all
                </button>
              )}
            </div>
          </div>
        )}

        {activeEditPanel === 'speed' && (
          <div className="px-4 py-3 bg-[#14141B] border-t border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Playback Speed ({speed}x)</span>
              <button type="button" onClick={() => setActiveEditPanel('none')} className="text-[#25F4EE]">Done</button>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {SPEED_OPTIONS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeed(sp)}
                  className={`py-2 rounded-xl text-xs font-bold transition-colors ${
                    speed === sp ? 'bg-white text-black' : 'bg-white/10 text-white/80 hover:bg-white/20'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>
          </div>
        )}

        {activeEditPanel === 'volume' && (
          <div className="px-4 py-3.5 bg-[#14141B] border-t border-white/10 space-y-3 max-h-[46vh] overflow-y-auto">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Sound Settings & Volume Mixer</span>
              <button type="button" onClick={() => setActiveEditPanel('none')} className="text-[#25F4EE]">Done</button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-24 text-white/70">Original sound</span>
                <input type="range" min={0} max={100} value={micVolume} onChange={(e) => setMicVolume(Number(e.target.value))} className="flex-1 accent-[#25F4EE]" />
                <span className="w-8 text-right tabular-nums">{micVolume}%</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-24 text-white/70">Added sound</span>
                <input type="range" min={0} max={100} value={soundVolume} onChange={(e) => setSoundVolume(Number(e.target.value))} className="flex-1 accent-[#FE2C55]" />
                <span className="w-8 text-right tabular-nums">{soundVolume}%</span>
              </div>
              {selectedSound && (
                <div className="flex items-center gap-3 pt-1">
                  <span className="w-24 text-white/70">Trim sound</span>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(1, selectedSound.durationSec - 3)}
                    value={soundTrimStartSec}
                    onChange={(e) => setSoundTrimStartSec(Number(e.target.value))}
                    className="flex-1 accent-[#FACE15]"
                  />
                  <span className="w-8 text-right tabular-nums">{soundTrimStartSec}s</span>
                </div>
              )}
            </div>

            {/* Voice / Sound Effects: Echo, Robot, Chipmunk, Deep */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold">Voice & Sound Effects</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = !voiceEffectsEnabled;
                    setVoiceEffectsEnabled(next);
                    if (next && soundEffect === 'none') setSoundEffect('echo');
                  }}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    voiceEffectsEnabled ? 'bg-[#FE2C55] text-white' : 'bg-white/15 text-white/70'
                  }`}
                >
                  {voiceEffectsEnabled ? 'On' : 'Off'}
                </button>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(
                  [
                    { id: 'none', label: 'Original' },
                    { id: 'echo', label: 'Echo' },
                    { id: 'robot', label: 'Robot' },
                    { id: 'chipmunk', label: 'Chipmunk' },
                    { id: 'deep', label: 'Deep' },
                  ] as { id: SoundEffectPreset; label: string }[]
                ).map((fx) => {
                  const active = (voiceEffectsEnabled ? soundEffect : 'none') === fx.id;
                  return (
                    <button
                      key={fx.id}
                      type="button"
                      onClick={() => {
                        setSoundEffect(fx.id);
                        setVoiceEffectsEnabled(fx.id !== 'none');
                      }}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap ${
                        active
                          ? 'bg-[#25F4EE] text-black'
                          : 'bg-white/10 text-white/80 hover:bg-white/20'
                      }`}
                    >
                      {fx.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Auto captions from sound & Allow others use my sound */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  const next = !captionsEnabled;
                  setCaptionsEnabled(next);
                  onUpdateSettings?.({ autoCaptionsFromSound: next });
                }}
                className={`p-2 rounded-xl border text-left font-semibold ${
                  captionsEnabled ? 'border-[#25F4EE] bg-[#25F4EE]/15 text-[#25F4EE]' : 'border-white/15 bg-white/5 text-white/75'
                }`}
              >
                Auto captions: {captionsEnabled ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings?.({
                    allowOthersUseMySound: settings?.allowOthersUseMySound === false,
                  })
                }
                className={`p-2 rounded-xl border text-left font-semibold ${
                  settings?.allowOthersUseMySound !== false
                    ? 'border-[#FE2C55] bg-[#FE2C55]/15 text-white'
                    : 'border-white/15 bg-white/5 text-white/75'
                }`}
              >
                Use my sound: {settings?.allowOthersUseMySound !== false ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        )}

        {activeEditPanel === 'voiceover' && (
          <div className="px-4 py-3 bg-[#14141B] border-t border-white/10 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold">{voiceoverRecorded ? 'Voiceover track recorded' : 'Tap to record Voiceover'}</p>
              <p className="text-[11px] text-white/60">Layer your voice over the video</p>
            </div>
            <button
              type="button"
              onClick={() => setVoiceoverRecorded((v) => !v)}
              className={`px-4 py-2 rounded-full text-xs font-bold ${
                voiceoverRecorded ? 'bg-emerald-500 text-black' : 'bg-[#FE2C55] text-white'
              }`}
            >
              {voiceoverRecorded ? 'Recorded ✓' : 'Record Voiceover'}
            </button>
          </div>
        )}

        {/* TikTok Photo & Video Edit Toolbar: Filters, Text, Stickers, Crop */}
        <div className="px-4 py-3 bg-zinc-950 border-t border-white/10 flex items-center justify-around text-xs font-bold">
          <button
            type="button"
            onClick={() => setShowFiltersSheet(true)}
            className="flex flex-col items-center gap-1 text-white/90 hover:text-[#FE2C55] transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
              <Wand2 className="w-4 h-4 text-[#FE2C55]" />
            </div>
            <span>Filters</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTextDraft(overlayText);
              setShowTextModal(true);
            }}
            className="flex flex-col items-center gap-1 text-white/90 hover:text-[#25F4EE] transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
              <Type className="w-4 h-4 text-[#25F4EE]" />
            </div>
            <span>Text</span>
          </button>
          <button
            type="button"
            onClick={() => setShowStickerModal(true)}
            className="flex flex-col items-center gap-1 text-white/90 hover:text-[#FACE15] transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
              <Smile className="w-4 h-4 text-[#FACE15]" />
            </div>
            <span>Stickers</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRatio((r) => (r === 'full' ? '3:4' : r === '3:4' ? '1:1' : 'full'));
              setDraftSavedToast('📐 Crop ratio adjusted!');
              setTimeout(() => setDraftSavedToast(null), 1500);
            }}
            className="flex flex-col items-center gap-1 text-white/90 hover:text-purple-400 transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
              <Crop className="w-4 h-4 text-purple-400" />
            </div>
            <span>Crop</span>
          </button>
        </div>

        {renderSharedModals()}
      </div>
    );
  }

  // -------------------- STEP 3: POST DETAILS PAGE --------------------
  if (step === 'post') {
    return (
      <div className="fixed inset-0 z-50 bg-white dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] flex flex-col">
        <header className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setStep('edit')}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
            aria-label="Back to edit"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display font-bold text-base">Post</h1>
          <div className="w-10" />
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="max-w-2xl mx-auto space-y-5 pb-24">
            {/* Quick After-Record Edit Bar: Add sound, text, sticker, filter, effect, caption */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {[
                { label: selectedSound ? selectedSound.title : 'Add sound', icon: Music2, active: Boolean(selectedSound), onClick: () => setShowSoundModal(true) },
                { label: 'Add text', icon: Type, active: Boolean(overlayText), onClick: () => { setTextDraft(overlayText); setShowTextModal(true); } },
                { label: `Add sticker${stickers.length ? ` (${stickers.length})` : ''}`, icon: Smile, active: stickers.length > 0, onClick: () => setShowStickerModal(true) },
                { label: filter !== 'none' ? `Filter: ${filter}` : 'Add filter', icon: Wand2, active: filter !== 'none', onClick: () => setShowFiltersSheet(true) },
                { label: effect !== 'none' ? `Effect: ${effect}` : 'Add effect', icon: Sparkles, active: effect !== 'none', onClick: () => setShowEffectsSheet(true) },
                { label: captionsEnabled ? 'Captions ON' : 'Auto captions', icon: Captions, active: captionsEnabled, onClick: () => setCaptionsEnabled((c) => !c) },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.onClick}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 border ${
                      item.active
                        ? 'border-[#FE2C55] bg-[#FE2C55]/10 text-[#FE2C55]'
                        : 'border-zinc-200 dark:border-zinc-800 bg-[#F8F8F8] dark:bg-zinc-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Description + Preview */}
            <div className="flex gap-3.5 items-start">
              <div className="flex-1 space-y-2.5">
                <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400">
                  Add caption
                </label>
                <textarea
                  rows={4}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Describe your post, add mentions, or share the story..."
                  className="w-full p-3 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#FE2C55]/50 resize-none"
                />
                <div>
                  <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-1.5">
                    Add hashtag
                  </label>
                  <input
                    type="text"
                    value={hashtagsInput}
                    onChange={(e) => setHashtagsInput(e.target.value)}
                    placeholder="#shandeup #fyp"
                    className="w-full px-3 py-2 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {QUICK_HASHTAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          if (!hashtagsInput.toLowerCase().includes(`#${tag.toLowerCase()}`)) {
                            setHashtagsInput((prev) => `${prev.trim()} #${tag}`.trim());
                          }
                        }}
                        className="px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-xs font-medium hover:bg-zinc-200 dark:hover:bg-zinc-700"
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Cover Preview + Quick Stickers Button on Post Edit Page */}
              <div className="flex flex-col items-center gap-2 shrink-0">
                <div
                  className="w-28 aspect-[9/16] rounded-xl overflow-hidden bg-black relative border border-zinc-200 dark:border-zinc-800 flex items-center justify-center"
                  style={
                    mode === 'TEXT'
                      ? {
                          background: `linear-gradient(135deg, ${TEXT_BG_GRADIENTS[textBgIndex][0]}, ${TEXT_BG_GRADIENTS[textBgIndex][1]}, ${TEXT_BG_GRADIENTS[textBgIndex][2]})`,
                        }
                      : undefined
                  }
                >
                  {recordedPreviewUrl ? (
                    <video
                      src={recordedPreviewUrl}
                      muted
                      autoPlay
                      loop
                      playsInline
                      className="w-full h-full object-cover"
                      style={{ filter: combinedFilterCss }}
                    />
                  ) : mode !== 'TEXT' ? (
                    <img
                      src={capturedPhotoUrl || ASSET_IMAGES.danceCover}
                      alt="Post preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      style={{ filter: combinedFilterCss }}
                    />
                  ) : null}
                  <EffectVisualOverlay
                    filter={filter}
                    effect={effect}
                    customEffect={activeCustomEffect || undefined}
                  />
                  {(overlayText || (mode === 'TEXT' && textPostContent)) && (
                    <span className="px-2 py-1 text-white text-[11px] font-bold text-center break-words z-10">
                      {overlayText || textPostContent}
                    </span>
                  )}
                  <StickerCanvas stickers={stickers} editable={false} />
                </div>

                <button
                  type="button"
                  onClick={() => setShowStickerModal(true)}
                  className="w-28 py-1.5 rounded-lg bg-[#F1F1F2] dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-bold flex items-center justify-center gap-1"
                >
                  <Smile className="w-3.5 h-3.5 text-[#FE2C55]" />
                  <span>Stickers{stickers.length > 0 ? ` (${stickers.length})` : ''}</span>
                </button>
              </div>
            </div>

            {/* Add Location */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400">
                Add location
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#FE2C55] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  placeholder="Add city or place..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {LOCATION_SUGGESTIONS.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocationInput(loc)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                      locationInput === loc
                        ? 'bg-[#FE2C55] text-white'
                        : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                    }`}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </div>

            {/* Feed Topic */}
            <div>
              <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-2">
                Feed Topic
              </label>
              <div className="flex flex-wrap gap-2">
                {(['For You', 'STEM', 'Community'] as FeedTab[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      category === cat
                        ? 'bg-[#161823] dark:bg-white text-white dark:text-[#161823]'
                        : 'bg-[#F1F1F2] dark:bg-zinc-900 text-[#52545E] dark:text-zinc-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Who can watch & Toggles + Schedule post */}
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800 overflow-hidden">
              <div className="p-3.5 bg-[#F8F8F8] dark:bg-zinc-900/70">
                <p className="text-sm font-semibold mb-2.5">Who can watch this video</p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'everyone' as const, label: 'Everyone', icon: Globe },
                    { id: 'friends' as const, label: 'Friends', icon: Users },
                    { id: 'only_you' as const, label: 'Only you', icon: Lock },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = visibility === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setVisibility(opt.id)}
                        className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold border transition-all ${
                          active
                            ? 'border-[#FE2C55] bg-[#FE2C55]/10 text-[#FE2C55]'
                            : 'border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {[
                { label: 'Allow comment', value: allowComments, set: setAllowComments },
                { label: 'Allow Duet', value: allowDuet, set: setAllowDuet },
                { label: 'Allow Stitch', value: allowStitch, set: setAllowStitch },
                { label: 'Save to device', value: saveToDevice, set: setSaveToDevice },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between px-4 py-3.5 bg-white dark:bg-[#0B0B0F]"
                >
                  <span className="text-sm font-medium">{item.label}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.value}
                    onClick={() => item.set(!item.value)}
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                      item.value ? 'bg-[#FE2C55]' : 'bg-zinc-300 dark:bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        item.value ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              ))}

              {/* Schedule post */}
              <div className="px-4 py-3.5 bg-white dark:bg-[#0B0B0F] space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#FE2C55]" />
                    <span className="text-sm font-medium">Schedule post</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={scheduleEnabled}
                    onClick={() => setScheduleEnabled((s) => !s)}
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                      scheduleEnabled ? 'bg-[#FE2C55]' : 'bg-zinc-300 dark:bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        scheduleEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                {scheduleEnabled && (
                  <input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium"
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0B0B0F]">
          {draftSavedToast && (
            <p className="text-center text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-2">
              {draftSavedToast}
            </p>
          )}
          <div className="max-w-2xl mx-auto flex gap-3">
            <button
              type="button"
              onClick={() => {
                const newDraft: SavedDraftItem = {
                  id: `draft_${Date.now()}`,
                  caption: caption.trim() || 'Untitled draft',
                  hashtags: hashtagsInput,
                  location: locationInput.trim() || undefined,
                  scheduledAt: scheduleEnabled ? scheduledAt : undefined,
                  visibility,
                  filter,
                  effect,
                  beauty,
                  beautify: beauty ? beautify : undefined,
                  overlayText,
                  stickers,
                  posterUrl: capturedPhotoUrl || ASSET_IMAGES.danceCover,
                  createdAt: new Date().toLocaleDateString(),
                };
                const next = [newDraft, ...drafts];
                setDrafts(next);
                try {
                  localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(next));
                } catch {
                  // Ignore storage errors
                }
                setDraftSavedToast('Saved to Drafts!');
                window.setTimeout(() => setDraftSavedToast(null), 2200);
              }}
              className="flex-1 h-12 rounded-xl border border-zinc-300 dark:border-zinc-700 font-semibold text-sm hover:bg-zinc-50 dark:hover:bg-zinc-900 flex items-center justify-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Save as Draft{draftCount > 0 ? ` (${draftCount})` : ''}</span>
            </button>
            <button
              type="button"
              onClick={handlePostTikTok}
              className="flex-1 h-12 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-display font-bold text-xs flex items-center justify-center gap-1.5 shadow-md"
            >
              <span>📤</span>
              <span>POST TIKTOK</span>
            </button>
            <button
              type="button"
              disabled={posting}
              onClick={handlePublish}
              className="flex-[2] h-12 rounded-xl bg-[#FE2C55] hover:bg-[#e52349] text-white font-display font-bold text-sm shadow-lg shadow-[#FE2C55]/25"
            >
              {posting ? 'Posting...' : scheduleEnabled ? 'Schedule Post' : 'Post'}
            </button>
          </div>
        </div>
        {renderSharedModals()}
      </div>
    );
  }

  // -------------------- STEP 1: EXACT TIKTOK CAMERA LAYOUT --------------------
  return (
    <div className="fixed inset-0 z-50 bg-black text-white flex flex-col overflow-hidden">
      {/* Main Camera Container */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden bg-black">
        <div className={`relative overflow-hidden bg-zinc-950 transition-all duration-200 ${ratioFrameClass}`}>
          {/* Mode: TEXT Composer */}
          {mode === 'TEXT' && !recordedPreviewUrl && !capturedPhotoUrl ? (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center p-6"
              style={{
                background: `linear-gradient(135deg, ${TEXT_BG_GRADIENTS[textBgIndex][0]}, ${TEXT_BG_GRADIENTS[textBgIndex][1]}, ${TEXT_BG_GRADIENTS[textBgIndex][2]})`,
              }}
            >
              <textarea
                value={textPostContent}
                onChange={(e) => setTextPostContent(e.target.value)}
                placeholder="Type your text post here..."
                rows={4}
                className="w-full max-w-sm bg-transparent text-white text-center font-display font-bold text-2xl placeholder:text-white/55 focus:outline-none resize-none"
              />
              <button
                type="button"
                onClick={() => setTextBgIndex((i) => (i + 1) % TEXT_BG_GRADIENTS.length)}
                className="mt-4 px-3.5 py-1.5 rounded-full bg-black/40 backdrop-blur-md text-xs font-semibold border border-white/20"
              >
                Change background
              </button>
            </div>
          ) : (
            <>
              {/* Live Front Mirror Hardware Camera (kept mounted so srcObject attaches reliably) */}
              {!recordedPreviewUrl && !capturedPhotoUrl && (
                <video
                  ref={videoPreviewRef}
                  autoPlay
                  playsInline
                  muted
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 ${
                    cameraReady ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                  style={{
                    filter: combinedFilterCss,
                    transform: computeEffectTransform(effect, facingMode === 'user'),
                  }}
                />
              )}

              {/* Virtual Camera Fallback / Mirror Portrait Preview */}
              {!cameraReady && !recordedPreviewUrl && !capturedPhotoUrl && (
                <div className="absolute inset-0 w-full h-full overflow-hidden flex items-center justify-center bg-black">
                  <img
                    id="camera-portrait-face"
                    crossOrigin="anonymous"
                    src={
                      facingMode === 'user'
                        ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&auto=format&fit=crop&q=80'
                        : 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=900&auto=format&fit=crop&q=80'
                    }
                    alt={facingMode === 'user' ? 'Kamera ya mbele live' : 'Kamera ya nyuma live'}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-200"
                    style={{
                      filter: combinedFilterCss,
                      transform: computeEffectTransform(effect, facingMode === 'user'),
                    }}
                  />
                  <canvas
                    ref={virtualCanvasRef}
                    width={360}
                    height={640}
                    className="hidden"
                  />
                </div>
              )}

              {/* Captured Photo Preview */}
              {capturedPhotoUrl && !recordedPreviewUrl && (
                <img
                  src={capturedPhotoUrl}
                  alt="Captured frame"
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{ filter: combinedFilterCss }}
                />
              )}

              {/* Recorded Video Preview */}
              {recordedPreviewUrl && (
                <video
                  src={recordedPreviewUrl}
                  autoPlay
                  loop
                  playsInline
                  muted
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{ filter: combinedFilterCss }}
                />
              )}
            </>
          )}

          {/* Flash Brightness Overlay */}
          {flashOn && (
            <div className="absolute inset-0 pointer-events-none ring-8 ring-inset ring-white/55 bg-white/10" />
          )}

          {/* Filter Color Tint & Active Visual Effects */}
          <EffectVisualOverlay
            filter={filter}
            effect={effect}
            customEffect={activeCustomEffect || undefined}
          />

          {/* Text Sticker Overlay */}
          {overlayText && (
            <div className="absolute inset-x-8 top-1/3 flex justify-center pointer-events-none z-20">
              <span className="px-4 py-1.5 rounded-xl bg-black/65 text-white font-display font-bold text-lg shadow-lg">
                {overlayText}
              </span>
            </div>
          )}

          {/* Interactive Movable/Resizable/Rotatable Stickers on Camera */}
          <StickerCanvas stickers={stickers} editable={true} onChangeStickers={setStickers} />
        </div>

        {/* Recording Progress Bar at very top */}
        {isRecording && (
          <div className="absolute top-0 inset-x-0 h-1.5 bg-white/25 z-40">
            <div
              className="h-full bg-[#FE2C55] transition-all duration-100"
              style={{ width: `${Math.min(100, (recordSeconds / maxDuration) * 100)}%` }}
            />
          </div>
        )}

        {/* Countdown Overlay */}
        {countdown !== null && (
          <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center">
            <span className="text-7xl font-display font-extrabold text-white animate-pulse">
              {countdown}
            </span>
          </div>
        )}

        {/* TOP BAR: X kushoto, katikati Add sound, kulia Flip camera */}
        <div className="absolute top-3 inset-x-3 z-30 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.stop();
              onClose();
            }}
            aria-label="Close camera"
            className="w-10 h-10 rounded-full bg-black/45 backdrop-blur-md flex items-center justify-center hover:bg-black/65 shrink-0 shadow-md text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={() => setShowSoundModal(true)}
            className="px-4 py-2 rounded-full bg-black/55 backdrop-blur-md border border-white/20 flex items-center gap-2 text-xs font-bold max-w-[230px] truncate hover:bg-black/75 shadow-md text-white transition-all"
          >
            <Music2 className="w-4 h-4 text-[#25F4EE] shrink-0" />
            <span className="truncate">
              {selectedSound ? `Add sound · ${selectedSound.title}` : 'Add sound'}
            </span>
          </button>

          <div className="w-10 h-10 shrink-0" />
        </div>

        {/* Floating toast notification */}
        {draftSavedToast && (
          <div className="absolute top-16 inset-x-4 z-50 flex justify-center pointer-events-none">
            <div className="px-4 py-2 rounded-full bg-black/90 backdrop-blur-md border border-white/25 text-white text-xs font-bold shadow-2xl flex items-center gap-2">
              <Music2 className="w-4 h-4 text-[#25F4EE]" />
              <span>{draftSavedToast}</span>
            </div>
          </div>
        )}

        {/* RIGHT SIDE VERTICAL TOOLS: Flip, Timer, Flash, Beauty, Filters - kama TikTok */}
        <div className="absolute right-2.5 top-16 z-30 flex flex-col items-center gap-3 py-1">
          {/* Flip */}
          <button
            type="button"
            onClick={badilishaKamera}
            aria-label="Flip"
            className="flex flex-col items-center gap-0.5 min-w-[44px] shrink-0"
          >
            <div className="w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md flex items-center justify-center text-white shadow">
              <RefreshCw className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-semibold text-white drop-shadow">Flip</span>
          </button>

          {/* Timer */}
          <button
            type="button"
            onClick={() => setTimerSec((t) => (t === 0 ? 3 : t === 3 ? 10 : 0))}
            aria-label="Timer"
            className="flex flex-col items-center gap-0.5 min-w-[44px] shrink-0"
          >
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-colors shadow ${
                timerSec !== 0 ? 'bg-[#FE2C55] text-white' : 'bg-black/45 text-white hover:bg-black/65'
              }`}
            >
              <Clock className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-semibold text-white drop-shadow">
              {timerSec === 0 ? 'Timer' : `${timerSec}s`}
            </span>
          </button>

          {/* Flash */}
          <button
            type="button"
            onClick={() => setFlashOn((f) => !f)}
            aria-label="Flash"
            className="flex flex-col items-center gap-0.5 min-w-[44px] shrink-0"
          >
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-colors shadow ${
                flashOn ? 'bg-[#FACE15] text-black' : 'bg-black/45 text-white hover:bg-black/65'
              }`}
            >
              {flashOn ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
            </div>
            <span className="text-[10px] font-semibold text-white drop-shadow">
              {flashOn ? 'Flash ON' : 'Flash'}
            </span>
          </button>

          {/* Beauty */}
          <button
            type="button"
            onClick={() => {
              setBeauty((b) => {
                const next = !b;
                setDraftSavedToast(next ? '✨ Beauty ON - Uso safi!' : 'Beauty OFF');
                setTimeout(() => setDraftSavedToast(null), 1800);
                return next;
              });
            }}
            aria-label="Beauty"
            className="flex flex-col items-center gap-0.5 min-w-[44px] shrink-0"
          >
            <div
              className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition-colors shadow ${
                beauty ? 'bg-[#FE2C55] text-white' : 'bg-black/45 text-white hover:bg-black/65'
              }`}
            >
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-semibold text-white drop-shadow">Beauty</span>
          </button>

          {/* Filters */}
          <button
            type="button"
            onClick={() => setShowFiltersSheet(true)}
            aria-label="Filters"
            className="flex flex-col items-center gap-0.5 min-w-[44px] shrink-0"
          >
            <div
              className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition-colors shadow ${
                filter !== 'none' ? 'bg-white text-black' : 'bg-black/45 text-white hover:bg-black/65'
              }`}
            >
              <Wand2 className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-semibold text-white drop-shadow">Filters</span>
          </button>
        </div>

        {/* Next Button (Cleanly above bottom controls, zero overlap) */}
        {hasClip && (
          <div className="absolute right-4 bottom-[275px] z-30">
            <button
              type="button"
              onClick={handleGoNext}
              className="px-5 py-2.5 rounded-full bg-[#FE2C55] hover:bg-[#e52349] text-white font-display font-bold text-sm shadow-xl flex items-center gap-1.5"
            >
              <span>Next</span>
              <Check className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* EXACT TIKTOK CREATE TAB OVERLAY */}
        {bottomStudioTab === 'CREATE' && (
          <div className="absolute inset-0 z-40 bg-white dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] flex flex-col overflow-hidden">
            {/* 1. TOP BAR: X close icon left, CREATE title center, Create Settings gear right */}
            <header className="px-4 h-14 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 shrink-0">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Create"
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-6 h-6" />
              </button>
              <h1 className="font-display font-extrabold text-base tracking-wider uppercase">
                CREATE
              </h1>
              <button
                type="button"
                onClick={() => setShowCreateToolModal('settings')}
                aria-label="Create settings"
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <Settings className="w-5 h-5" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-4 pt-3 pb-6 space-y-5">
              {/* 2. TOP TOOLS ROW: Photo editor, AutoCut, Captions, AI Self, Cutout, Templates, Effects */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {[
                  {
                    id: 'photo_editor',
                    label: 'Photo editor',
                    icon: ImagePlus,
                    color: 'bg-rose-500/10 text-[#FE2C55]',
                    action: () => {
                      setMode('PHOTO');
                      fileInputRef.current?.click();
                    },
                  },
                  {
                    id: 'autocut',
                    label: 'AutoCut',
                    icon: Scissors,
                    color: 'bg-cyan-500/15 text-cyan-600 dark:text-[#25F4EE]',
                    action: () => {
                      setFilter('vivid');
                      setEffect('sparkle');
                      setCapturedPhotoUrl(ASSET_IMAGES.danceCover);
                      setRecordSeconds(15);
                      setSelectedSound(sounds[0] || null);
                      setBottomStudioTab('CAMERA');
                      setStep('edit');
                    },
                  },
                  {
                    id: 'captions',
                    label: 'Captions',
                    icon: Captions,
                    color: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
                    action: () => {
                      setCaptionsEnabled(true);
                      setMode('15s');
                      setBottomStudioTab('CAMERA');
                    },
                  },
                  {
                    id: 'aiself',
                    label: 'AI Self',
                    icon: Sparkles,
                    color: 'bg-purple-500/15 text-purple-600 dark:text-purple-400',
                    action: () => setShowCreateToolModal('aiself'),
                  },
                  {
                    id: 'cutout',
                    label: 'Cutout',
                    icon: Crop,
                    color: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
                    action: () => setShowCreateToolModal('cutout'),
                  },
                  {
                    id: 'templates',
                    label: 'Templates',
                    icon: Video,
                    color: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
                    action: () => setPreviewTemplate(CREATE_TEMPLATES[0]),
                  },
                  {
                    id: 'effects',
                    label: 'Effects',
                    icon: Flame,
                    color: 'bg-pink-500/15 text-pink-600 dark:text-pink-400',
                    action: () => {
                      setBottomStudioTab('CAMERA');
                      setShowEffectsSheet(true);
                    },
                  },
                ].map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={tool.action}
                      className="flex flex-col items-center gap-1.5 py-2 px-2.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors shrink-0 min-w-[70px]"
                    >
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center ${tool.color}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-semibold text-center leading-tight whitespace-nowrap">
                        {tool.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* 3. MAIN BUTTONS: New video big button, Upload button, Drafts button, Live button */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setCreateSubPanel('menu');
                    setMode('15s');
                    setBottomStudioTab('CAMERA');
                  }}
                  className="w-full h-14 rounded-2xl bg-[#FE2C55] hover:bg-[#e52349] text-white font-display font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-[#FE2C55]/20 active:scale-[0.99] transition-transform"
                >
                  <Plus className="w-5 h-5 stroke-[2.8]" />
                  <span>New video</span>
                </button>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-12 rounded-2xl bg-[#F1F1F2] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center gap-1.5 font-display font-bold text-xs hover:bg-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <ImagePlus className="w-4 h-4 text-[#25F4EE]" />
                    <span>Upload</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowDraftsModal(true)}
                    className="h-12 rounded-2xl bg-[#F1F1F2] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center gap-1.5 font-display font-bold text-xs hover:bg-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <Folder className="w-4 h-4 text-[#161823] dark:text-white" />
                    <span>Drafts</span>
                    {draftCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#FE2C55] text-white text-[10px] font-bold tabular-nums">
                        {draftCount}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setCreateSubPanel((p) => (p === 'live' ? 'menu' : 'live'))}
                    className={`h-12 rounded-2xl border flex items-center justify-center gap-1.5 font-display font-bold text-xs transition-colors ${
                      createSubPanel === 'live'
                        ? 'bg-[#FE2C55]/15 border-[#FE2C55] text-[#FE2C55]'
                        : 'bg-[#F1F1F2] dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <Radio className="w-4 h-4 text-[#FE2C55]" />
                    <span>Live</span>
                  </button>
                </div>
              </div>

              {createSubPanel === 'live' && (
                <div className="space-y-3 bg-[#F8F8F8] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-sm flex items-center gap-1.5">
                      <Radio className="w-4 h-4 text-[#FE2C55]" />
                      <span>Start LIVE Stream</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setCreateSubPanel('menu')}
                      className="text-xs font-semibold text-zinc-500"
                    >
                      Close
                    </button>
                  </div>
                  <input
                    type="text"
                    value={liveTitle}
                    onChange={(e) => setLiveTitle(e.target.value)}
                    placeholder="Add a LIVE title..."
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onPublish({
                        id: `vid_live_${Date.now()}`,
                        creatorId: user.id,
                        creatorName: user.displayName,
                        creatorUsername: user.username,
                        creatorAvatar: user.avatar,
                        creatorFollowers: user.followerCount,
                        isFollowingCreator: false,
                        caption: liveTitle.trim() || 'LIVE on SHANDE UP!',
                        hashtags: ['LIVE', 'shandeup'],
                        soundId: 'snd_4',
                        soundTitle: `LIVE Audio - ${user.displayName}`,
                        category: 'LIVE',
                        posterUrl: user.avatar,
                        sceneTheme: 'live',
                        accentGradient: ['#14091e', '#9f1239', '#FE2C55'],
                        likes: 1,
                        isLiked: false,
                        comments: [],
                        shares: 0,
                        saves: 0,
                        isSaved: false,
                        isReposted: false,
                        isOfflineAvailable: false,
                        views: 1,
                        isLive: true,
                        liveViewers: 12,
                        isUserPost: true,
                        creatorIsVip: Boolean(user.isVip),
                        durationSec: 30,
                        createdAt: 'LIVE now',
                      });
                    }}
                    className="w-full h-10 rounded-xl bg-[#FE2C55] text-white font-display font-bold text-sm"
                  >
                    Start LIVE Video
                  </button>
                </div>
              )}

              {/* 4. TEMPLATES SECTION: Templates title left, Search icon right */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-extrabold text-base">Templates</h2>
                  <button
                    type="button"
                    onClick={() => setTemplateSearchOpen((s) => !s)}
                    aria-label="Search templates"
                    className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                </div>

                {templateSearchOpen && (
                  <div className="relative">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      autoFocus
                      value={templateQuery}
                      onChange={(e) => setTemplateQuery(e.target.value)}
                      placeholder="Search templates..."
                      className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
                    />
                    {templateQuery && (
                      <button
                        type="button"
                        onClick={() => setTemplateQuery('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}

                {/* 5. TEMPLATE TABS: For You selected, Viral Song, Trendy, AI, Monthly */}
                <div className="flex items-center gap-4 overflow-x-auto no-scrollbar border-b border-zinc-200 dark:border-zinc-800 text-xs font-bold">
                  {(['For You', 'Viral Song', 'Trendy', 'AI', 'Monthly'] as TemplateCategory[]).map(
                    (cat) => {
                      const active = templateTab === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setTemplateTab(cat)}
                          className={`pb-2.5 relative whitespace-nowrap shrink-0 transition-colors ${
                            active
                              ? 'text-[#161823] dark:text-white'
                              : 'text-[#52545E] dark:text-zinc-400'
                          }`}
                        >
                          {cat}
                          {active && (
                            <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#161823] dark:bg-white rounded-full" />
                          )}
                        </button>
                      );
                    }
                  )}
                </div>

                {/* 6 & 7. 2-COLUMN TEMPLATE GRID */}
                <div className="grid grid-cols-2 gap-3">
                  {CREATE_TEMPLATES.filter((tpl) => {
                    const q = templateQuery.trim().toLowerCase();
                    if (q) return tpl.title.toLowerCase().includes(q);
                    return templateTab === 'For You' ? true : tpl.category === templateTab;
                  }).map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setPreviewTemplate(tpl)}
                      className="rounded-2xl overflow-hidden bg-[#F8F8F8] dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-left group"
                    >
                      <div className="relative aspect-[3/4] overflow-hidden bg-zinc-900">
                        <img
                          src={tpl.coverUrl}
                          alt={tpl.title}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                            tpl.filterPreset === 'noir' ? 'grayscale' : ''
                          }`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                        <span className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white">
                          <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
                        </span>
                      </div>
                      <div className="p-2.5 space-y-0.5">
                        <p className="font-display font-extrabold text-xs tracking-wide truncate">
                          {tpl.title}
                        </p>
                        <p className="text-[11px] text-[#52545E] dark:text-zinc-400 truncate">
                          {tpl.statsLabel}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 8. TEMPLATE PREVIEW MODAL */}
            {previewTemplate && (
              <div
                className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
                onClick={() => setPreviewTemplate(null)}
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-sm bg-[#14141B] text-white rounded-3xl overflow-hidden border border-white/15 shadow-2xl"
                >
                  <div className="relative aspect-[9/14] bg-black">
                    <img
                      src={previewTemplate.coverUrl}
                      alt={previewTemplate.title}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${
                        previewTemplate.filterPreset === 'noir' ? 'grayscale' : ''
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/40" />
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(null)}
                      className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 flex items-center justify-center"
                    >
                      <X className="w-5 h-5" />
                    </button>
                    <div className="absolute bottom-4 inset-x-4 space-y-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold">
                        {previewTemplate.category}
                      </span>
                      <h3 className="font-display font-extrabold text-xl">{previewTemplate.title}</h3>
                      <p className="text-xs text-white/75">{previewTemplate.statsLabel}</p>
                    </div>
                  </div>
                  <div className="p-4">
                    <button
                      type="button"
                      onClick={() => {
                        const matchedSound =
                          sounds.find((s) => s.id === previewTemplate.soundId) || sounds[0] || null;
                        setFilter(previewTemplate.filterPreset);
                        setEffect(previewTemplate.effectPreset);
                        setSelectedSound(matchedSound);
                        setCapturedPhotoUrl(previewTemplate.coverUrl);
                        setOverlayText(previewTemplate.title);
                        setRecordSeconds(15);
                        setPreviewTemplate(null);
                        setBottomStudioTab('CAMERA');
                        setStep('edit');
                      }}
                      className="w-full h-11 rounded-xl bg-[#FE2C55] hover:bg-[#e52349] text-white font-display font-bold text-sm"
                    >
                      Use template
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 10. SAVED DRAFTS MODAL */}
            {showDraftsModal && (
              <div
                className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center"
                onClick={() => setShowDraftsModal(false)}
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md bg-white dark:bg-[#14141B] text-[#161823] dark:text-[#F5F5F7] rounded-t-3xl sm:rounded-2xl p-5 space-y-4 max-h-[80vh] flex flex-col"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
                    <h2 className="font-display font-bold text-base">
                      Drafts ({drafts.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setShowDraftsModal(false)}
                      className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-2.5">
                    {drafts.length === 0 ? (
                      <div className="py-12 text-center space-y-2">
                        <Folder className="w-10 h-10 text-zinc-400 mx-auto" />
                        <p className="text-sm font-semibold">No saved drafts yet</p>
                        <p className="text-xs text-zinc-500">
                          Tap Drafts on the Post page to save a video permanently here.
                        </p>
                      </div>
                    ) : (
                      drafts.map((dr) => (
                        <div
                          key={dr.id}
                          className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setCaption(dr.caption);
                              setHashtagsInput(dr.hashtags || '#shandeup');
                              if (dr.location) setLocationInput(dr.location);
                              if (dr.scheduledAt) {
                                setScheduleEnabled(true);
                                setScheduledAt(dr.scheduledAt);
                              }
                              setVisibility(dr.visibility || 'everyone');
                              if (dr.filter) setFilter(dr.filter);
                              if (dr.effect) setEffect(dr.effect);
                              if (dr.beauty !== undefined) setBeauty(dr.beauty);
                              if (dr.beautify) setBeautify(dr.beautify);
                              if (dr.overlayText) setOverlayText(dr.overlayText);
                              if (dr.stickers) setStickers(dr.stickers);
                              if (dr.posterUrl) setCapturedPhotoUrl(dr.posterUrl);
                              setShowDraftsModal(false);
                              setBottomStudioTab('CAMERA');
                              setStep('post');
                            }}
                            className="flex items-center gap-3 min-w-0 flex-1 text-left"
                          >
                            <img
                              src={dr.posterUrl || ASSET_IMAGES.danceCover}
                              alt={dr.caption}
                              referrerPolicy="no-referrer"
                              className="w-12 h-16 rounded-lg object-cover shrink-0 bg-zinc-800"
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-bold truncate">{dr.caption}</p>
                              <p className="text-[11px] text-zinc-500 truncate">
                                {dr.hashtags} · {dr.createdAt}
                              </p>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const next = drafts.filter((x) => x.id !== dr.id);
                              setDrafts(next);
                              try {
                                localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(next));
                              } catch {
                                // ignore
                              }
                            }}
                            aria-label="Delete draft"
                            className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-[#FE2C55]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* AI Self / Cutout / Create Settings Modals */}
            {showCreateToolModal !== 'none' && (
              <div
                className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center"
                onClick={() => setShowCreateToolModal('none')}
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md bg-white dark:bg-[#14141B] text-[#161823] dark:text-[#F5F5F7] rounded-t-3xl sm:rounded-2xl p-5 space-y-4"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
                    <h2 className="font-display font-bold text-base">
                      {showCreateToolModal === 'aiself'
                        ? 'AI Self Styles'
                        : showCreateToolModal === 'cutout'
                        ? 'Cutout Framing'
                        : 'Create Settings'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setShowCreateToolModal('none')}
                      className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {showCreateToolModal === 'aiself' && (
                    <div className="grid grid-cols-2 gap-2.5">
                      {[
                        { label: 'Neon Portrait', f: 'cyber' as VideoFilterId, ef: 'neon' as VideoEffectId },
                        { label: 'B&W Editorial', f: 'noir' as VideoFilterId, ef: 'none' as VideoEffectId },
                        { label: 'Warm Glow', f: 'warm' as VideoFilterId, ef: 'sparkle' as VideoEffectId },
                        { label: 'Retro VHS', f: 'vintage' as VideoFilterId, ef: 'vhs' as VideoEffectId },
                      ].map((style) => (
                        <button
                          key={style.label}
                          type="button"
                          onClick={() => {
                            setFilter(style.f);
                            setEffect(style.ef);
                            setBeauty(true);
                            setShowCreateToolModal('none');
                            setBottomStudioTab('CAMERA');
                          }}
                          className="p-3 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold hover:border-[#FE2C55]"
                        >
                          {style.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {showCreateToolModal === 'cutout' && (
                    <div className="grid grid-cols-2 gap-2.5">
                      {[
                        { id: 'none' as const, label: 'Full Screen', r: 'full' as CameraRatio, ef: 'none' as VideoEffectId },
                        { id: 'square' as const, label: '1:1 Square Cutout', r: '1:1' as CameraRatio, ef: 'none' as VideoEffectId },
                        { id: 'circle' as const, label: '3:4 Portrait Cutout', r: '3:4' as CameraRatio, ef: 'none' as VideoEffectId },
                        { id: 'split' as const, label: 'Split Mirror Cutout', r: 'full' as CameraRatio, ef: 'mirror' as VideoEffectId },
                      ].map((cut) => (
                        <button
                          key={cut.id}
                          type="button"
                          onClick={() => {
                            setCutoutShape(cut.id);
                            setRatio(cut.r);
                            setEffect(cut.ef);
                            setShowCreateToolModal('none');
                            setBottomStudioTab('CAMERA');
                          }}
                          className={`p-3 rounded-xl border text-xs font-bold ${
                            cutoutShape === cut.id
                              ? 'border-[#FE2C55] bg-[#FE2C55]/10 text-[#FE2C55]'
                              : 'bg-[#F8F8F8] dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
                          }`}
                        >
                          {cut.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {showCreateToolModal === 'settings' && (
                    <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {[
                        {
                          label: 'Auto Captions',
                          desc: 'Show captions automatically on recordings',
                          val: captionsEnabled,
                          toggle: () => setCaptionsEnabled((v) => !v),
                        },
                        {
                          label: 'Auto-save Drafts',
                          desc: 'Keep unfinished edits in Drafts folder',
                          val: autoSaveDrafts,
                          toggle: () => setAutoSaveDrafts((v) => !v),
                        },
                        {
                          label: 'Upload in HD',
                          desc: 'Preserve crisp 1080p video quality',
                          val: hdUpload,
                          toggle: () => setHdUpload((v) => !v),
                        },
                      ].map((row) => (
                        <div key={row.label} className="flex items-center justify-between py-3">
                          <div>
                            <p className="text-sm font-medium">{row.label}</p>
                            <p className="text-[11px] text-zinc-500">{row.desc}</p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={row.val}
                            onClick={row.toggle}
                            className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                              row.val ? 'bg-[#FE2C55]' : 'bg-zinc-300 dark:bg-zinc-700'
                            }`}
                          >
                            <span
                              className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                                row.val ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* BOTTOM OVERLAY: 10m | 60s | 15s | PHOTO | TEXT, Swipeable Effects, Big White Shutter, View all effects */}
        <div className="absolute bottom-2 inset-x-0 z-30 flex flex-col items-center gap-1.5 px-2 bg-gradient-to-t from-black/80 via-black/30 to-transparent pt-4 pb-1">
          {/* Mode Bar: 10m | 60s | 15s | PHOTO | TEXT - zote zionekane kamili bila kukatika */}
          <div className="w-full max-w-sm mx-auto flex items-center justify-between gap-1 px-2 py-1 text-[11px] sm:text-xs font-bold">
            {(['10m', '60s', '15s', 'PHOTO', 'TEXT'] as CameraMode[]).map((m) => {
              const selected = mode === m;
              const locked10m = m === '10m' && !user.isVip;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    if (locked10m) {
                      onOpenVip?.();
                      return;
                    }
                    setBottomStudioTab('CAMERA');
                    setMode(m);
                    setCapturedPhotoUrl(null);
                  }}
                  className={`px-2.5 sm:px-3 py-1 rounded-full transition-all whitespace-nowrap shrink-0 tracking-wide inline-flex items-center justify-center gap-0.5 ${
                    selected
                      ? 'bg-black text-white font-extrabold border border-white/40 shadow-lg'
                      : 'text-white/85 hover:text-white font-semibold'
                  }`}
                >
                  <span>{m}</span>
                  {locked10m && <Lock className="w-2.5 h-2.5 text-amber-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Swipeable 15 Circular Face Filters Carousel (duara za uso zinatembea, ukisogeza kidole filter inabadilika mara moja) */}
          {(() => {
            const swipeEffects: Array<{
              key: string;
              label: string;
              emoji: string;
              img: string;
              filterId: VideoFilterId;
              effectId: VideoEffectId;
              soundId: string;
              fallbackTitle: string;
              isUploadPhoto?: boolean;
            }> = [
              {
                key: 'mdomo_tabasamu',
                label: 'Mdomo tabasamu',
                emoji: '😁',
                img: 'https://randomuser.me/api/portraits/women/44.jpg',
                filterId: 'sunny',
                effectId: 'laughing_lips',
                soundId: 'snd_golden_rooftop',
                fallbackTitle: 'Golden Rooftop Groove',
              },
              {
                key: 'uso_blue',
                label: 'Uso blue',
                emoji: '💙',
                img: 'https://randomuser.me/api/portraits/women/65.jpg',
                filterId: 'blue',
                effectId: 'neon',
                soundId: 'snd_zaluvia',
                fallbackTitle: 'Zaluvia',
              },
              {
                key: 'moyo_nyota',
                label: 'Moyo nyota',
                emoji: '💖',
                img: 'https://randomuser.me/api/portraits/women/68.jpg',
                filterId: 'glow',
                effectId: 'face_hearts',
                soundId: 'snd_penzi',
                fallbackTitle: 'Penzi',
              },
              {
                key: 'rose',
                label: 'Rose',
                emoji: '🌹',
                img: 'https://randomuser.me/api/portraits/women/33.jpg',
                filterId: 'pink',
                effectId: 'flowers',
                soundId: 'snd_forever_young',
                fallbackTitle: 'Forever Young',
              },
              {
                key: 'gari_game',
                label: 'Gari game',
                emoji: '🏎️',
                img: 'https://randomuser.me/api/portraits/men/45.jpg',
                filterId: 'vivid',
                effectId: 'game_car',
                soundId: 'snd_aminu',
                fallbackTitle: 'Aminu dantori',
              },
              {
                key: 'bw',
                label: 'Black & White',
                emoji: '🎞️',
                img: 'https://randomuser.me/api/portraits/women/22.jpg',
                filterId: 'black_white',
                effectId: 'none',
                soundId: 'snd_4',
                fallbackTitle: 'My Own Story',
              },
              {
                key: 'lonely_tree',
                label: 'Photo Lonely Tree',
                emoji: '🌳',
                img: 'https://randomuser.me/api/portraits/men/32.jpg',
                filterId: 'green',
                effectId: 'mti',
                soundId: 'snd_1',
                fallbackTitle: 'Modern Art Gallery',
              },
              {
                key: 'upload_photo',
                label: 'Upload a photo',
                emoji: '🖼️',
                img: 'https://randomuser.me/api/portraits/women/17.jpg',
                filterId: 'natural',
                effectId: 'greenscreen_city',
                soundId: 'snd_2',
                fallbackTitle: 'Life Used',
                isUploadPhoto: true,
              },
              {
                key: 'uso_paka',
                label: 'Uso wa paka',
                emoji: '🐱',
                img: 'https://randomuser.me/api/portraits/women/43.jpg',
                filterId: 'sweet',
                effectId: 'animal_cat',
                soundId: 'snd_6',
                fallbackTitle: 'Dont Give up',
              },
              {
                key: 'miwani',
                label: 'Miwani',
                emoji: '🕶️',
                img: 'https://randomuser.me/api/portraits/men/64.jpg',
                filterId: 'cinema',
                effectId: 'face_sunglasses',
                soundId: 'snd_aminu',
                fallbackTitle: 'Aminu dantori',
              },
              {
                key: 'kofia',
                label: 'Kofia',
                emoji: '🧢',
                img: 'https://randomuser.me/api/portraits/men/29.jpg',
                filterId: 'natural',
                effectId: 'hat',
                soundId: 'snd_3',
                fallbackTitle: 'mchumba',
              },
              {
                key: 'maua',
                label: 'Maua',
                emoji: '🌺',
                img: 'https://randomuser.me/api/portraits/women/76.jpg',
                filterId: 'sweet',
                effectId: 'flowers',
                soundId: 'snd_5',
                fallbackTitle: 'Zavyre',
              },
              {
                key: 'kawaida',
                label: 'Uso wa kawaida',
                emoji: '🙂',
                img: 'https://randomuser.me/api/portraits/women/65.jpg',
                filterId: 'natural',
                effectId: 'none',
                soundId: 'snd_golden_rooftop',
                fallbackTitle: 'Golden Rooftop Groove',
              },
              {
                key: 'uso_pink',
                label: 'Uso wa pink',
                emoji: '🌷',
                img: 'https://randomuser.me/api/portraits/women/55.jpg',
                filterId: 'pink',
                effectId: 'blur_bg',
                soundId: 'snd_penzi',
                fallbackTitle: 'Penzi',
              },
              {
                key: 'uso_mbwa',
                label: 'Uso wa mbwa',
                emoji: '🐶',
                img: 'https://randomuser.me/api/portraits/men/36.jpg',
                filterId: 'warm',
                effectId: 'animal_dog',
                soundId: 'snd_4',
                fallbackTitle: 'My Own Story',
              },
            ];

            const applyEffectItem = (item: (typeof swipeEffects)[number], playAudio = true) => {
              if (activeCircleKey === item.key) return;
              setActiveCircleKey(item.key);
              setActiveCustomEffect(null);
              setActiveEffectUid(null);
              setFilter(item.filterId);
              setEffect(item.effectId);
              if (item.key === 'kawaida') setBeauty(true);
              if (playAudio) {
                syncSoundForEffect(item.soundId, item.fallbackTitle);
              }
            };

            const selectIndexAndCenter = (idx: number, isExplicitTap = false) => {
              const clamped = Math.max(0, Math.min(swipeEffects.length - 1, idx));
              const item = swipeEffects[clamped];
              applyEffectItem(item, true);
              const container = effectsCarouselRef.current;
              const child = container?.children[clamped] as HTMLElement | undefined;
              child?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
              if (isExplicitTap && item.isUploadPhoto) {
                fileInputRef.current?.click();
              }
            };

            return (
              <div
                ref={effectsCarouselRef}
                onScroll={(e) => {
                  const container = e.currentTarget;
                  const center = container.scrollLeft + container.clientWidth / 2;
                  let bestIdx = 0;
                  let bestDist = Infinity;
                  Array.from(container.children).forEach((el, idx) => {
                    const htmlEl = el as HTMLElement;
                    const elCenter = htmlEl.offsetLeft + htmlEl.offsetWidth / 2;
                    const d = Math.abs(elCenter - center);
                    if (d < bestDist) {
                      bestDist = d;
                      bestIdx = idx;
                    }
                  });
                  const item = swipeEffects[bestIdx];
                  if (item) applyEffectItem(item, true);
                }}
                onWheel={(e) => {
                  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                    e.currentTarget.scrollLeft += e.deltaY;
                  }
                }}
                onTouchStart={(e) => {
                  swipeTouchStartXRef.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  if (swipeTouchStartXRef.current === null) return;
                  const endX = e.changedTouches[0]?.clientX ?? swipeTouchStartXRef.current;
                  const diff = swipeTouchStartXRef.current - endX;
                  swipeTouchStartXRef.current = null;
                  if (Math.abs(diff) > 28) {
                    const curIdx = Math.max(
                      0,
                      swipeEffects.findIndex((x) => x.key === activeCircleKey)
                    );
                    selectIndexAndCenter(diff > 0 ? curIdx + 1 : curIdx - 1, false);
                  }
                }}
                className="w-full max-w-md flex items-end gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory px-[18%] py-2"
              >
                {swipeEffects.map((item, idx) => {
                  const active = (activeCircleKey || 'mdomo_tabasamu') === item.key;
                  const thumbCss = computeCombinedVideoFilterCss(item.filterId, false);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => selectIndexAndCenter(idx, true)}
                      className="flex flex-col items-center gap-1 shrink-0 snap-center transition-transform"
                    >
                      <div
                        className={`rounded-full overflow-hidden transition-all duration-200 bg-zinc-900 flex items-center justify-center relative ${
                          active
                            ? 'w-16 h-16 border-[3px] border-white ring-2 ring-[#FE2C55] shadow-2xl scale-105'
                            : 'w-12 h-12 border-2 border-white/65 opacity-85 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={item.img}
                          alt={item.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                          style={{ filter: thumbCss !== 'none' ? thumbCss : undefined }}
                        />
                        <span className="absolute bottom-0.5 right-0.5 text-xs drop-shadow">
                          {item.emoji}
                        </span>
                      </div>
                      <span
                        className={`whitespace-nowrap transition-colors ${
                          active
                            ? 'text-[11px] font-extrabold text-white drop-shadow'
                            : 'text-[10px] font-medium text-white/75'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })()}

          {/* Action Row: Effects kushoto, kitufe kikubwa cheupe katikati, Upload kulia */}
          <div className="w-full max-w-sm flex items-center justify-between px-6 pt-1">
            {/* Left Effects Button */}
            <button
              type="button"
              onClick={() => setShowEffectsSheet(true)}
              className="flex flex-col items-center gap-1 w-14"
            >
              <div className="w-11 h-11 rounded-2xl overflow-hidden border-2 border-white/80 bg-zinc-900/90 flex items-center justify-center hover:bg-zinc-800 transition-colors shadow-lg">
                <Sparkles className="w-5 h-5 text-[#25F4EE]" />
              </div>
              <span className="text-[11px] font-bold text-white drop-shadow">Effects</span>
            </button>

            {/* Center Big White Shutter Button */}
            <button
              type="button"
              onClick={handleShutterPress}
              aria-label={isRecording ? 'Stop recording' : mode === 'PHOTO' ? 'Capture Photo' : 'Record'}
              className="w-20 h-20 rounded-full border-[5px] border-white/85 bg-transparent flex items-center justify-center active:scale-95 transition-transform shrink-0 shadow-2xl"
            >
              {isRecording ? (
                <div className="w-8 h-8 rounded-md bg-[#FE2C55] flex items-center justify-center">
                  <Square className="w-4 h-4 fill-white text-white" />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-full bg-white hover:bg-zinc-100 shadow-xl ring-2 ring-white/50 active:scale-90 transition-transform" />
              )}
            </button>

            {/* Right Upload Gallery */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center gap-1 w-14"
            >
              <div className="w-11 h-11 rounded-2xl bg-zinc-900/90 border-2 border-white/80 flex items-center justify-center hover:bg-zinc-800 transition-colors shadow-lg">
                <ImagePlus className="w-5 h-5 text-white" />
              </div>
              <span className="text-[11px] font-bold text-white drop-shadow">Upload</span>
            </button>
          </div>

          {/* Chini Kabisa: View all effects + Tengeneza Effect Yako */}
          <div className="w-full flex items-center justify-center gap-2 pt-1 pb-1 px-2">
            <button
              type="button"
              onClick={() => setShowEffectsSheet(true)}
              className="px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-xs font-bold text-white hover:text-[#25F4EE] hover:bg-black/80 flex items-center gap-1.5 shadow-md transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#25F4EE]" />
              <span>View all effects</span>
            </button>
            <button
              type="button"
              onClick={() => setShowEffectHouseModal(true)}
              className="px-3.5 py-1.5 rounded-full bg-[#FE2C55]/90 hover:bg-[#FE2C55] border border-white/25 text-xs font-bold text-white flex items-center gap-1.5 shadow-md transition-all"
            >
              <Wand2 className="w-3.5 h-3.5 text-white" />
              <span>Tengeneza Effect Yako</span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="video/*,image/*"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>
      </div>

      {/* Quick Stickers & Effects & Modals */}
      {renderSharedModals()}
    </div>
  );
};
