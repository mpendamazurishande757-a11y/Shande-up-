import express from 'express';
import fs from 'fs';
import path from 'path';
import type { CustomEffectOverlay, SoundTrack, VideoItem } from './src/types.ts';

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.join(process.cwd(), 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const STORE_PATH = path.join(DATA_DIR, 'shande_up_shared.json');

const ASSETS = {
  massAvatar: '/src/assets/images/profile_mass_dn_1796625612565.jpg',
  zaraAvatar: '/src/assets/images/creator_zara_beats_1796625612543.jpg',
  leoAvatar: '/src/assets/images/creator_leo_stem_1796625613179.jpg',
  danceCover: '/src/assets/images/video_cover_dance_1796625613268.jpg',
  stemCover: '/src/assets/images/video_cover_stem_1796625613540.jpg',
  travelCover: '/src/assets/images/video_cover_travel_1796625613216.jpg',
};

const SEED_SOUNDS: SoundTrack[] = [
  {
    id: 'snd_1',
    title: 'Golden Rooftop Groove',
    artist: 'Zara Beats',
    durationSec: 18,
    bpm: 114,
    baseFreq: 220,
    accentColor: '#FE2C55',
    coverUrl: ASSETS.danceCover,
    category: 'trending',
    usageCount: 142800,
  },
  {
    id: 'snd_2',
    title: 'Prism Optics Synth',
    artist: 'Leo Lab Audio',
    durationSec: 15,
    bpm: 124,
    baseFreq: 261.6,
    accentColor: '#25F4EE',
    coverUrl: ASSETS.stemCover,
    category: 'trending',
    usageCount: 98400,
  },
  {
    id: 'snd_3',
    title: 'Coastal Highway Drift',
    artist: 'SHANDE Originals',
    durationSec: 20,
    bpm: 98,
    baseFreq: 196,
    accentColor: '#F59E0B',
    coverUrl: ASSETS.travelCover,
    category: 'for_you',
    usageCount: 64100,
  },
  {
    id: 'snd_4',
    title: 'Amapiano Sunset Log',
    artist: 'Kofi Dance Crew',
    durationSec: 22,
    bpm: 112,
    baseFreq: 174.6,
    accentColor: '#10B981',
    coverUrl: ASSETS.zaraAvatar,
    category: 'trending',
    usageCount: 215300,
  },
  {
    id: 'snd_5',
    title: 'Late Night Coding Pulse',
    artist: 'STEM Studio',
    durationSec: 16,
    bpm: 105,
    baseFreq: 246.9,
    accentColor: '#6366F1',
    coverUrl: ASSETS.leoAvatar,
    category: 'for_you',
    usageCount: 41900,
  },
  {
    id: 'snd_6',
    title: 'Midnight City Bounce',
    artist: 'DJ Tadiwa',
    durationSec: 19,
    bpm: 118,
    baseFreq: 207.7,
    accentColor: '#EC4899',
    coverUrl: ASSETS.massAvatar,
    category: 'trending',
    usageCount: 184200,
  },
  {
    id: 'snd_7',
    title: 'Velvet Lo-Fi Rain',
    artist: 'Maya Acoustic',
    durationSec: 24,
    bpm: 88,
    baseFreq: 164.8,
    accentColor: '#8B5CF6',
    coverUrl: ASSETS.travelCover,
    category: 'for_you',
    usageCount: 53700,
  },
  {
    id: 'snd_8',
    title: 'Cyber Neon Bassline',
    artist: 'SHANDE Bass',
    durationSec: 15,
    bpm: 128,
    baseFreq: 146.8,
    accentColor: '#06B6D4',
    coverUrl: ASSETS.stemCover,
    category: 'for_you',
    usageCount: 77400,
  },
  {
    id: 'snd_what_you_wait',
    title: 'Contains: What you wait...',
    artist: 'felista mkwama · Original sound',
    durationSec: 18,
    bpm: 118,
    baseFreq: 233,
    accentColor: '#FE2C55',
    coverUrl: 'https://randomuser.me/api/portraits/women/65.jpg',
    category: 'for_you',
    usageCount: 41200,
  },
  {
    id: 'snd_dj_kg_mix',
    title: 'DJ_KG_MIX',
    artist: 'DJ KG Official Mix',
    durationSec: 22,
    bpm: 136,
    baseFreq: 260,
    accentColor: '#25F4EE',
    coverUrl: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=150&auto=format&fit=crop&q=80',
    category: 'trending',
    usageCount: 84200,
  },
  {
    id: 'snd_godly',
    title: 'Godly',
    artist: 'Omah Lay · Godly',
    durationSec: 24,
    bpm: 112,
    baseFreq: 246.9,
    accentColor: '#FACC15',
    coverUrl: 'https://randomuser.me/api/portraits/women/68.jpg',
    category: 'trending',
    usageCount: 193000,
  },
  {
    id: 'snd_baba_acoustic',
    title: 'Baba Acoustic',
    artist: 'Acoustic Sessions TZ',
    durationSec: 26,
    bpm: 102,
    baseFreq: 196,
    accentColor: '#F59E0B',
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150&auto=format&fit=crop&q=80',
    category: 'for_you',
    usageCount: 52100,
  },
  {
    id: 'snd_gods_plan',
    title: "God's Plan",
    artist: "Drake · God's Plan",
    durationSec: 28,
    bpm: 134,
    baseFreq: 262,
    accentColor: '#FACC15',
    coverUrl: 'https://randomuser.me/api/portraits/women/33.jpg',
    category: 'trending',
    usageCount: 410000,
  },
  {
    id: 'snd_zego_milly',
    title: 'ZEGO MILLY',
    artist: 'ZEGO · Original Sound',
    durationSec: 22,
    bpm: 140,
    baseFreq: 247,
    accentColor: '#25F4EE',
    coverUrl: 'https://randomuser.me/api/portraits/women/22.jpg',
    category: 'trending',
    usageCount: 128000,
  },
  {
    id: 'snd_bless_alone',
    title: 'Bless Alone',
    artist: 'Bless · Original Sound',
    durationSec: 25,
    bpm: 120,
    baseFreq: 233,
    accentColor: '#A855F7',
    coverUrl: 'https://randomuser.me/api/portraits/women/17.jpg',
    category: 'trending',
    usageCount: 95400,
  },
  {
    id: 'snd_j_killer',
    title: 'J killer',
    artist: 'J killer · Phonk Mix',
    durationSec: 20,
    bpm: 146,
    baseFreq: 175,
    accentColor: '#3B82F6',
    coverUrl: 'https://randomuser.me/api/portraits/men/36.jpg',
    category: 'trending',
    usageCount: 215000,
  },
];

const SEED_VIDEOS: VideoItem[] = [
  {
    id: 'vid_felista_1',
    creatorId: 'cr_felista',
    creatorName: 'felista mkwama',
    creatorUsername: 'felista mkwama',
    creatorAvatar: 'https://randomuser.me/api/portraits/women/65.jpg',
    creatorFollowers: 1240,
    isFollowingCreator: false,
    caption: 'Pure vibes leo na wanangu 🔥✨ #shandeup #foryou #tanzania',
    hashtags: ['shandeup', 'foryou', 'tanzania'],
    soundId: 'snd_what_you_wait',
    soundTitle: 'Contains: What you wait...',
    category: 'For You',
    videoUrl: 'https://cdn.coverr.co/videos/coverr-a-woman-dancing-1580/1080p.mp4',
    posterUrl: 'https://randomuser.me/api/portraits/women/65.jpg',
    sceneTheme: 'dance',
    accentGradient: ['#14141b', '#be123c', '#FE2C55'],
    likes: 7,
    isLiked: false,
    comments: [],
    shares: 0,
    saves: 0,
    isSaved: false,
    isReposted: false,
    isOfflineAvailable: true,
    views: 128,
    durationSec: 16,
    createdAt: 'Just now',
  },
  {
    id: 'vid_stem_1',
    creatorId: 'cr_leo',
    creatorName: 'Leo Optics',
    creatorUsername: 'leo_stem',
    creatorAvatar: ASSETS.leoAvatar,
    creatorFollowers: 129400,
    isFollowingCreator: true,
    caption: 'How a triangular glass prism splits sunlight right onto our custom MCU board.',
    hashtags: ['STEM', 'optics', 'robotics', 'physics'],
    soundId: 'snd_2',
    soundTitle: 'Prism Optics Synth - Leo Lab Audio',
    category: 'STEM',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    posterUrl: ASSETS.stemCover,
    sceneTheme: 'stem',
    accentGradient: ['#04131c', '#0e7490', '#25F4EE'],
    likes: 28940,
    isLiked: false,
    comments: [
      {
        id: 'c3',
        username: 'tadiwa.dev',
        displayName: 'Tadiwa Builds',
        avatar: ASSETS.stemCover,
        text: 'The refraction angle across the PCB traces looks like sci-fi!',
        createdAt: '4h',
        likes: 311,
      },
    ],
    shares: 1240,
    saves: 5420,
    isSaved: false,
    isReposted: false,
    isOfflineAvailable: true,
    views: 412000,
    durationSec: 15,
    createdAt: '4h ago',
  },
  {
    id: 'vid_following_1',
    creatorId: 'cr_maya',
    creatorName: 'Maya Lens',
    creatorUsername: 'maya.lens',
    creatorAvatar: ASSETS.travelCover,
    creatorFollowers: 34100,
    isFollowingCreator: true,
    caption: 'Taking the cliffside road right as the tide turns turquoise. Pure peace.',
    hashtags: ['travel', 'coastline', 'sunset', 'cinema'],
    soundId: 'snd_3',
    soundTitle: 'Coastal Highway Drift - SHANDE Originals',
    category: 'Following',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    posterUrl: ASSETS.travelCover,
    sceneTheme: 'travel',
    accentGradient: ['#071e26', '#0284c7', '#fb923c'],
    likes: 9420,
    isLiked: false,
    comments: [
      {
        id: 'c4',
        username: 'zara.beats',
        displayName: 'Zara Beats',
        avatar: ASSETS.zaraAvatar,
        text: 'Need to shoot a music video right on that curve!',
        createdAt: '5h',
        likes: 88,
      },
    ],
    shares: 405,
    saves: 1320,
    isSaved: false,
    isReposted: false,
    isOfflineAvailable: true,
    views: 87300,
    durationSec: 20,
    createdAt: '5h ago',
  },
  {
    id: 'vid_community_1',
    creatorId: 'cr_tadiwa',
    creatorName: 'Tadiwa Builds',
    creatorUsername: 'tadiwa.dev',
    creatorAvatar: ASSETS.stemCover,
    creatorFollowers: 19300,
    isFollowingCreator: false,
    caption: 'Weekend Creator Meetup recap! 40 local filmmakers, beatmakers & coders in one room.',
    hashtags: ['Community', 'creators', 'shandeup', 'meetup'],
    soundId: 'snd_4',
    soundTitle: 'Amapiano Sunset Log - Kofi Dance Crew',
    category: 'Community',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    posterUrl: ASSETS.zaraAvatar,
    sceneTheme: 'music',
    accentGradient: ['#190b18', '#be123c', '#FE2C55'],
    likes: 5310,
    isLiked: false,
    comments: [
      {
        id: 'c5',
        username: 'leo_stem',
        displayName: 'Leo Optics',
        avatar: ASSETS.leoAvatar,
        text: 'Count me in for next Saturday!',
        createdAt: '6h',
        likes: 45,
      },
    ],
    shares: 194,
    saves: 620,
    isSaved: false,
    isReposted: false,
    isOfflineAvailable: false,
    views: 54100,
    durationSec: 16,
    createdAt: '6h ago',
  },
  {
    id: 'vid_live_1',
    creatorId: 'cr_kofi',
    creatorName: 'Kofi Motion',
    creatorUsername: 'kofi.dance',
    creatorAvatar: ASSETS.danceCover,
    creatorFollowers: 86500,
    isFollowingCreator: false,
    caption: 'LIVE Studio Beat & Freestyle Session — drop your city in the chat!',
    hashtags: ['LIVE', 'freestyle', 'studio', 'shandeup'],
    soundId: 'snd_4',
    soundTitle: 'LIVE Studio Audio - Kofi Motion',
    category: 'LIVE',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    posterUrl: ASSETS.danceCover,
    sceneTheme: 'live',
    accentGradient: ['#14091e', '#9f1239', '#FE2C55'],
    likes: 18400,
    isLiked: false,
    comments: [
      {
        id: 'c6',
        username: 'zara.beats',
        displayName: 'Zara Beats',
        avatar: ASSETS.zaraAvatar,
        text: 'Harare tuning in!!',
        createdAt: 'now',
        likes: 19,
      },
      {
        id: 'c7',
        username: 'maya.lens',
        displayName: 'Maya Lens',
        avatar: ASSETS.travelCover,
        text: 'Drop the 112 BPM track next!',
        createdAt: 'now',
        likes: 11,
      },
    ],
    shares: 340,
    saves: 412,
    isSaved: false,
    isReposted: false,
    isOfflineAvailable: false,
    views: 31200,
    isLive: true,
    liveViewers: 1428,
    durationSec: 30,
    createdAt: 'LIVE now',
  },
  {
    id: 'vid_mass_1',
    creatorId: 'user_mass_dn',
    creatorName: 'mass DN',
    creatorUsername: 'mass.jr444',
    creatorAvatar: ASSETS.massAvatar,
    creatorFollowers: 122,
    isFollowingCreator: false,
    caption: 'Quick evening spin check before heading out #shandeup #vibes',
    hashtags: ['shandeup', 'vibes', 'massdn'],
    soundId: 'snd_1',
    soundTitle: 'Golden Rooftop Groove - Zara Beats',
    category: 'For You',
    posterUrl: ASSETS.danceCover,
    sceneTheme: 'dance',
    accentGradient: ['#111827', '#1f2937', '#FE2C55'],
    likes: 64,
    isLiked: false,
    comments: [
      {
        id: 'cm1',
        username: 'zara.beats',
        displayName: 'Zara Beats',
        avatar: ASSETS.zaraAvatar,
        text: 'Fire energy bro!',
        createdAt: '1d',
        likes: 7,
      },
    ],
    shares: 5,
    saves: 12,
    isSaved: false,
    isReposted: false,
    isOfflineAvailable: true,
    views: 163,
    durationSec: 14,
    createdAt: '1d ago',
  },
  {
    id: 'vid_mass_2',
    creatorId: 'user_mass_dn',
    creatorName: 'mass DN',
    creatorUsername: 'mass.jr444',
    creatorAvatar: ASSETS.massAvatar,
    creatorFollowers: 122,
    isFollowingCreator: false,
    caption: 'Testing light refraction on the desk setup #STEM #setup',
    hashtags: ['STEM', 'setup'],
    soundId: 'snd_2',
    soundTitle: 'Prism Optics Synth - Leo Lab Audio',
    category: 'STEM',
    posterUrl: ASSETS.stemCover,
    sceneTheme: 'stem',
    accentGradient: ['#082f49', '#0369a1', '#25F4EE'],
    likes: 51,
    isLiked: false,
    comments: [],
    shares: 3,
    saves: 9,
    isSaved: false,
    isReposted: false,
    isOfflineAvailable: false,
    views: 115,
    durationSec: 12,
    createdAt: '3d ago',
  },
  {
    id: 'vid_mass_3',
    creatorId: 'user_mass_dn',
    creatorName: 'mass DN',
    creatorUsername: 'mass.jr444',
    creatorAvatar: ASSETS.massAvatar,
    creatorFollowers: 122,
    isFollowingCreator: false,
    caption: 'Weekend coast drive view #travel #sunset',
    hashtags: ['travel', 'sunset'],
    soundId: 'snd_3',
    soundTitle: 'Coastal Highway Drift - SHANDE Originals',
    category: 'Community',
    posterUrl: ASSETS.travelCover,
    sceneTheme: 'travel',
    accentGradient: ['#0f172a', '#0ea5e9', '#f97316'],
    likes: 49,
    isLiked: false,
    comments: [],
    shares: 4,
    saves: 7,
    isSaved: false,
    isReposted: false,
    isOfflineAvailable: false,
    views: 103,
    durationSec: 15,
    createdAt: '5d ago',
  },
  {
    id: 'vid_mass_4',
    creatorId: 'user_mass_dn',
    creatorName: 'mass DN',
    creatorUsername: 'mass.jr444',
    creatorAvatar: ASSETS.massAvatar,
    creatorFollowers: 122,
    isFollowingCreator: false,
    caption: 'Late night beat sketch in the studio #music #beats',
    hashtags: ['music', 'beats'],
    soundId: 'snd_5',
    soundTitle: 'Late Night Coding Pulse - STEM Studio',
    category: 'For You',
    posterUrl: ASSETS.zaraAvatar,
    sceneTheme: 'music',
    accentGradient: ['#18181b', '#3f3f46', '#FE2C55'],
    likes: 58,
    isLiked: false,
    comments: [],
    shares: 2,
    saves: 6,
    isSaved: false,
    isReposted: false,
    isOfflineAvailable: false,
    views: 93,
    durationSec: 11,
    createdAt: '1w ago',
  },
  {
    id: 'vid_mass_5',
    creatorId: 'user_mass_dn',
    creatorName: 'mass DN',
    creatorUsername: 'mass.jr444',
    creatorAvatar: ASSETS.massAvatar,
    creatorFollowers: 122,
    isFollowingCreator: false,
    caption: 'First camera test on SHANDE UP #firstpost',
    hashtags: ['firstpost', 'shandeup'],
    soundId: 'snd_4',
    soundTitle: 'Amapiano Sunset Log - Kofi Dance Crew',
    category: 'Community',
    posterUrl: ASSETS.massAvatar,
    sceneTheme: 'urban',
    accentGradient: ['#09090b', '#27272a', '#e4e4e7'],
    likes: 45,
    isLiked: false,
    comments: [],
    shares: 1,
    saves: 4,
    isSaved: false,
    isReposted: false,
    isOfflineAvailable: false,
    views: 72,
    durationSec: 10,
    createdAt: '2w ago',
  },
];

interface SharedState {
  videos: VideoItem[];
  sounds: SoundTrack[];
  customEffects?: CustomEffectOverlay[];
}

function ensureStorageDirs() {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function loadSharedState(): SharedState {
  ensureStorageDirs();
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<SharedState>;
      const videos = Array.isArray(parsed.videos) && parsed.videos.length > 0 ? [...parsed.videos] : [...SEED_VIDEOS];
      if (!videos.some((v) => v.id === 'vid_felista_1')) {
        videos.unshift(SEED_VIDEOS[0]);
      }
      const existingSounds = Array.isArray(parsed.sounds) && parsed.sounds.length > 0 ? [...parsed.sounds] : [...SEED_SOUNDS];
      SEED_SOUNDS.forEach((ss) => {
        if (!existingSounds.some((es) => es.id === ss.id)) {
          existingSounds.push(ss);
        }
      });
      const customEffects = Array.isArray(parsed.customEffects) ? parsed.customEffects : [];
      return { videos, sounds: existingSounds, customEffects };
    }
  } catch {
    // Fall back to seeds on parse failure
  }
  const initial: SharedState = { videos: SEED_VIDEOS, sounds: SEED_SOUNDS, customEffects: [] };
  saveSharedState(initial);
  return initial;
}

function saveSharedState(state: SharedState) {
  try {
    ensureStorageDirs();
    const tmpPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(state), 'utf8');
    fs.renameSync(tmpPath, STORE_PATH);
  } catch {
    // Ignore transient disk write failures
  }
}

async function startServer() {
  const app = express();
  const state = loadSharedState();

  app.use(express.json({ limit: '25mb' }));
  app.use('/uploads', express.static(UPLOADS_DIR));

  app.get('/api/bootstrap', (_req, res) => {
    res.json({
      videos: state.videos,
      sounds: state.sounds,
      customEffects: state.customEffects || [],
    });
  });

  app.get('/api/effects', (_req, res) => {
    res.json({ effects: state.customEffects || [] });
  });

  app.post('/api/effects', (req, res) => {
    const incoming = req.body as CustomEffectOverlay;
    if (!incoming || !incoming.uid || !incoming.label) {
      res.status(400).json({ error: 'Invalid custom effect payload' });
      return;
    }
    state.customEffects = state.customEffects || [];
    const existingIdx = state.customEffects.findIndex((ef) => ef.uid === incoming.uid);
    if (existingIdx >= 0) {
      state.customEffects[existingIdx] = { ...state.customEffects[existingIdx], ...incoming };
    } else {
      state.customEffects.unshift(incoming);
    }
    saveSharedState(state);
    res.status(201).json({ effect: incoming });
  });

  app.post('/api/media', (req, res) => {
    const { id, dataUrl, kind } = req.body as { id?: string; dataUrl?: string; kind?: string };
    if (!id || !dataUrl || typeof dataUrl !== 'string') {
      res.status(400).json({ error: 'Invalid media payload' });
      return;
    }

    const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Expected base64 data URL' });
      return;
    }

    const mime = match[1].toLowerCase();
    const buffer = Buffer.from(match[2], 'base64');
    const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '_');

    let ext = kind === 'image' ? 'jpg' : kind === 'audio' ? 'mp3' : 'webm';
    if (mime.includes('png')) ext = 'png';
    else if (mime.includes('jpeg') || mime.includes('jpg')) ext = 'jpg';
    else if (mime.includes('webp')) ext = 'webp';
    else if (mime.includes('mpeg') || mime.includes('mp3')) ext = 'mp3';
    else if (mime.includes('wav')) ext = 'wav';
    else if (mime.includes('ogg')) ext = 'ogg';
    else if (mime.includes('mp4') || mime.includes('m4a') || mime.includes('aac')) {
      ext = kind === 'audio' ? 'm4a' : 'mp4';
    } else if (mime.includes('quicktime') || mime.includes('mov')) ext = 'mov';

    const filename = `${safeId}.${ext}`;
    ensureStorageDirs();
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
    res.json({ url: `/uploads/${filename}` });
  });

  app.post('/api/videos', (req, res) => {
    const incoming = req.body as VideoItem;
    if (!incoming || !incoming.id || incoming.isPrivate) {
      res.status(200).json({ ok: true, skipped: true });
      return;
    }

    const sanitized: VideoItem = {
      ...incoming,
      isLiked: false,
      isSaved: false,
      isReposted: false,
      isFollowingCreator: false,
      isUserPost: false,
      isOfflineAvailable: false,
    };

    const existingIdx = state.videos.findIndex((v) => v.id === sanitized.id);
    if (existingIdx >= 0) {
      state.videos[existingIdx] = { ...state.videos[existingIdx], ...sanitized };
    } else {
      state.videos.unshift(sanitized);
    }

    if (incoming.soundId) {
      const snd = state.sounds.find((s) => s.id === incoming.soundId);
      if (snd) snd.usageCount += 1;
    }

    saveSharedState(state);
    res.status(201).json({ video: sanitized });
  });

  app.post('/api/videos/:id/like', (req, res) => {
    const { delta } = req.body as { delta?: number };
    const vid = state.videos.find((v) => v.id === req.params.id);
    if (vid && typeof delta === 'number') {
      vid.likes = Math.max(0, vid.likes + (delta > 0 ? 1 : -1));
      saveSharedState(state);
    }
    res.json({ likes: vid?.likes ?? 0 });
  });

  app.post('/api/videos/:id/comment', (req, res) => {
    const comment = req.body as VideoItem['comments'][number];
    const vid = state.videos.find((v) => v.id === req.params.id);
    if (
      vid &&
      comment &&
      (comment.text || comment.stickerLabel || comment.gifTitle || comment.photoUrl)
    ) {
      if (!vid.comments.some((c) => c.id === comment.id)) {
        vid.comments.unshift(comment);
        saveSharedState(state);
      }
    }
    res.json({ comments: vid?.comments ?? [] });
  });

  app.post('/api/videos/:id/comment/:commentId/reply', (req, res) => {
    const reply = req.body as NonNullable<VideoItem['comments'][number]['replies']>[number];
    const vid = state.videos.find((v) => v.id === req.params.id);
    const parent = vid?.comments.find((c) => c.id === req.params.commentId);
    if (vid && parent && reply && reply.id) {
      parent.replies = parent.replies || [];
      if (!parent.replies.some((r) => r.id === reply.id)) {
        parent.replies.push(reply);
        saveSharedState(state);
      }
    }
    res.json({ comments: vid?.comments ?? [] });
  });

  app.post('/api/videos/:id/comment/:commentId/like', (req, res) => {
    const { delta } = req.body as { delta?: number };
    const vid = state.videos.find((v) => v.id === req.params.id);
    const target = vid?.comments.find((c) => c.id === req.params.commentId);
    if (vid && target && typeof delta === 'number') {
      target.likes = Math.max(0, target.likes + (delta > 0 ? 1 : -1));
      saveSharedState(state);
    }
    res.json({ likes: target?.likes ?? 0 });
  });

  app.post('/api/videos/:id/comment/:commentId/pin', (req, res) => {
    const vid = state.videos.find((v) => v.id === req.params.id);
    const target = vid?.comments.find((c) => c.id === req.params.commentId);
    if (vid && target) {
      const nextPinned = !target.isPinned;
      vid.comments = vid.comments.map((c) =>
        c.id === req.params.commentId ? { ...c, isPinned: nextPinned } : { ...c, isPinned: false }
      );
      saveSharedState(state);
    }
    res.json({ comments: vid?.comments ?? [] });
  });

  app.delete('/api/videos/:id/comment/:commentId', (req, res) => {
    const vid = state.videos.find((v) => v.id === req.params.id);
    if (vid) {
      vid.comments = vid.comments.filter((c) => c.id !== req.params.commentId);
      saveSharedState(state);
    }
    res.json({ comments: vid?.comments ?? [] });
  });

  app.post('/api/videos/:id/share', (req, res) => {
    const vid = state.videos.find((v) => v.id === req.params.id);
    if (vid) {
      vid.shares += 1;
      saveSharedState(state);
    }
    res.json({ shares: vid?.shares ?? 0 });
  });

  app.post('/api/videos/:id/save', (req, res) => {
    const { delta } = req.body as { delta?: number };
    const vid = state.videos.find((v) => v.id === req.params.id);
    if (vid && typeof delta === 'number') {
      vid.saves = Math.max(0, vid.saves + (delta > 0 ? 1 : -1));
      saveSharedState(state);
    }
    res.json({ saves: vid?.saves ?? 0 });
  });

  app.post('/api/videos/:id/view', (req, res) => {
    const vid = state.videos.find((v) => v.id === req.params.id);
    if (vid) {
      vid.views += 1;
      saveSharedState(state);
    }
    res.json({ views: vid?.views ?? 0 });
  });

  app.post('/api/sounds', (req, res) => {
    const incoming = req.body as SoundTrack;
    if (!incoming || !incoming.id || !incoming.title) {
      res.status(400).json({ error: 'Invalid sound payload' });
      return;
    }
    const existingIdx = state.sounds.findIndex((s) => s.id === incoming.id);
    if (existingIdx >= 0) {
      state.sounds[existingIdx] = { ...state.sounds[existingIdx], ...incoming };
    } else {
      state.sounds.unshift(incoming);
    }
    saveSharedState(state);
    res.status(201).json({ sound: incoming });
  });

  app.post('/api/sounds/:id/use', (req, res) => {
    const snd = state.sounds.find((s) => s.id === req.params.id);
    if (snd) {
      snd.usageCount += 1;
      saveSharedState(state);
    }
    res.json({ usageCount: snd?.usageCount ?? 0 });
  });

  app.get('/api/music/search', async (req, res) => {
    const q = String(req.query.q || '').trim();
    const mode = String(req.query.mode || '').trim();

    try {
      const results: Array<SoundTrack & { isCustom?: boolean }> = [];
      const seen = new Set<string>();

      const pushUnique = (item: SoundTrack & { isCustom?: boolean }) => {
        if (!item.audioUrl) return;
        const key = `${item.title.toLowerCase()}__${item.artist.toLowerCase()}`;
        if (seen.has(key)) return;
        seen.add(key);
        results.push(item);
      };

      const fetchJsonSafe = async (url: string) => {
        const ac = new AbortController();
        const timer = setTimeout(() => ac.abort(), 5000);
        try {
          const r = await fetch(url, { signal: ac.signal });
          if (!r.ok) return null;
          return await r.json();
        } catch {
          return null;
        } finally {
          clearTimeout(timer);
        }
      };

      if (!q || mode === 'trending') {
        const [deezerChart, itunesDiamond, itunesZuchu, itunesViral] = await Promise.all([
          fetchJsonSafe('https://api.deezer.com/chart/0/tracks?limit=15'),
          fetchJsonSafe('https://itunes.apple.com/search?term=Diamond+Platnumz&entity=song&limit=8'),
          fetchJsonSafe('https://itunes.apple.com/search?term=Zuchu&entity=song&limit=8'),
          fetchJsonSafe('https://itunes.apple.com/search?term=Afrobeats+Bongo+Flava&entity=song&limit=8'),
        ]);

        const mapItunes = (r: {
          trackId: number;
          trackName?: string;
          artistName?: string;
          artworkUrl100?: string;
          artworkUrl60?: string;
          previewUrl?: string;
          trackTimeMillis?: number;
        }) => {
          if (!r.previewUrl) return;
          pushUnique({
            id: `itunes_${r.trackId}`,
            title: r.trackName || 'Song',
            artist: r.artistName || 'Unknown Artist',
            coverUrl: r.artworkUrl100 || r.artworkUrl60,
            audioUrl: r.previewUrl,
            durationSec: r.trackTimeMillis ? Math.round(r.trackTimeMillis / 1000) : 30,
            bpm: 120,
            baseFreq: 220,
            accentColor: '#FE2C55',
            category: 'trending',
            isCommercial: true,
            usageCount: 250000,
          });
        };

        if (Array.isArray(itunesDiamond?.results)) itunesDiamond.results.forEach(mapItunes);
        if (Array.isArray(itunesZuchu?.results)) itunesZuchu.results.forEach(mapItunes);
        if (Array.isArray(itunesViral?.results)) itunesViral.results.forEach(mapItunes);

        if (Array.isArray(deezerChart?.data)) {
          deezerChart.data.forEach((d: {
            id: number;
            title?: string;
            duration?: number;
            preview?: string;
            artist?: { name?: string };
            album?: { cover_medium?: string; cover?: string };
          }) => {
            if (!d.preview) return;
            pushUnique({
              id: `deezer_${d.id}`,
              title: d.title || 'Song',
              artist: d.artist?.name || 'Unknown Artist',
              coverUrl: d.album?.cover_medium || d.album?.cover,
              audioUrl: d.preview,
              durationSec: d.duration && d.duration > 0 ? d.duration : 30,
              bpm: 122,
              baseFreq: 220,
              accentColor: '#25F4EE',
              category: 'trending',
              isCommercial: true,
              usageCount: 420000,
            });
          });
        }
      } else {
        const [deezerData, itunesData] = await Promise.all([
          fetchJsonSafe(`https://api.deezer.com/search?q=${encodeURIComponent(q)}&limit=25`),
          fetchJsonSafe(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=25`),
        ]);

        if (Array.isArray(deezerData?.data)) {
          deezerData.data.forEach((d: {
            id: number;
            title?: string;
            duration?: number;
            preview?: string;
            artist?: { name?: string };
            album?: { cover_medium?: string; cover?: string };
          }) => {
            if (!d.preview) return;
            pushUnique({
              id: `deezer_${d.id}`,
              title: d.title || 'Song',
              artist: d.artist?.name || 'Unknown Artist',
              coverUrl: d.album?.cover_medium || d.album?.cover,
              audioUrl: d.preview,
              durationSec: d.duration && d.duration > 0 ? d.duration : 30,
              bpm: 120,
              baseFreq: 220,
              accentColor: '#25F4EE',
              category: 'trending',
              isCommercial: true,
              usageCount: 125000,
            });
          });
        }

        if (Array.isArray(itunesData?.results)) {
          itunesData.results.forEach((r: {
            trackId: number;
            trackName?: string;
            artistName?: string;
            artworkUrl100?: string;
            artworkUrl60?: string;
            previewUrl?: string;
            trackTimeMillis?: number;
          }) => {
            if (!r.previewUrl) return;
            pushUnique({
              id: `itunes_${r.trackId}`,
              title: r.trackName || 'Song',
              artist: r.artistName || 'Unknown Artist',
              coverUrl: r.artworkUrl100 || r.artworkUrl60,
              audioUrl: r.previewUrl,
              durationSec: r.trackTimeMillis ? Math.round(r.trackTimeMillis / 1000) : 30,
              bpm: 120,
              baseFreq: 220,
              accentColor: '#FE2C55',
              category: 'trending',
              isCommercial: true,
              usageCount: 110000,
            });
          });
        }
      }

      res.json({ tracks: results });
    } catch {
      res.json({ tracks: [] });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SHANDE UP server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
