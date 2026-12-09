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
  Flame,
  Folder,
  Globe,
  Grid3X3,
  ImagePlus,
  Lock,
  MapPin,
  Maximize2,
  Mic,
  MicOff,
  Music2,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Save,
  Scissors,
  Search,
  Settings,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Square,
  Star,
  Trash2,
  Type,
  Users,
  Video,
  Wand2,
  X,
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
  QUICK_CAMERA_FILTERS,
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

interface CarouselEffectItem {
  key: string;
  effectId: VideoEffectId;
  filterPreset: VideoFilterId;
  label: string;
  emoji: string;
  faceImg: string;
  soundTitle: string | null;
  bpm: number;
  baseFreq: number;
  softSkin?: number;
  isSearch?: boolean;
}

const CAROUSEL_EFFECTS: CarouselEffectItem[] = [
  {
    key: 'no_effect',
    effectId: 'none',
    filterPreset: 'natural',
    label: 'No Effect',
    emoji: '✨',
    faceImg: 'https://randomuser.me/api/portraits/women/65.jpg',
    soundTitle: null,
    bpm: 120,
    baseFreq: 220,
  },
  {
    key: 'beauty_godly',
    effectId: 'beauty_girl',
    filterPreset: 'none',
    label: 'Beauty',
    emoji: '✨',
    faceImg: 'https://randomuser.me/api/portraits/women/44.jpg',
    soundTitle: 'Godly',
    bpm: 112,
    baseFreq: 247,
    softSkin: 88,
  },
  {
    key: 'moto_bike',
    effectId: 'moto_bike',
    filterPreset: 'none',
    label: 'Moto Bike Game',
    emoji: '🏍️',
    faceImg: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=150&auto=format&fit=crop&q=80',
    soundTitle: 'DJ_KG_MIX',
    bpm: 136,
    baseFreq: 260,
  },
  {
    key: 'girl_walking',
    effectId: 'girl_dress',
    filterPreset: 'none',
    label: 'Girl Walking',
    emoji: '💖',
    faceImg: 'https://randomuser.me/api/portraits/women/33.jpg',
    soundTitle: "God's Plan",
    bpm: 134,
    baseFreq: 262,
  },
  {
    key: 'zego_milly',
    effectId: 'quote_text',
    filterPreset: 'none',
    label: 'ZEGO MILLY',
    emoji: '💬',
    faceImg: 'https://randomuser.me/api/portraits/women/22.jpg',
    soundTitle: 'ZEGO MILLY',
    bpm: 140,
    baseFreq: 247,
  },
  {
    key: 'grey_face',
    effectId: 'grey_face',
    filterPreset: 'none',
    label: 'Grey Face',
    emoji: '🌫️',
    faceImg: 'https://randomuser.me/api/portraits/women/17.jpg',
    soundTitle: 'Bless Alone',
    bpm: 120,
    baseFreq: 233,
    softSkin: 80,
  },
  {
    key: 'j_killer',
    effectId: 'j_killer',
    filterPreset: 'none',
    label: 'J killer',
    emoji: '🎭',
    faceImg: 'https://randomuser.me/api/portraits/men/36.jpg',
    soundTitle: 'J killer',
    bpm: 146,
    baseFreq: 175,
  },
  {
    key: 'black_white',
    effectId: 'bw_man',
    filterPreset: 'none',
    label: 'Black & White',
    emoji: '🖤',
    faceImg: 'https://randomuser.me/api/portraits/men/32.jpg',
    soundTitle: 'Highlights',
    bpm: 128,
    baseFreq: 196,
  },
  {
    key: 'sketch',
    effectId: 'smax_sketch',
    filterPreset: 'none',
    label: 'Sketch',
    emoji: '✏️',
    faceImg: 'https://randomuser.me/api/portraits/men/45.jpg',
    soundTitle: null,
    bpm: 118,
    baseFreq: 185,
  },
  {
    key: 'blue_tint',
    effectId: 'blue_tint',
    filterPreset: 'none',
    label: 'Blue Tint',
    emoji: '💙',
    faceImg: 'https://randomuser.me/api/portraits/women/29.jpg',
    soundTitle: null,
    bpm: 120,
    baseFreq: 240,
  },
  {
    key: 'christmas',
    effectId: 'christmas',
    filterPreset: 'none',
    label: 'Christmas',
    emoji: '🎄',
    faceImg: 'https://randomuser.me/api/portraits/women/55.jpg',
    soundTitle: null,
    bpm: 124,
    baseFreq: 277,
  },
  {
    key: 'cartoon_face',
    effectId: 'cartoon_face',
    filterPreset: 'none',
    label: 'Cartoon Face',
    emoji: '🎨',
    faceImg: 'https://randomuser.me/api/portraits/men/64.jpg',
    soundTitle: null,
    bpm: 130,
    baseFreq: 294,
  },
];

const CAROUSEL_ITEM_STEP = 72;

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
  const [step, setStep] = useState<'camera' | 'gallery' | 'edit' | 'post'>('camera');
  const [selectedGalleryIdx, setSelectedGalleryIdx] = useState<number>(0);

  // Camera & Recording refs
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const virtualCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const effectsCarouselRef = useRef<HTMLDivElement | null>(null);
  const activeCarouselIdxRef = useRef<number>(0);
  const carouselRafRef = useRef<number | null>(null);
  const pointerDragRef = useRef<{ active: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraWarmup, setCameraWarmup] = useState(true);
  const [faceDetected, setFaceDetected] = useState(false);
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
  const [showGrid, setShowGrid] = useState(false);
  const [micMuted, setMicMuted] = useState(true); // Mic with red OFF by default matching screenshot
  const [expandedTools, setExpandedTools] = useState(false);
  const [showBeautySlider, setShowBeautySlider] = useState(false);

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
  const [filterStrength, setFilterStrength] = useState<number>(100);
  const [effect, setEffect] = useState<VideoEffectId>('none');
  const [activeCarouselIdx, setActiveCarouselIdx] = useState<number>(0);
  const [activeCustomEffect, setActiveCustomEffect] = useState<CustomEffectOverlay | null>(null);
  const [customEffects, setCustomEffects] = useState<CustomEffectOverlay[]>(() => loadSavedCustomEffects());
  const [showEffectHouseModal, setShowEffectHouseModal] = useState(false);
  const effectsGridRef = useRef<HTMLDivElement | null>(null);
  const artistTrackCacheRef = useRef<Record<string, SoundTrack>>({});
  const [mwanga, setMwanga] = useState<number>(1);
  const [activeCircleKey, setActiveCircleKey] = useState<string | null>('no_effect');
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
  const [showPostPreviewModal, setShowPostPreviewModal] = useState(false);
  const [showEditCoverModal, setShowEditCoverModal] = useState(false);
  const [showPostMoreOptions, setShowPostMoreOptions] = useState(false);
  const [showVisibilityPicker, setShowVisibilityPicker] = useState(false);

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
  const [selectedSound, setSelectedSound] = useState<SoundTrack | null>(initialSound || null);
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

  // 1-second black startup screen when camera opens, then reveal camera preview
  useEffect(() => {
    setCameraWarmup(true);
    const id = window.setTimeout(() => setCameraWarmup(false), 950);
    return () => window.clearTimeout(id);
  }, []);

  // Detect face in hardware camera stream if FaceDetector is supported
  useEffect(() => {
    if (!cameraReady || step !== 'camera') {
      setFaceDetected(false);
      return;
    }
    const WinFaceDetector = (window as unknown as {
      FaceDetector?: new () => { detect: (el: HTMLVideoElement) => Promise<unknown[]> };
    }).FaceDetector;
    if (!WinFaceDetector) {
      setFaceDetected(false);
      return;
    }
    let active = true;
    const detector = new WinFaceDetector();
    const interval = window.setInterval(async () => {
      if (!active || !videoPreviewRef.current || videoPreviewRef.current.readyState < 2) return;
      try {
        const faces = await detector.detect(videoPreviewRef.current);
        if (active) setFaceDetected(Array.isArray(faces) && faces.length > 0);
      } catch {
        if (active) setFaceDetected(false);
      }
    }, 900);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [cameraReady, step]);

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

  // Center carousel on Normal (index 1) when camera view mounts
  useEffect(() => {
    if (step === 'camera' && effectsCarouselRef.current) {
      effectsCarouselRef.current.scrollLeft = activeCarouselIdxRef.current * CAROUSEL_ITEM_STEP;
    }
  }, [step]);

  const ongezaMwanga = () => {
    setMwanga((m) => {
      const next = m >= 2 ? 1 : Number((m + 0.3).toFixed(1));
      setDraftSavedToast(`💡 Mwanga umeongezwa (${Math.round(next * 100)}%)! Sura inaonekana vizuri!`);
      setTimeout(() => setDraftSavedToast(null), 2000);
      return next;
    });
  };

  const toggleFlashLight = () => {
    setFlashOn((prev) => {
      const next = !prev;
      const track = streamRef.current?.getVideoTracks()?.[0];
      if (track && typeof track.applyConstraints === 'function') {
        track
          .applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] })
          .catch(() => {});
      }
      return next;
    });
  };

  const applyCarouselEffect = (item: CarouselEffectItem) => {
    soundEngine.unlock();
    // Apply THAT filter/effect ONLY (do not mix previous effects)
    setEffect(item.effectId);
    setFilter(item.filterPreset);
    setFilterStrength(100);
    setActiveCustomEffect(null);
    setActiveEffectUid(null);
    setActiveCircleKey(item.key);
    if (item.softSkin !== undefined) {
      setBeauty(true);
      setBeautify((prev) => ({ ...prev, smoothSkin: item.softSkin! }));
    } else if (item.key !== 'no_effect') {
      setBeauty(false);
    }

    if (item.soundTitle) {
      const cleanName = item.soundTitle.replace(/\.\.\.$/, '').toLowerCase();
      const matched =
        sounds.find(
          (s) =>
            s.title.toLowerCase().includes(cleanName) ||
            s.artist.toLowerCase().includes(cleanName)
        ) || null;

      const songSlug = item.soundTitle.replace(/[^a-z0-9]/gi, '').toLowerCase();
      const trackToPlay: SoundTrack = {
        id: `ef_snd_${item.key}_${songSlug}`,
        title: item.soundTitle,
        artist: matched?.artist || 'Original Effect Sound',
        durationSec: matched?.durationSec || 30,
        bpm: matched?.bpm || item.bpm,
        baseFreq: matched?.baseFreq || item.baseFreq,
        accentColor: '#25F4EE',
        coverUrl: item.faceImg,
        category: 'trending',
        usageCount: matched?.usageCount || 15000,
      };
      setSelectedSound(trackToPlay);
      setCameraSoundMuted(false);
      // Play built-in singing melody instantaneously so fast swipes never lag or overlap
      soundEngine.playTrack(
        trackToPlay.id,
        trackToPlay.bpm,
        trackToPlay.baseFreq,
        undefined,
        {
          volume: soundVolume / 100,
          startOffsetSec: soundTrimStartSec,
          effect: voiceEffectsEnabled ? soundEffect : 'none',
        }
      );
    } else {
      // No Effect stops music immediately and resets pill to "Add sound"
      setSelectedSound(null);
      soundEngine.stop();
    }
  };

  const handleCarouselScroll = () => {
    const el = effectsCarouselRef.current;
    if (!el) return;
    soundEngine.unlock();
    const rawIdx = Math.round(el.scrollLeft / CAROUSEL_ITEM_STEP);
    const clamped = Math.max(0, Math.min(CAROUSEL_EFFECTS.length - 1, rawIdx));
    if (clamped !== activeCarouselIdxRef.current) {
      activeCarouselIdxRef.current = clamped;
      setActiveCarouselIdx(clamped);
      applyCarouselEffect(CAROUSEL_EFFECTS[clamped]);
    }
  };

  const scrollCarouselToIndex = (idx: number, smooth = true) => {
    const clamped = Math.max(0, Math.min(CAROUSEL_EFFECTS.length - 1, idx));
    activeCarouselIdxRef.current = clamped;
    setActiveCarouselIdx(clamped);
    applyCarouselEffect(CAROUSEL_EFFECTS[clamped]);
    if (effectsCarouselRef.current) {
      effectsCarouselRef.current.scrollTo({
        left: clamped * CAROUSEL_ITEM_STEP,
        behavior: smooth ? 'smooth' : 'auto',
      });
    }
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
      setRecordedBlob(null);
      setRecordedPreviewUrl(null);
      setRecordSeconds(8);
      setStep('edit');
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
      filterStrength,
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
    beauty ? beautify : undefined,
    filterStrength,
    effect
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

  // -------------------- STEP 2: GALLERY (TikTok Gallery Grid) --------------------
  if (step === 'gallery') {
    const galleryItems = [
      { id: 'g1', duration: '00:44', url: ASSET_IMAGES.danceCover },
      { id: 'g2', duration: '00:32', url: ASSET_IMAGES.stemCover },
      { id: 'g3', duration: '05:08', url: ASSET_IMAGES.travelCover },
      { id: 'g4', duration: '03:28', url: ASSET_IMAGES.zaraAvatar },
      { id: 'g5', duration: '00:12', url: ASSET_IMAGES.massAvatar },
      { id: 'g6', duration: '02:20', url: ASSET_IMAGES.leoAvatar },
      { id: 'g7', duration: '00:57', url: ASSET_IMAGES.danceCover },
      { id: 'g8', duration: '00:38', url: ASSET_IMAGES.stemCover },
      { id: 'g9', duration: '01:08', url: ASSET_IMAGES.travelCover },
    ];
    return (
      <div className="fixed inset-0 z-50 bg-[#14141B] text-white flex flex-col">
        <header className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <button
            type="button"
            onClick={() => setStep('camera')}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-1.5 cursor-pointer">
            <span className="font-display font-bold text-sm">Recents</span>
            <ChevronDown className="w-4 h-4 text-white/70" />
          </div>
          <button
            type="button"
            onClick={() => {
              setRecordedPreviewUrl(galleryItems[selectedGalleryIdx].url);
              setStep('edit');
            }}
            className="flex items-center gap-1 text-xs font-bold text-[#FE2C55]"
          >
            <Check className="w-4 h-4" />
            <span>Select</span>
          </button>
        </header>

        <div className="flex items-center gap-6 px-4 py-2 border-b border-white/10 text-xs font-bold">
          {['All', 'Videos', 'Photos'].map((tb, idx) => (
            <button
              key={tb}
              type="button"
              className={`pb-1 relative ${idx === 0 ? 'text-white' : 'text-white/50'}`}
            >
              {tb}
              {idx === 0 && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#FE2C55] rounded-full" />}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-1 grid grid-cols-3 gap-1">
          {galleryItems.map((item, idx) => {
            const isSelected = selectedGalleryIdx === idx;
            return (
              <div
                key={item.id}
                onClick={() => setSelectedGalleryIdx(idx)}
                className="relative aspect-[3/4] bg-zinc-900 overflow-hidden rounded-md cursor-pointer group"
              >
                <img
                  src={item.url}
                  alt={item.id}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute inset-0 bg-black/10" />
                <span className="absolute bottom-1.5 left-1.5 text-[10px] font-bold text-white drop-shadow bg-black/50 px-1 rounded">
                  {item.duration}
                </span>
                {isSelected && (
                  <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#FE2C55] text-white flex items-center justify-center text-xs font-extrabold shadow-lg">
                    1
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="p-3 bg-zinc-950 border-t border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-10 h-14 rounded-lg overflow-hidden border border-white/30 relative">
              <img
                src={galleryItems[selectedGalleryIdx].url}
                alt="Selected"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#FE2C55] text-white flex items-center justify-center text-[9px] font-extrabold">
                1
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setFilter('vivid');
                setEffect('sparkle');
                setDraftSavedToast('✨ AutoCut applied!');
                setTimeout(() => setDraftSavedToast(null), 1500);
              }}
              className="px-3 py-1.5 rounded-full bg-white/10 text-xs font-bold hover:bg-white/20"
            >
              AutoCut
            </button>
            <button
              type="button"
              onClick={() => {
                setRatio('3:4');
                setDraftSavedToast('📐 Use layout applied!');
                setTimeout(() => setDraftSavedToast(null), 1500);
              }}
              className="px-3 py-1.5 rounded-full bg-white/10 text-xs font-bold hover:bg-white/20"
            >
              Use layout
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setRecordedPreviewUrl(galleryItems[selectedGalleryIdx].url);
              setStep('edit');
            }}
            className="px-6 py-2.5 rounded-full bg-[#FE2C55] text-white font-display font-bold text-xs shadow-lg hover:bg-[#e52349]"
          >
            Next
          </button>
        </div>
      </div>
    );
  }

  // -------------------- STEP 3: FULL TIKTOK EDIT STUDIO --------------------
  if (step === 'edit') {
    const activeFilterLabel =
      QUICK_CAMERA_FILTERS.find((qf) => qf.id === filter)?.label ||
      CAMERA_FILTERS.find((cf) => cf.id === filter)?.label ||
      'Normal';

    return (
      <div className="fixed inset-0 z-50 bg-black text-white flex flex-col overflow-hidden">
        {/* Top Bar: Back arrow | Add sound pill (with X clear) | Aa & Next */}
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

          <div className="flex items-center gap-1 max-w-[235px] rounded-full bg-zinc-900/90 border border-white/20 px-3 py-1.5 shadow-lg">
            <button
              type="button"
              onClick={() => setShowSoundModal(true)}
              className="flex items-center gap-1.5 text-xs font-semibold min-w-0 truncate"
            >
              <Music2 className="w-3.5 h-3.5 text-[#25F4EE] shrink-0" />
              <span className="truncate">
                {selectedSound ? selectedSound.title : 'Add sound'}
              </span>
            </button>
            {selectedSound && (
              <button
                type="button"
                aria-label="Clear sound"
                onClick={() => {
                  setSelectedSound(null);
                  soundEngine.stop();
                }}
                className="w-4 h-4 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/30 shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setTextDraft(overlayText);
              setShowTextModal(true);
            }}
            aria-label="Add text Aa"
            className="px-2.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-display font-extrabold shrink-0"
          >
            Aa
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
                className="w-full h-full object-cover transition-[filter,transform] duration-200"
                style={{
                  filter: combinedFilterCss,
                  transform: computeEffectTransform(effect, false),
                }}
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
                className="w-full h-full object-cover transition-[filter,transform] duration-200"
                style={{
                  filter: combinedFilterCss,
                  transform: computeEffectTransform(effect, false),
                }}
              />
            )}

            {/* Filter tint + Visual Effect Overlay */}
            <EffectVisualOverlay
              filter={filter}
              filterStrength={filterStrength}
              effect={effect}
              customEffect={activeCustomEffect || undefined}
              beauty={beauty}
              beautyStrength={beautify.smoothSkin}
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

          {/* Right Vertical TikTok Edit Rail: Aa Text, Stickers, Filters, Effects, Voice, Captions, Trim */}
          <div className="absolute right-2.5 top-3 z-30 flex flex-col items-center gap-2.5 py-1">
            {[
              { id: 'text', label: 'Aa Text', icon: Type, active: Boolean(overlayText), action: () => { setTextDraft(overlayText); setShowTextModal(true); } },
              { id: 'stickers', label: 'Stickers', icon: Smile, active: stickers.length > 0, action: () => setShowStickerModal(true) },
              { id: 'filters', label: 'Filters', icon: Wand2, active: filter !== 'none' && filter !== 'natural', action: () => setShowFiltersSheet(true) },
              { id: 'effects', label: 'Effects', icon: Sparkles, active: effect !== 'none', action: () => setShowEffectsSheet(true) },
              { id: 'voice', label: 'Voice', icon: Mic, active: voiceoverRecorded || voiceEffectsEnabled, action: () => setActiveEditPanel((p) => (p === 'volume' ? 'none' : 'volume')) },
              { id: 'captions', label: 'Captions', icon: Captions, active: captionsEnabled, action: () => setCaptionsEnabled((c) => !c) },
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
          </div>
        )}

        {/* Live Scrollable Filters Row + 0-100 Strength Slider on Edit Page */}
        <div className="px-3 pt-2 pb-1.5 bg-zinc-950 border-t border-white/10 space-y-2 shrink-0">
          {filter !== 'none' && filter !== 'natural' && (
            <div className="flex items-center gap-2.5 px-2">
              <span className="text-[11px] font-bold text-[#25F4EE] whitespace-nowrap">
                {activeFilterLabel}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={filterStrength}
                onChange={(e) => setFilterStrength(Number(e.target.value))}
                aria-label="Filter strength"
                className="flex-1 h-1 accent-[#FE2C55]"
              />
              <span className="text-[11px] font-bold tabular-nums w-8 text-right text-white/80">
                {filterStrength}%
              </span>
            </div>
          )}

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {QUICK_CAMERA_FILTERS.map((qf) => {
              const selected =
                qf.id === 'none' ? filter === 'none' || filter === 'natural' : filter === qf.id;
              return (
                <button
                  key={qf.id}
                  type="button"
                  onClick={() => {
                    setFilter(qf.id);
                    setFilterStrength(100);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 transition-all border ${
                    selected
                      ? 'bg-white text-black border-white shadow'
                      : 'bg-white/10 text-white/80 border-white/10 hover:bg-white/20'
                  }`}
                >
                  {qf.label}
                </button>
              );
            })}
          </div>

          {/* Bottom Bar: AutoCut pill center + Your Story white button + Next red button */}
          <div className="flex items-center justify-between gap-2 pt-1 pb-2">
            <button
              type="button"
              onClick={() => {
                setFilter('vivid');
                setFilterStrength(100);
                setEffect('sparkle');
                setDraftSavedToast('✨ AutoCut applied!');
                setTimeout(() => setDraftSavedToast(null), 1500);
              }}
              className="px-3.5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold shrink-0"
            >
              AutoCut
            </button>

            <button
              type="button"
              onClick={handlePublish}
              disabled={posting}
              className="flex-1 h-11 rounded-full bg-white text-black font-display font-bold text-xs shadow hover:bg-zinc-100"
            >
              Your Story
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.stop();
                setStep('post');
              }}
              className="flex-1 h-11 rounded-full bg-[#FE2C55] hover:bg-[#e52349] text-white font-display font-bold text-xs shadow-lg shadow-[#FE2C55]/25"
            >
              Next
            </button>
          </div>
        </div>

        {renderSharedModals()}
      </div>
    );
  }

  // -------------------- STEP 4: POST DETAILS PAGE --------------------
  if (step === 'post') {
    const privacyLabel =
      visibility === 'everyone'
        ? 'Everyone can view this post'
        : visibility === 'friends'
        ? 'Friends can view this post'
        : 'Only you can view this post';

    return (
      <div className="fixed inset-0 z-50 bg-white dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] flex flex-col">
        <header className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
          <button
            type="button"
            onClick={() => setStep('edit')}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
            aria-label="Back to edit"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display font-bold text-base">Post</h1>
          <button
            type="button"
            onClick={() => setShowPostPreviewModal(true)}
            className="px-3 py-1.5 rounded-full bg-[#F1F1F2] dark:bg-zinc-800 text-xs font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700"
          >
            Preview
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="max-w-2xl mx-auto space-y-5 pb-24">
            {/* Description left + Video thumbnail with Edit cover right */}
            <div className="flex gap-3.5 items-start">
              <div className="flex-1 space-y-2.5">
                <textarea
                  rows={4}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Add description..."
                  className="w-full p-3 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#FE2C55]/50 resize-none"
                />

                {/* # Hashtags and @ Mention pills */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCaption((prev) => (prev.endsWith(' ') || prev === '' ? `${prev}#` : `${prev} #`));
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#F1F1F2] dark:bg-zinc-800 text-xs font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700"
                  >
                    # Hashtags
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCaption((prev) => (prev.endsWith(' ') || prev === '' ? `${prev}@` : `${prev} @`));
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#F1F1F2] dark:bg-zinc-800 text-xs font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700"
                  >
                    @ Mention
                  </button>
                </div>

                {/* Quick mention friends & hashtags suggestions */}
                <div className="flex flex-wrap gap-1.5">
                  {['@zara.beats', '@leo.stem', '@young.bee'].map((handle) => (
                    <button
                      key={handle}
                      type="button"
                      onClick={() => {
                        if (!caption.includes(handle)) {
                          setCaption((prev) => `${prev.trim()} ${handle}`.trim());
                        }
                      }}
                      className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[11px] font-semibold text-[#52545E] dark:text-zinc-300"
                    >
                      {handle}
                    </button>
                  ))}
                  {QUICK_HASHTAGS.slice(0, 4).map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        if (!hashtagsInput.toLowerCase().includes(`#${tag.toLowerCase()}`)) {
                          setHashtagsInput((prev) => `${prev.trim()} #${tag}`.trim());
                        }
                      }}
                      className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[11px] font-semibold"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cover Preview with "Edit cover" */}
              <div className="flex flex-col items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowEditCoverModal(true)}
                  className="w-28 aspect-[9/16] rounded-xl overflow-hidden bg-black relative border border-zinc-200 dark:border-zinc-800 flex items-center justify-center group"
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
                    filterStrength={filterStrength}
                    effect={effect}
                    customEffect={activeCustomEffect || undefined}
                    beauty={beauty}
                    beautyStrength={beautify.smoothSkin}
                  />
                  {(overlayText || (mode === 'TEXT' && textPostContent)) && (
                    <span className="px-2 py-1 text-white text-[11px] font-bold text-center break-words z-10">
                      {overlayText || textPostContent}
                    </span>
                  )}
                  <StickerCanvas stickers={stickers} editable={false} />
                  <span className="absolute bottom-0 inset-x-0 py-1 bg-black/70 text-white text-[10px] font-bold text-center z-20">
                    Edit cover
                  </span>
                </button>
              </div>
            </div>

            {/* TikTok Post Settings List: Everyone can view this post >, Link >, Share >, More > */}
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800 overflow-hidden bg-white dark:bg-[#111118]">
              <button
                type="button"
                onClick={() => setShowVisibilityPicker((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-zinc-500" />
                  <span className="text-sm font-medium">{privacyLabel}</span>
                </div>
                <span className="text-zinc-400 text-sm font-bold">&gt;</span>
              </button>

              {showVisibilityPicker && (
                <div className="px-4 py-3 bg-[#F8F8F8] dark:bg-zinc-900/70 grid grid-cols-3 gap-2">
                  {[
                    { id: 'everyone' as const, label: 'Everyone', icon: Globe },
                    { id: 'friends' as const, label: 'Friends', icon: Users },
                    { id: 'only_you' as const, label: 'Only me', icon: Lock },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = visibility === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setVisibility(opt.id);
                          setShowVisibilityPicker(false);
                        }}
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
              )}

              <button
                type="button"
                onClick={() => {
                  setLocationInput((prev) => prev || LOCATION_SUGGESTIONS[0]);
                  setDraftSavedToast('🔗 Location link attached');
                  setTimeout(() => setDraftSavedToast(null), 1600);
                }}
                className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-zinc-500" />
                  <span className="text-sm font-medium">
                    {locationInput ? `Link · ${locationInput}` : 'Link'}
                  </span>
                </div>
                <span className="text-zinc-400 text-sm font-bold">&gt;</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCategory((c) => (c === 'For You' ? 'Community' : c === 'Community' ? 'STEM' : 'For You'));
                }}
                className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                <div className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-zinc-500" />
                  <span className="text-sm font-medium">Share · {category}</span>
                </div>
                <span className="text-zinc-400 text-sm font-bold">&gt;</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPostMoreOptions((m) => !m)}
                className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                <div className="flex items-center gap-2.5">
                  <SlidersHorizontal className="w-4 h-4 text-zinc-500" />
                  <span className="text-sm font-medium">More</span>
                </div>
                <span className="text-zinc-400 text-sm font-bold">&gt;</span>
              </button>

              {showPostMoreOptions && (
                <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {[
                    { label: 'Allow comments', value: allowComments, set: setAllowComments },
                    { label: 'Allow Duet', value: allowDuet, set: setAllowDuet },
                    { label: 'Allow Stitch', value: allowStitch, set: setAllowStitch },
                    { label: 'Save to device', value: saveToDevice, set: setSaveToDevice },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between px-4 py-3 bg-[#F8F8F8] dark:bg-zinc-900/60"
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
                  <div className="px-4 py-3 bg-[#F8F8F8] dark:bg-zinc-900/60 space-y-2">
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
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-medium"
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Buttons: Drafts grey button + Red Post button */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0B0B0F] shrink-0">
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
              className="flex-1 h-12 rounded-xl bg-[#F1F1F2] dark:bg-zinc-800 font-semibold text-sm hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Drafts{draftCount > 0 ? ` (${draftCount})` : ''}</span>
            </button>
            <button
              type="button"
              disabled={posting}
              onClick={handlePublish}
              className="flex-[1.6] h-12 rounded-xl bg-[#FE2C55] hover:bg-[#e52349] text-white font-display font-bold text-sm shadow-lg shadow-[#FE2C55]/25"
            >
              {posting ? 'Posting...' : scheduleEnabled ? 'Schedule Post' : 'Post'}
            </button>
          </div>
        </div>

        {/* Preview Modal */}
        {showPostPreviewModal && (
          <div
            className="fixed inset-0 z-50 bg-black flex items-center justify-center"
            onClick={() => setShowPostPreviewModal(false)}
          >
            <div className="relative w-full max-w-md h-full bg-black overflow-hidden">
              {recordedPreviewUrl ? (
                <video
                  src={recordedPreviewUrl}
                  autoPlay
                  loop
                  playsInline
                  className="w-full h-full object-cover"
                  style={{ filter: combinedFilterCss }}
                />
              ) : (
                <img
                  src={capturedPhotoUrl || ASSET_IMAGES.danceCover}
                  alt="Full preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  style={{ filter: combinedFilterCss }}
                />
              )}
              <EffectVisualOverlay
                filter={filter}
                filterStrength={filterStrength}
                effect={effect}
                customEffect={activeCustomEffect || undefined}
                beauty={beauty}
                beautyStrength={beautify.smoothSkin}
              />
              <button
                type="button"
                onClick={() => setShowPostPreviewModal(false)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-8 left-4 right-16 text-white space-y-1">
                <p className="font-bold text-sm">@{user.username}</p>
                <p className="text-xs opacity-90">{caption || 'Describe your video...'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Edit Cover Modal */}
        {showEditCoverModal && (
          <div
            className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center"
            onClick={() => setShowEditCoverModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white dark:bg-[#14141B] rounded-t-3xl sm:rounded-2xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base">Select cover</h3>
                <button
                  type="button"
                  onClick={() => setShowEditCoverModal(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[ASSET_IMAGES.danceCover, ASSET_IMAGES.stemCover, ASSET_IMAGES.travelCover].map(
                  (imgUrl) => (
                    <button
                      key={imgUrl}
                      type="button"
                      onClick={() => {
                        setCapturedPhotoUrl(imgUrl);
                        setShowEditCoverModal(false);
                      }}
                      className={`aspect-[3/4] rounded-xl overflow-hidden border-2 ${
                        capturedPhotoUrl === imgUrl ? 'border-[#FE2C55]' : 'border-transparent'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt="Cover option"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        )}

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
                  className={`absolute inset-0 w-full h-full object-cover transition-[filter,transform,opacity] duration-200 ${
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
                    className="absolute inset-0 w-full h-full object-cover transition-[filter,transform] duration-200"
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
                  className="absolute inset-0 w-full h-full object-cover transition-[filter,transform] duration-200"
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
                  className="absolute inset-0 w-full h-full object-cover transition-[filter,transform] duration-200"
                  style={{ filter: combinedFilterCss }}
                />
              )}
            </>
          )}

          {/* 3x3 Camera Composition Grid Overlay */}
          {showGrid && (
            <div className="absolute inset-0 pointer-events-none z-10 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="border border-white/25" />
              ))}
            </div>
          )}

          {/* Flash Brightness Overlay */}
          {flashOn && (
            <div className="absolute inset-0 pointer-events-none ring-8 ring-inset ring-white/55 bg-white/15" />
          )}

          {/* Filter Color Tint & Active Visual Effects */}
          <EffectVisualOverlay
            filter={filter}
            filterStrength={filterStrength}
            effect={effect}
            customEffect={activeCustomEffect || undefined}
            beauty={beauty}
            beautyStrength={beautify.smoothSkin}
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

          {/* "Show face" white centered prompt when face is not fully shown */}
          {!cameraWarmup && !faceDetected && !recordedPreviewUrl && !capturedPhotoUrl && mode !== 'TEXT' && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-20">
              <span className="text-white text-sm font-semibold tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                Show face
              </span>
            </div>
          )}

          {/* First 1 second black camera warmup screen */}
          {cameraWarmup && (
            <div className="absolute inset-0 z-30 bg-black pointer-events-none" />
          )}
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

        {/* TOP BAR: White X left, Dark grey pill with music icon + "Add sound" + X clear center */}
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
            <X className="w-6 h-6 text-white" />
          </button>

          <div className="px-3.5 py-1.5 rounded-full bg-zinc-900/85 backdrop-blur-md border border-white/15 flex items-center gap-2 max-w-[240px] shadow-lg text-white">
            <button
              type="button"
              onClick={() => setShowSoundModal(true)}
              className="flex items-center gap-1.5 text-xs font-bold min-w-0 truncate"
            >
              <Music2 className="w-3.5 h-3.5 text-[#25F4EE] shrink-0" />
              <span className="truncate">
                {selectedSound ? selectedSound.title : 'Add sound'}
              </span>
            </button>
            {selectedSound && (
              <button
                type="button"
                aria-label="Clear sound"
                onClick={() => {
                  setSelectedSound(null);
                  soundEngine.stop();
                }}
                className="w-4 h-4 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center shrink-0"
              >
                <X className="w-2.5 h-2.5 text-white" />
              </button>
            )}
          </div>

          <div className="w-10 shrink-0" />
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

        {/* TOP RIGHT VERTICAL ICONS, WHITE: Flip, Flash (star), Timer (clock), Grid, Expand, Beauty (person with red dot), Down arrow */}
        <div className="absolute right-3 top-16 z-30 flex flex-col items-center gap-2 py-1">
          {/* Flip */}
          <button
            type="button"
            onClick={badilishaKamera}
            aria-label="Flip camera"
            className="w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md flex items-center justify-center text-white shadow transition-transform active:scale-95"
          >
            <RefreshCw className="w-4 h-4 text-white" />
          </button>

          {/* Flash (star) */}
          <button
            type="button"
            onClick={toggleFlashLight}
            aria-label="Flash"
            className={`relative w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all shadow ${
              flashOn ? 'bg-[#FACE15] text-black' : 'bg-black/45 text-white hover:bg-black/65'
            }`}
          >
            <Star className={`w-4 h-4 ${flashOn ? 'fill-black text-black' : 'text-white'}`} />
            {!flashOn && (
              <span className="pointer-events-none absolute w-5 h-[1.5px] bg-white rotate-45 rounded-full" />
            )}
          </button>

          {/* Timer (clock) */}
          <button
            type="button"
            onClick={() => setTimerSec((t) => (t === 0 ? 3 : t === 3 ? 10 : 0))}
            aria-label="Timer"
            className={`relative w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all shadow ${
              timerSec !== 0 ? 'bg-[#FE2C55] text-white' : 'bg-black/45 text-white hover:bg-black/65'
            }`}
          >
            <Clock className="w-4 h-4 text-white" />
            {timerSec !== 0 && (
              <span className="absolute -bottom-1 -right-1 px-1 rounded-full bg-white text-black text-[9px] font-extrabold leading-tight">
                {timerSec}s
              </span>
            )}
          </button>

          {/* Grid */}
          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            aria-label="Grid"
            className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center shadow transition-transform active:scale-95 ${
              showGrid ? 'bg-[#25F4EE] text-black' : 'bg-black/45 text-white hover:bg-black/65'
            }`}
          >
            <Grid3X3 className="w-4 h-4" />
          </button>

          {/* Expand */}
          <button
            type="button"
            onClick={() => setWideFrame((w) => !w)}
            aria-label="Expand"
            className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center shadow transition-transform active:scale-95 ${
              wideFrame ? 'bg-white text-black' : 'bg-black/45 text-white hover:bg-black/65'
            }`}
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          {/* Beauty (person with red dot) */}
          <button
            type="button"
            onClick={() => {
              setBeauty(true);
              setShowBeautySlider((s) => !s);
            }}
            aria-label="Beauty slider"
            className={`relative w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center shadow transition-transform active:scale-95 ${
              showBeautySlider ? 'bg-[#FE2C55] text-white' : 'bg-black/45 text-white hover:bg-black/65'
            }`}
          >
            <Users className="w-4 h-4 text-white" />
            <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-[#FE2C55] border border-black" />
          </button>

          {/* Dropdown Extra Tools */}
          <button
            type="button"
            onClick={() => setExpandedTools((e) => !e)}
            aria-label="More tools"
            className="w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md flex items-center justify-center text-white shadow transition-transform active:scale-95"
          >
            {expandedTools ? <ChevronUp className="w-4 h-4 text-white" /> : <ChevronDown className="w-4 h-4 text-white" />}
          </button>

          {expandedTools && (
            <div className="mt-1 flex flex-col items-center gap-2 bg-black/65 backdrop-blur-md rounded-2xl p-1.5 border border-white/15">
              <button
                type="button"
                onClick={() => setShowFiltersSheet(true)}
                aria-label="Open all filters"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center"
              >
                <Wand2 className="w-3.5 h-3.5 text-[#25F4EE]" />
              </button>
              <button
                type="button"
                onClick={() => setShowSpeedBar((s) => !s)}
                aria-label="Playback speed"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-[10px] font-bold"
              >
                {speed}x
              </button>
              <button
                type="button"
                onClick={() => setMicMuted((m) => !m)}
                aria-label="Toggle microphone"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center"
              >
                {micMuted ? <MicOff className="w-3.5 h-3.5 text-[#FE2C55]" /> : <Mic className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={ongezaMwanga}
                aria-label="Brightness"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-xs"
              >
                ☀️
              </button>
            </div>
          )}
        </div>

        {/* Speed Selector Bar when expanded */}
        {showSpeedBar && (
          <div className="absolute top-16 left-3 z-30 flex items-center gap-1 bg-black/75 backdrop-blur-md px-2 py-1 rounded-full border border-white/15">
            {SPEED_OPTIONS.map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpeed(sp)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  speed === sp ? 'bg-white text-black' : 'text-white/80'
                }`}
              >
                {sp}x
              </button>
            ))}
          </div>
        )}

        {/* Inline Beauty 0-100 Slider Overlay */}
        {showBeautySlider && (
          <div className="absolute left-4 right-16 top-20 z-30 bg-black/75 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/20 flex items-center gap-2.5 shadow-xl">
            <span className="text-[11px] font-bold text-[#FE2C55] whitespace-nowrap">Beauty</span>
            <input
              type="range"
              min={0}
              max={100}
              value={beautify.smoothSkin}
              onChange={(e) => {
                const val = Number(e.target.value);
                setBeauty(val > 0);
                setBeautify((prev) => ({
                  ...prev,
                  smoothSkin: val,
                  whiten: Math.round(val * 0.7),
                }));
              }}
              aria-label="Beauty smooth strength"
              className="flex-1 h-1 accent-[#FE2C55]"
            />
            <span className="text-[11px] font-bold tabular-nums w-8 text-right">
              {beautify.smoothSkin}
            </span>
            <button
              type="button"
              onClick={() => setShowBeautySlider(false)}
              className="text-white/70 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Next Button when clip captured */}
        {hasClip && (
          <div className="absolute right-4 bottom-[215px] z-30">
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
                    onClick={() => setStep('gallery')}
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

        {/* BOTTOM OVERLAY: Mode Tabs + Bottom Shooting Row (Effects Carousel with CENTER = Shoot button + Upload right) + View all effects + CAMERA | CREATE */}
        <div className="absolute bottom-0 inset-x-0 z-30 flex flex-col items-center pb-0 bg-gradient-to-t from-black/95 via-black/55 to-transparent pt-3">
          {/* Mode Bar: 10m | 60s | 15s | PHOTO | TEXT */}
          <div className="w-full max-w-sm mx-auto flex items-center justify-center gap-4 px-4 py-1 text-xs font-bold text-white mb-0.5">
            {(['10m', '60s', '15s', 'PHOTO', 'TEXT'] as CameraMode[]).map((m) => {
              const selected = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setBottomStudioTab('CAMERA');
                    setMode(m);
                    setCapturedPhotoUrl(null);
                  }}
                  className={`px-3 py-1 rounded-full transition-all whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-white text-black font-extrabold shadow-lg'
                      : 'text-white/80 hover:text-white font-semibold'
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>

          {/* Active Effect Label */}
          <div className="text-[11px] font-bold text-white/95 tracking-wide drop-shadow mb-0.5">
            {CAROUSEL_EFFECTS[activeCarouselIdx]?.label || 'No Effect'}
          </div>

          {/* SINGLE BOTTOM SHOOTING ROW: Left small icon, CENTER BIG white-ring effect (Tap to Shoot!), Right small square Upload */}
          <div className="relative w-full max-w-sm h-[84px] flex items-center justify-center my-0.5">
            <div className="relative w-[216px] h-[84px] flex items-center justify-center overflow-hidden">
              {/* Fixed Center Shoot Ring (white, or red when recording) */}
              <div
                className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[74px] h-[74px] rounded-full border-[4px] z-20 transition-colors ${
                  isRecording
                    ? 'border-[#FE2C55] shadow-[0_0_20px_rgba(254,44,85,0.65)]'
                    : 'border-white shadow-[0_0_18px_rgba(255,255,255,0.5)]'
                }`}
              />

              <div
                ref={effectsCarouselRef}
                onScroll={handleCarouselScroll}
                onTouchStart={() => soundEngine.unlock()}
                onPointerDown={(e) => {
                  soundEngine.unlock();
                  if (e.pointerType !== 'mouse' || !effectsCarouselRef.current) return;
                  pointerDragRef.current = {
                    active: true,
                    startX: e.clientX,
                    scrollLeft: effectsCarouselRef.current.scrollLeft,
                    moved: false,
                  };
                }}
                onPointerMove={(e) => {
                  if (!pointerDragRef.current.active || !effectsCarouselRef.current) return;
                  const dx = e.clientX - pointerDragRef.current.startX;
                  if (Math.abs(dx) > 4) pointerDragRef.current.moved = true;
                  effectsCarouselRef.current.scrollLeft = pointerDragRef.current.scrollLeft - dx;
                }}
                onPointerUp={() => {
                  if (pointerDragRef.current.active && pointerDragRef.current.moved && effectsCarouselRef.current) {
                    const snappedIdx = Math.round(effectsCarouselRef.current.scrollLeft / CAROUSEL_ITEM_STEP);
                    scrollCarouselToIndex(snappedIdx, true);
                  }
                  pointerDragRef.current.active = false;
                }}
                onPointerCancel={() => {
                  pointerDragRef.current.active = false;
                }}
                onPointerLeave={() => {
                  if (pointerDragRef.current.active && pointerDragRef.current.moved && effectsCarouselRef.current) {
                    const snappedIdx = Math.round(effectsCarouselRef.current.scrollLeft / CAROUSEL_ITEM_STEP);
                    scrollCarouselToIndex(snappedIdx, true);
                  }
                  pointerDragRef.current.active = false;
                }}
                onWheel={(e) => {
                  soundEngine.unlock();
                  if (effectsCarouselRef.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                    effectsCarouselRef.current.scrollLeft += e.deltaY;
                  }
                }}
                style={{ WebkitOverflowScrolling: 'touch' }}
                className="w-full h-full flex items-center overflow-x-auto snap-x snap-mandatory touch-pan-x overscroll-x-contain no-scrollbar select-none cursor-grab active:cursor-grabbing"
              >
                {/* Left spacer so index 0 centers inside the white shoot ring */}
                <div className="shrink-0" style={{ width: 'calc(50% - 36px)' }} />

                {CAROUSEL_EFFECTS.map((item, idx) => {
                  const isCenter = idx === activeCarouselIdx;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        if (pointerDragRef.current.moved) {
                          pointerDragRef.current.moved = false;
                          return;
                        }
                        if (isCenter) {
                          handleShutterPress();
                        } else {
                          scrollCarouselToIndex(idx, true);
                        }
                      }}
                      className="w-[72px] h-[84px] shrink-0 snap-center flex items-center justify-center focus:outline-none active:scale-95 transition-transform"
                      aria-label={isCenter ? `Shoot with ${item.label}` : item.label}
                    >
                      {isCenter && isRecording ? (
                        <div className="w-[62px] h-[62px] rounded-full bg-black/45 flex items-center justify-center border border-[#FE2C55]">
                          <div className="w-7 h-7 rounded-md bg-[#FE2C55] flex items-center justify-center shadow-lg">
                            <Square className="w-4 h-4 fill-white text-white" />
                          </div>
                        </div>
                      ) : (
                        <div
                          className={`rounded-full overflow-hidden relative transition-all duration-150 bg-zinc-900 border border-white/30 ${
                            isCenter
                              ? 'w-[62px] h-[62px] scale-100 opacity-100 shadow-2xl'
                              : 'w-[42px] h-[42px] scale-95 opacity-85'
                          }`}
                        >
                          <img
                            src={item.faceImg}
                            alt={item.label}
                            referrerPolicy="no-referrer"
                            draggable={false}
                            className="w-full h-full object-cover"
                          />
                          {idx === 0 && isCenter ? (
                            <span
                              className={`absolute inset-0 flex items-center justify-center ${
                                mode === 'PHOTO' || mode === 'TEXT'
                                  ? 'bg-white/20'
                                  : 'bg-[#FE2C55]/25'
                              }`}
                            />
                          ) : (
                            <span
                              className={`absolute bottom-0 right-0 bg-black/55 rounded-tl-md px-0.5 leading-none ${
                                isCenter ? 'text-[13px]' : 'text-[10px]'
                              }`}
                            >
                              {item.emoji}
                            </span>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}

                {/* Right spacer so last index centers inside the white shoot ring */}
                <div className="shrink-0" style={{ width: 'calc(50% - 36px)' }} />
              </div>
            </div>

            {/* Far right on same shooting row: Small square upload thumbnail */}
            <button
              type="button"
              onClick={() => setStep('gallery')}
              aria-label="Open gallery upload"
              className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-xl overflow-hidden border-2 border-white bg-zinc-900 shadow-md flex items-center justify-center active:scale-95 transition-transform"
            >
              <img
                src={capturedPhotoUrl || ASSET_IMAGES.danceCover}
                alt="Upload"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-[#FE2C55] border border-white" />
            </button>
          </div>

          {/* "View all effects" pill with Bookmark + X */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900/90 border border-white/15 mb-1.5">
            <button
              type="button"
              aria-label="Bookmark current effect"
              onClick={() => {
                const key = activeEffectUid || activeCircleKey || effect;
                setBookmarkedEffects((prev) => {
                  const next = prev.includes(key) ? prev.filter((x) => x !== key) : [key, ...prev];
                  try {
                    localStorage.setItem('shande_up_saved_effects_v1', JSON.stringify(next));
                  } catch {
                    // ignore
                  }
                  return next;
                });
              }}
              className="text-white/80 hover:text-[#FACE15]"
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${
                  bookmarkedEffects.includes(activeEffectUid || activeCircleKey || effect)
                    ? 'fill-[#FACE15] text-[#FACE15]'
                    : ''
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => setShowEffectsSheet(true)}
              className="text-[11px] font-bold text-white px-1"
            >
              View all effects
            </button>
            <button
              type="button"
              aria-label="Clear effect"
              onClick={() => {
                scrollCarouselToIndex(0, true);
                setEffect('none');
                setFilter('natural');
                setActiveCustomEffect(null);
              }}
              className="w-4 h-4 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center"
            >
              <X className="w-2.5 h-2.5 text-white" />
            </button>
          </div>

          {/* Very bottom: Black bar CAMERA | CREATE */}
          <div className="w-full h-11 bg-black flex items-center justify-center gap-12 text-xs font-bold tracking-wider pt-0.5 pb-1.5">
            <button
              type="button"
              onClick={() => setBottomStudioTab('CAMERA')}
              className={`text-white font-extrabold pb-1 border-b-2 ${
                bottomStudioTab === 'CAMERA' ? 'border-white' : 'border-transparent text-white/60'
              }`}
            >
              CAMERA
            </button>
            <button
              type="button"
              onClick={() => setBottomStudioTab('CREATE')}
              className={`text-white font-extrabold pb-1 border-b-2 ${
                bottomStudioTab === 'CREATE' ? 'border-white' : 'border-transparent text-white/60'
              }`}
            >
              CREATE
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
