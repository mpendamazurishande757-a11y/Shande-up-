import React from 'react';
import {
  BeautifySettings,
  CustomEffectOverlay,
  CustomEffectPlacement,
  VideoEffectId,
  VideoFilterId,
} from '../types';

export type FilterCategory = 'Portrait' | 'Landscape' | 'Food' | 'Vibe' | 'Retro' | 'Movie';

export interface CameraFilterDef {
  id: VideoFilterId;
  category: FilterCategory;
  label: string;
  css: string;
  swatchColor: string;
  tintColor?: string;
  tintOpacity?: number;
}

export const FILTER_CATEGORIES: FilterCategory[] = [
  'Portrait',
  'Landscape',
  'Food',
  'Vibe',
  'Retro',
  'Movie',
];

export const CAMERA_FILTERS: CameraFilterDef[] = [
  // PORTRAIT: Natural, Smooth, Soft, Glow, Bright, Warm, Cool
  {
    id: 'natural',
    category: 'Portrait',
    label: 'Natural',
    css: 'contrast(1.03) saturate(1.06)',
    swatchColor: '#F3D1C0',
  },
  {
    id: 'smooth',
    category: 'Portrait',
    label: 'Smooth',
    css: 'brightness(1.07) contrast(0.94) saturate(1.05)',
    swatchColor: '#F9E0D9',
    tintColor: '#FFF5F2',
    tintOpacity: 0.08,
  },
  {
    id: 'soft',
    category: 'Portrait',
    label: 'Soft',
    css: 'brightness(1.06) contrast(0.9) saturate(0.95)',
    swatchColor: '#EBD5DF',
    tintColor: '#FCE7F3',
    tintOpacity: 0.12,
  },
  {
    id: 'glow',
    category: 'Portrait',
    label: 'Glow',
    css: 'brightness(1.12) saturate(1.18) contrast(1.02)',
    swatchColor: '#FDE68A',
    tintColor: '#FEF3C7',
    tintOpacity: 0.14,
  },
  {
    id: 'bright',
    category: 'Portrait',
    label: 'Angaza Sura',
    css: 'brightness(1.5) contrast(1.1)',
    swatchColor: '#FEF9C3',
  },
  {
    id: 'portrait_warm',
    category: 'Portrait',
    label: 'Warm',
    css: 'sepia(0.22) saturate(1.25) brightness(1.05)',
    swatchColor: '#FDBA74',
    tintColor: '#FB923C',
    tintOpacity: 0.1,
  },
  {
    id: 'portrait_cool',
    category: 'Portrait',
    label: 'Cool',
    css: 'saturate(0.95) brightness(1.04) hue-rotate(195deg) contrast(1.04)',
    swatchColor: '#93C5FD',
    tintColor: '#3B82F6',
    tintOpacity: 0.12,
  },

  // LANDSCAPE: Sunny, Blue Sky, Golden, Green, Ocean
  {
    id: 'sunny',
    category: 'Landscape',
    label: 'Sunny',
    css: 'brightness(1.14) saturate(1.35) contrast(1.06)',
    swatchColor: '#FACC15',
    tintColor: '#FDE047',
    tintOpacity: 0.12,
  },
  {
    id: 'blue_sky',
    category: 'Landscape',
    label: 'Blue Sky',
    css: 'saturate(1.32) contrast(1.1) brightness(1.04)',
    swatchColor: '#38BDF8',
    tintColor: '#0EA5E9',
    tintOpacity: 0.14,
  },
  {
    id: 'golden',
    category: 'Landscape',
    label: 'Golden',
    css: 'sepia(0.38) saturate(1.42) brightness(1.05)',
    swatchColor: '#F59E0B',
    tintColor: '#F59E0B',
    tintOpacity: 0.14,
  },
  {
    id: 'green',
    category: 'Landscape',
    label: 'Green',
    css: 'saturate(1.36) hue-rotate(-14deg) contrast(1.06)',
    swatchColor: '#22C55E',
    tintColor: '#10B981',
    tintOpacity: 0.14,
  },
  {
    id: 'ocean',
    category: 'Landscape',
    label: 'Ocean',
    css: 'saturate(1.28) contrast(1.08) hue-rotate(12deg)',
    swatchColor: '#06B6D4',
    tintColor: '#06B6D4',
    tintOpacity: 0.16,
  },

  // FOOD: Fresh, Warm, Sweet, Vivid
  {
    id: 'fresh',
    category: 'Food',
    label: 'Fresh',
    css: 'brightness(1.09) saturate(1.3) contrast(1.05)',
    swatchColor: '#86EFAC',
    tintColor: '#A7F3D0',
    tintOpacity: 0.1,
  },
  {
    id: 'food_warm',
    category: 'Food',
    label: 'Warm',
    css: 'sepia(0.28) saturate(1.38) contrast(1.08)',
    swatchColor: '#FB923C',
    tintColor: '#F97316',
    tintOpacity: 0.12,
  },
  {
    id: 'sweet',
    category: 'Food',
    label: 'Sweet',
    css: 'brightness(1.1) saturate(1.25) contrast(0.97)',
    swatchColor: '#F9A8D4',
    tintColor: '#F472B6',
    tintOpacity: 0.14,
  },
  {
    id: 'vivid',
    category: 'Food',
    label: 'Vivid',
    css: 'saturate(1.55) contrast(1.14) brightness(1.04)',
    swatchColor: '#FE2C55',
  },

  // VIBE: Pink, Purple, Orange, Blue, Neon, Sunset
  {
    id: 'pink',
    category: 'Vibe',
    label: 'Pink',
    css: 'saturate(1.35) brightness(1.06)',
    swatchColor: '#EC4899',
    tintColor: '#EC4899',
    tintOpacity: 0.22,
  },
  {
    id: 'purple',
    category: 'Vibe',
    label: 'Purple',
    css: 'saturate(1.3) contrast(1.08)',
    swatchColor: '#8B5CF6',
    tintColor: '#8B5CF6',
    tintOpacity: 0.24,
  },
  {
    id: 'orange',
    category: 'Vibe',
    label: 'Orange',
    css: 'saturate(1.42) contrast(1.06)',
    swatchColor: '#F97316',
    tintColor: '#FB923C',
    tintOpacity: 0.22,
  },
  {
    id: 'blue',
    category: 'Vibe',
    label: 'Blue',
    css: 'saturate(1.25) contrast(1.12)',
    swatchColor: '#2563EB',
    tintColor: '#3B82F6',
    tintOpacity: 0.24,
  },
  {
    id: 'neon',
    category: 'Vibe',
    label: 'Neon',
    css: 'contrast(1.28) saturate(1.75) brightness(1.04)',
    swatchColor: '#25F4EE',
    tintColor: '#25F4EE',
    tintOpacity: 0.16,
  },
  {
    id: 'sunset',
    category: 'Vibe',
    label: 'Sunset',
    css: 'sepia(0.32) saturate(1.5) contrast(1.08)',
    swatchColor: '#F43F5E',
    tintColor: '#FB7185',
    tintOpacity: 0.2,
  },

  // RETRO: Vintage, Film, Old, Black White, Sepia
  {
    id: 'vintage',
    category: 'Retro',
    label: 'Vintage',
    css: 'sepia(0.45) contrast(0.95) brightness(0.95)',
    swatchColor: '#D6B88C',
    tintColor: '#B45309',
    tintOpacity: 0.12,
  },
  {
    id: 'film',
    category: 'Retro',
    label: 'Film',
    css: 'contrast(1.16) saturate(0.82) brightness(0.97)',
    swatchColor: '#9CA3AF',
    tintColor: '#065F46',
    tintOpacity: 0.1,
  },
  {
    id: 'old',
    category: 'Retro',
    label: 'Old',
    css: 'sepia(0.6) contrast(0.9) brightness(0.9)',
    swatchColor: '#A16207',
    tintColor: '#78350F',
    tintOpacity: 0.18,
  },
  {
    id: 'noir',
    category: 'Retro',
    label: 'Black White',
    css: 'grayscale(1) contrast(1.28) brightness(0.96)',
    swatchColor: '#27272A',
  },
  {
    id: 'sepia',
    category: 'Retro',
    label: 'Sepia',
    css: 'sepia(0.9) contrast(1.05) brightness(0.95)',
    swatchColor: '#92400E',
  },

  // MOVIE: Cinema, Drama, Horror, Dream
  {
    id: 'cinema',
    category: 'Movie',
    label: 'Cinema',
    css: 'contrast(1.22) saturate(1.12) brightness(0.94)',
    swatchColor: '#0F766E',
    tintColor: '#0D9488',
    tintOpacity: 0.14,
  },
  {
    id: 'drama',
    category: 'Movie',
    label: 'Drama',
    css: 'contrast(1.38) saturate(0.75) brightness(0.92)',
    swatchColor: '#334155',
    tintColor: '#1E293B',
    tintOpacity: 0.2,
  },
  {
    id: 'horror',
    category: 'Movie',
    label: 'Horror',
    css: 'contrast(1.42) saturate(0.42) brightness(0.78) hue-rotate(155deg)',
    swatchColor: '#450A0A',
    tintColor: '#7F1D1D',
    tintOpacity: 0.22,
  },
  {
    id: 'dream',
    category: 'Movie',
    label: 'Dream',
    css: 'brightness(1.15) contrast(0.88) saturate(1.24)',
    swatchColor: '#C4B5FD',
    tintColor: '#DDD6FE',
    tintOpacity: 0.22,
  },

  // Extra alias for Cyber template
  {
    id: 'cyber',
    category: 'Vibe',
    label: 'Cyber',
    css: 'hue-rotate(190deg) saturate(1.45) contrast(1.18)',
    swatchColor: '#06B6D4',
  },
  {
    id: 'warm',
    category: 'Portrait',
    label: 'Filter Estetik',
    css: 'sepia(0.4) saturate(1.6) brightness(1.1) contrast(1.1)',
    swatchColor: '#FB923C',
  },
  {
    id: 'vintage',
    category: 'Retro',
    label: 'Vintage',
    css: 'sepia(0.45) contrast(1.1) brightness(0.95)',
    swatchColor: '#D97706',
  },
  {
    id: 'filter_estetik',
    category: 'Vibe',
    label: 'Filter Estetik',
    css: 'saturate(1.25) contrast(1.1) brightness(1.05) hue-rotate(-10deg)',
    swatchColor: '#EC4899',
  },
  {
    id: 'transition_filter',
    category: 'Vibe',
    label: 'Transition',
    css: 'contrast(1.2) saturate(1.2) brightness(1.08)',
    swatchColor: '#8B5CF6',
  },
  {
    id: 'amapiano_bea',
    category: 'Vibe',
    label: 'Amapiano Bea',
    css: 'sepia(0.25) saturate(1.4) brightness(1.1) contrast(1.15)',
    swatchColor: '#F59E0B',
  },
  {
    id: 'coastal_highway',
    category: 'Landscape',
    label: 'Coastal Highway',
    css: 'saturate(1.35) brightness(1.12) hue-rotate(15deg) contrast(1.05)',
    swatchColor: '#06B6D4',
  },
  {
    id: 'cute_face',
    category: 'Portrait',
    label: 'Cute Face',
    css: 'brightness(1.1) contrast(0.95) saturate(1.12)',
    swatchColor: '#F43F5E',
  },
  {
    id: 'funny_face',
    category: 'Portrait',
    label: 'Funny Face',
    css: 'saturate(1.4) contrast(1.18) hue-rotate(25deg)',
    swatchColor: '#10B981',
  },
  {
    id: 'blue' as any,
    category: 'Vibe',
    label: 'Blue Gaze',
    css: 'hue-rotate(180deg) saturate(2) brightness(1.2)',
    swatchColor: '#3B82F6',
  },
  {
    id: 'white_filter' as any,
    category: 'Portrait',
    label: 'Pure White',
    css: 'brightness(1.6) contrast(0.8)',
    swatchColor: '#FFFFFF',
  },
  {
    id: 'dark_filter' as any,
    category: 'Retro',
    label: 'Dark Mood',
    css: 'brightness(0.6) contrast(1.4)',
    swatchColor: '#1F2937',
  },
  {
    id: 'cool_filter' as any,
    category: 'Vibe',
    label: 'Cool Neon',
    css: 'hue-rotate(250deg) saturate(1.5)',
    swatchColor: '#8B5CF6',
  },
  {
    id: 'bw_filter' as any,
    category: 'Retro',
    label: 'Black & White',
    css: 'grayscale(1)',
    swatchColor: '#000000',
  },
  {
    id: 'pink' as any,
    category: 'Vibe',
    label: 'Pink Dream',
    css: 'hue-rotate(300deg) saturate(1.8)',
    swatchColor: '#EC4899',
  },
  {
    id: 'blackbeauty' as any,
    category: 'Portrait',
    label: 'Black Beauty',
    css: 'brightness(1.15) contrast(1.25) saturate(1.4) sepia(0.15)',
    swatchColor: '#84cc16',
    tintColor: '#166534',
    tintOpacity: 0.1,
  },
  {
    id: 'bw' as any,
    category: 'Retro',
    label: 'Vintage B&W',
    css: 'grayscale(1) contrast(1.2)',
    swatchColor: '#27272a',
  },
  {
    id: 'yellow' as any,
    category: 'Vibe',
    label: 'Amapiano',
    css: 'sepia(0.6) saturate(2) hue-rotate(10deg) brightness(1.1)',
    swatchColor: '#F59E0B',
  },
  {
    id: 'headlights' as any,
    category: 'Retro',
    label: 'Headlights',
    css: 'grayscale(1) brightness(1.2) contrast(1.2)',
    swatchColor: '#E2E8F0',
  },
  {
    id: 'red_eyes' as any,
    category: 'Vibe',
    label: 'Red Eyes',
    css: 'sepia(1) hue-rotate(-50deg) saturate(3) contrast(1.3)',
    swatchColor: '#FE2C55',
  },
  {
    id: 'black_white' as any,
    category: 'Retro',
    label: 'Black & White',
    css: 'grayscale(1) contrast(1.25)',
    swatchColor: '#000000',
  },
  {
    id: 'beauty_face' as any,
    category: 'Portrait',
    label: 'Beauty',
    css: 'brightness(1.15) contrast(0.9) saturate(1.1)',
    swatchColor: '#F472B6',
  },
  {
    id: 'forever_young' as any,
    category: 'Portrait',
    label: 'Forever Young',
    css: 'brightness(1.2) saturate(1.45) contrast(1.08) sepia(0.12)',
    swatchColor: '#FACE15',
  },
  {
    id: 'aminu_dantori' as any,
    category: 'Vibe',
    label: 'Aminu dantori',
    css: 'saturate(1.3) contrast(1.1) brightness(1.1) hue-rotate(5deg)',
    swatchColor: '#FE2C55',
  },
];

export function getFilterDef(filter?: VideoFilterId): CameraFilterDef | undefined {
  if (!filter || filter === 'none') return undefined;
  return CAMERA_FILTERS.find((f) => f.id === filter);
}

export function computeCombinedVideoFilterCss(
  filter?: VideoFilterId,
  beauty?: boolean,
  beautify?: BeautifySettings
): string {
  const fDef = getFilterDef(filter);
  const parts: string[] = [];
  if (fDef?.css) parts.push(fDef.css);

  if (beauty || beautify) {
    const smooth = beautify?.smoothSkin ?? (beauty ? 65 : 0);
    const whiten = beautify?.whiten ?? (beauty ? 50 : 0);
    if (smooth > 0 || whiten > 0) {
      const b = 1 + (whiten / 100) * 0.16;
      const c = 1 - (smooth / 100) * 0.08;
      const s = 1 + (smooth / 100) * 0.1;
      parts.push(`brightness(${b.toFixed(2)}) contrast(${c.toFixed(2)}) saturate(${s.toFixed(2)})`);
    }
  }
  return parts.join(' ').trim() || 'none';
}

export type EffectLibraryCategory =
  | 'Trending'
  | 'Games'
  | 'AI'
  | 'Face'
  | 'Animal'
  | 'Funny'
  | 'Beauty'
  | 'New'
  | 'Green Screen'
  | '3D';

export const EFFECT_CATEGORIES: EffectLibraryCategory[] = [
  'Trending',
  'Games',
  'AI',
  'Face',
  'Animal',
  'Funny',
  'Beauty',
  'New',
  'Green Screen',
  '3D',
];

export interface CameraEffectDef {
  id: VideoEffectId;
  uid?: string;
  category: EffectLibraryCategory;
  label: string;
  emoji: string;
  accent: string;
  isVipOnly?: boolean;
  soundId?: string;
  soundQuery?: string;
  filterPreset?: VideoFilterId;
  faceImg?: string;
  isUserCreated?: boolean;
  customEffect?: CustomEffectOverlay;
}

export const PORTRAIT_FACES = [
  'https://randomuser.me/api/portraits/women/65.jpg',
  'https://randomuser.me/api/portraits/women/44.jpg',
  'https://randomuser.me/api/portraits/men/45.jpg',
  'https://randomuser.me/api/portraits/women/68.jpg',
  'https://randomuser.me/api/portraits/women/33.jpg',
  'https://randomuser.me/api/portraits/women/22.jpg',
  'https://randomuser.me/api/portraits/men/32.jpg',
  'https://randomuser.me/api/portraits/women/17.jpg',
  'https://randomuser.me/api/portraits/women/43.jpg',
  'https://randomuser.me/api/portraits/men/64.jpg',
  'https://randomuser.me/api/portraits/men/29.jpg',
  'https://randomuser.me/api/portraits/women/76.jpg',
  'https://randomuser.me/api/portraits/men/36.jpg',
  'https://randomuser.me/api/portraits/women/55.jpg',
  'https://randomuser.me/api/portraits/women/12.jpg',
  'https://randomuser.me/api/portraits/women/28.jpg',
  'https://randomuser.me/api/portraits/men/22.jpg',
  'https://randomuser.me/api/portraits/men/52.jpg',
  'https://randomuser.me/api/portraits/women/50.jpg',
  'https://randomuser.me/api/portraits/men/18.jpg',
];

export const CUSTOM_EFFECT_EMOJI_POOL = [
  '👑', '🔥', '💖', '🦋', '⚡', '🕶️', '🌹', '✨', '💎', '🎧', '🌸', '😜', '🦁', '🌟', '🌈', '💋', '🎭', '❤️',
];

export const CUSTOM_EFFECT_GLOW_COLORS: Array<{ id: string; label: string; hex: string }> = [
  { id: 'none', label: 'Bila Mwanga', hex: 'none' },
  { id: 'tiktok_pink', label: 'TikTok Red', hex: '#FE2C55' },
  { id: 'tiktok_cyan', label: 'Neon Cyan', hex: '#25F4EE' },
  { id: 'gold', label: 'Dhahabu', hex: '#FACE15' },
  { id: 'purple', label: 'Purple', hex: '#8B5CF6' },
  { id: 'emerald', label: 'Kijani', hex: '#10B981' },
  { id: 'pink', label: 'Pink', hex: '#EC4899' },
];

export const CUSTOM_EFFECT_PLACEMENTS: Array<{ id: CustomEffectPlacement; label: string }> = [
  { id: 'crown', label: 'Juu ya Kichwa' },
  { id: 'eyes', label: 'Machoni' },
  { id: 'cheeks', label: 'Mashavuni' },
  { id: 'lips', label: 'Mdomoni' },
  { id: 'frame', label: 'Kona Zote' },
  { id: 'floating', label: 'Zinazoruka' },
];

export function customEffectToCameraDef(ce: CustomEffectOverlay): CameraEffectDef {
  return {
    id: ce.baseEffect,
    uid: ce.uid,
    category: ce.category,
    label: ce.label,
    emoji: ce.emoji,
    accent: ce.glowColor && ce.glowColor !== 'none' ? ce.glowColor : '#FE2C55',
    soundId: ce.soundId,
    soundQuery: ce.soundTitle || ce.label,
    filterPreset: ce.filterPreset,
    faceImg: ce.faceImg || PORTRAIT_FACES[0],
    isUserCreated: true,
    customEffect: ce,
  };
}

const EFFECT_SOUND_POOL = [
  'Gut Genug',
  'TRY-DRILL',
  'Golden Rooftop',
  'Modern Art',
  'Aminu',
  'Zavyre',
  'Zaluvia',
  'Penzi',
  'Forever Young',
  'My Own Story',
  'Life Used',
  'mchumba',
  'Dont Give up',
];

export const SUPERSTAR_ARTIST_QUERIES = [
  'Diamond Platnumz',
  'Zuchu Sukari',
  'Nandy Ninogeshe',
  'Taylor Swift',
  'Chris Brown',
  'Harmonize Single Again',
  'Rayvanny',
];

const CORE_EFFECTS: CameraEffectDef[] = [
  { id: 'artist_diamond', uid: 'ef_star_diamond', category: 'Trending', label: 'Diamond Effect', emoji: '🦁', accent: '#FACE15', soundQuery: 'Diamond Platnumz', filterPreset: 'golden', faceImg: 'https://randomuser.me/api/portraits/men/45.jpg' },
  { id: 'artist_zuchu', uid: 'ef_star_zuchu', category: 'Trending', label: 'Zuchu Effect', emoji: '💖', accent: '#EC4899', soundQuery: 'Zuchu Sukari', filterPreset: 'pink', faceImg: 'https://randomuser.me/api/portraits/women/65.jpg' },
  { id: 'artist_nandi', uid: 'ef_star_nandi', category: 'Trending', label: 'Nandi Effect', emoji: '👑', accent: '#FACE15', soundQuery: 'Nandy Ninogeshe', filterPreset: 'golden', faceImg: 'https://randomuser.me/api/portraits/women/44.jpg' },
  { id: 'artist_taylor', uid: 'ef_star_taylor', category: 'Trending', label: 'Taylor Effect', emoji: '⭐', accent: '#F472B6', soundQuery: 'Taylor Swift', filterPreset: 'glow', faceImg: 'https://randomuser.me/api/portraits/women/68.jpg' },
  { id: 'artist_chris_brown', uid: 'ef_star_chris_brown', category: 'Trending', label: 'Chris Brown Effect', emoji: '🧢', accent: '#3B82F6', soundQuery: 'Chris Brown', filterPreset: 'vivid', faceImg: 'https://randomuser.me/api/portraits/men/32.jpg' },
  { id: 'artist_harmonize', uid: 'ef_star_harmonize', category: 'Trending', label: 'Harmonize Effect', emoji: '🦅', accent: '#22C55E', soundQuery: 'Harmonize Single Again', filterPreset: 'sunny', faceImg: 'https://randomuser.me/api/portraits/men/64.jpg' },
  { id: 'artist_rayvanny', uid: 'ef_star_rayvanny', category: 'Trending', label: 'Rayvanny Effect', emoji: '🕶️', accent: '#2563EB', soundQuery: 'Rayvanny', filterPreset: 'blue', faceImg: 'https://randomuser.me/api/portraits/men/29.jpg' },
  { id: 'rainbow', uid: 'ef_001', category: 'Trending', label: 'Uso wa Rangi', emoji: '🌈', accent: '#8B5CF6', soundQuery: 'Gut Genug', filterPreset: 'neon' },
  { id: 'laughing_lips', uid: 'ef_002', category: 'Trending', label: 'Mdomo Tabasamu', emoji: '😁', accent: '#F59E0B', soundQuery: 'TRY-DRILL', filterPreset: 'sunny' },
  { id: 'face_hearts', uid: 'ef_003', category: 'Trending', label: "Moyo Unaong'aa", emoji: '💖', accent: '#FE2C55', soundQuery: 'Penzi', filterPreset: 'pink' },
  { id: 'game_car', uid: 'ef_004', category: 'Trending', label: 'Gari Turbo', emoji: '🏎️', accent: '#EF4444', soundQuery: 'TRY-DRILL', filterPreset: 'vivid' },
  { id: 'ai_portrait', uid: 'ef_005', category: 'Trending', label: 'AI Portrait', emoji: '🤖', accent: '#25F4EE', soundQuery: 'Gut Genug', filterPreset: 'cyber' },
  { id: 'mti', uid: 'ef_006', category: 'Trending', label: 'Mti wa Kijani', emoji: '🌳', accent: '#22C55E', soundQuery: 'Zaluvia', filterPreset: 'green' },
  { id: 'face_sunglasses', uid: 'ef_007', category: 'Trending', label: 'Miwani ya Jua', emoji: '🕶️', accent: '#18181B', soundQuery: 'Aminu', filterPreset: 'cinema' },
  { id: 'hat', uid: 'ef_008', category: 'Trending', label: 'Kofia Mtindo', emoji: '🧢', accent: '#3B82F6', soundQuery: 'Golden Rooftop', filterPreset: 'natural' },
  { id: 'big_lips', uid: 'ef_009', category: 'Trending', label: 'Midomo Mikubwa', emoji: '💋', accent: '#FE2C55', soundQuery: 'Gut Genug', filterPreset: 'vivid' },
  { id: 'funny_lips', uid: 'ef_010', category: 'Trending', label: 'Midomo ya Ajabu', emoji: '👄', accent: '#EC4899', soundQuery: 'mchumba', filterPreset: 'funny_face' },
  { id: 'flowers', uid: 'ef_011', category: 'Trending', label: 'Maua & Rose', emoji: '🌹', accent: '#F472B6', soundQuery: 'Forever Young', filterPreset: 'sweet' },
  { id: 'sparkle', uid: 'ef_012', category: 'Trending', label: 'Nyota Halo', emoji: '⭐', accent: '#FACE15', soundQuery: 'Modern Art', filterPreset: 'glow' },
  { id: 'gari', uid: 'ef_013', category: 'Trending', label: 'Gari Drift', emoji: '🏁', accent: '#EF4444', soundQuery: 'TRY-DRILL', filterPreset: 'vivid' },
  { id: 'ai_cyber', uid: 'ef_014', category: 'Trending', label: 'AI Cyber Face', emoji: '🧬', accent: '#A855F7', soundQuery: 'Zavyre', filterPreset: 'neon' },
  { id: 'animal_cat', uid: 'ef_015', category: 'Trending', label: 'Uso wa Paka', emoji: '🐱', accent: '#FB923C', soundQuery: 'Penzi', filterPreset: 'sweet' },
  { id: 'animal_dog', uid: 'ef_016', category: 'Trending', label: 'Uso wa Mbwa', emoji: '🐶', accent: '#F59E0B', soundQuery: 'My Own Story', filterPreset: 'warm' },
  { id: 'animal_bunny', uid: 'ef_017', category: 'Trending', label: 'Uso wa Sungura', emoji: '🐰', accent: '#F472B6', soundQuery: 'Forever Young', filterPreset: 'soft' },
  { id: 'big_eyes', uid: 'ef_018', category: 'Trending', label: 'Macho Makubwa', emoji: '👀', accent: '#25F4EE', soundQuery: 'Life Used', filterPreset: 'bright' },
  { id: 'neon', uid: 'ef_019', category: 'Trending', label: 'Uso wa Blue', emoji: '💙', accent: '#3B82F6', soundQuery: 'Gut Genug', filterPreset: 'blue' },
  { id: 'blur_bg', uid: 'ef_020', category: 'Trending', label: 'Uso wa Pink', emoji: '🌷', accent: '#EC4899', soundQuery: 'Penzi', filterPreset: 'pink' },
  { id: 'vhs', uid: 'ef_021', category: 'Trending', label: 'Black & White', emoji: '🎞️', accent: '#27272A', soundQuery: 'My Own Story', filterPreset: 'black_white' },
  { id: 'glitch', uid: 'ef_022', category: 'Trending', label: 'Glitch RGB', emoji: '📺', accent: '#FE2C55', soundQuery: 'TRY-DRILL', filterPreset: 'cyber' },
  { id: 'small_face', uid: 'ef_023', category: 'Trending', label: 'Uso Mdogo', emoji: '🥰', accent: '#F472B6', soundQuery: 'Forever Young', filterPreset: 'smooth' },
  { id: 'long_face', uid: 'ef_024', category: 'Trending', label: 'Uso Mrefu', emoji: '📏', accent: '#8B5CF6', soundQuery: 'Zaluvia', filterPreset: 'cyber' },
  { id: 'colorful_hair', uid: 'ef_025', category: 'Trending', label: 'Nywele za Rangi', emoji: '🎨', accent: '#EC4899', soundQuery: 'Golden Rooftop', filterPreset: 'vivid' },
  { id: 'game_car', uid: 'ef_026', category: 'Games', label: 'Gari Game Race', emoji: '🏎️', accent: '#EF4444', soundQuery: 'TRY-DRILL', filterPreset: 'vivid' },
  { id: 'game_blink', uid: 'ef_027', category: 'Games', label: 'Blink Challenge', emoji: '👀', accent: '#25F4EE', soundQuery: 'Gut Genug', filterPreset: 'natural' },
  { id: 'game_wheel', uid: 'ef_028', category: 'Games', label: 'Spin Wheel', emoji: '🎡', accent: '#F59E0B', soundQuery: 'Modern Art', filterPreset: 'sunny' },
  { id: 'game_catch', uid: 'ef_029', category: 'Games', label: 'Face Catch', emoji: '🎯', accent: '#FE2C55', soundQuery: 'Zavyre', filterPreset: 'vivid' },
  { id: 'game_quiz', uid: 'ef_030', category: 'Games', label: 'Emoji Quiz', emoji: '🧩', accent: '#8B5CF6', soundQuery: 'Life Used', filterPreset: 'bright' },
  { id: 'game_smile', uid: 'ef_031', category: 'Games', label: 'Smile Meter', emoji: '😁', accent: '#10B981', soundQuery: 'mchumba', filterPreset: 'glow' },
  { id: 'game_dance', uid: 'ef_032', category: 'Games', label: 'Beat Hit Dance', emoji: '🕺', accent: '#EC4899', soundQuery: 'Dont Give up', filterPreset: 'neon' },
  { id: 'ai_portrait', uid: 'ef_033', category: 'AI', label: 'AI Manga Glow', emoji: '🤖', accent: '#25F4EE', soundQuery: 'Gut Genug', filterPreset: 'cyber' },
  { id: 'ai_cyber', uid: 'ef_034', category: 'AI', label: 'AI Neon Clone', emoji: '🧬', accent: '#A855F7', soundQuery: 'TRY-DRILL', filterPreset: 'neon' },
  { id: 'mirror', uid: 'ef_035', category: 'Funny', label: 'Split Mirror', emoji: '🪞', accent: '#06B6D4', soundQuery: 'Zaluvia', filterPreset: 'vivid' },
  { id: 'fisheye', uid: 'ef_036', category: 'Funny', label: 'Bubble Lens', emoji: '🫧', accent: '#3B82F6', soundQuery: 'Life Used', filterPreset: 'bright' },
  { id: 'greenscreen_city', uid: 'ef_037', category: 'Green Screen', label: 'Neon City BG', emoji: '🌆', accent: '#10B981', soundQuery: 'Modern Art', filterPreset: 'vivid' },
  { id: 'greenscreen_space', uid: 'ef_038', category: 'Green Screen', label: 'Galaxy Space', emoji: '🪐', accent: '#6366F1', soundQuery: 'Zavyre', filterPreset: 'cyber' },
  { id: 'three_d_prism', uid: 'ef_039', category: '3D', label: '3D Frame', emoji: '🧊', accent: '#0EA5E9', soundQuery: 'TRY-DRILL', filterPreset: 'neon' },
  { id: 'three_d_holo', uid: 'ef_040', category: '3D', label: 'Hologram 3D', emoji: '🔮', accent: '#A855F7', soundQuery: 'Gut Genug', filterPreset: 'cyber' },
  { id: 'disco', uid: 'ef_041', category: 'New', label: 'Disco Pulse', emoji: '🪩', accent: '#EC4899', soundQuery: 'Golden Rooftop', filterPreset: 'pink' },
];

const THEME_ADJECTIVES = [
  'TikTok', 'Neon', 'Golden', 'Glow', 'Ultra', 'Bongo', 'Turbo', 'Crystal',
  'Dreamy', 'Magic', 'Holo', 'VIP', 'Star', 'Cyber', 'Royal', 'Retro',
];

const EFFECT_TEMPLATES: Array<{
  id: VideoEffectId;
  label: string;
  emoji: string;
  accent: string;
  filterPreset: VideoFilterId;
  cat: EffectLibraryCategory;
}> = [
  { id: 'rainbow', label: 'Uso wa Rangi', emoji: '🌈', accent: '#8B5CF6', filterPreset: 'neon', cat: 'Face' },
  { id: 'big_lips', label: 'Mdomo Mkubwa', emoji: '💋', accent: '#FE2C55', filterPreset: 'vivid', cat: 'Face' },
  { id: 'laughing_lips', label: 'Mdomo Tabasamu', emoji: '😁', accent: '#F59E0B', filterPreset: 'sunny', cat: 'Funny' },
  { id: 'face_hearts', label: 'Moyo', emoji: '💖', accent: '#FE2C55', filterPreset: 'pink', cat: 'Beauty' },
  { id: 'gari', label: 'Gari', emoji: '🏎️', accent: '#EF4444', filterPreset: 'vivid', cat: 'New' },
  { id: 'game_car', label: 'Gari Game', emoji: '🏁', accent: '#EF4444', filterPreset: 'vivid', cat: 'Games' },
  { id: 'ai_portrait', label: 'AI Portrait', emoji: '🤖', accent: '#25F4EE', filterPreset: 'cyber', cat: 'AI' },
  { id: 'ai_cyber', label: 'AI Future', emoji: '🧬', accent: '#A855F7', filterPreset: 'neon', cat: 'AI' },
  { id: 'mti', label: 'Mti', emoji: '🌳', accent: '#22C55E', filterPreset: 'green', cat: 'Green Screen' },
  { id: 'face_sunglasses', label: 'Miwani', emoji: '🕶️', accent: '#18181B', filterPreset: 'cinema', cat: 'Face' },
  { id: 'hat', label: 'Kofia', emoji: '🧢', accent: '#3B82F6', filterPreset: 'natural', cat: 'Face' },
  { id: 'flowers', label: 'Maua Rose', emoji: '🌹', accent: '#F472B6', filterPreset: 'sweet', cat: 'Beauty' },
  { id: 'sparkle', label: 'Nyota', emoji: '⭐', accent: '#FACE15', filterPreset: 'glow', cat: 'Beauty' },
  { id: 'animal_cat', label: 'Paka', emoji: '🐱', accent: '#FB923C', filterPreset: 'sweet', cat: 'Animal' },
  { id: 'animal_dog', label: 'Mbwa', emoji: '🐶', accent: '#F59E0B', filterPreset: 'warm', cat: 'Animal' },
  { id: 'animal_bunny', label: 'Sungura', emoji: '🐰', accent: '#F472B6', filterPreset: 'soft', cat: 'Animal' },
  { id: 'game_blink', label: 'Blink Game', emoji: '👁️', accent: '#25F4EE', filterPreset: 'bright', cat: 'Games' },
  { id: 'game_wheel', label: 'Wheel Game', emoji: '🎡', accent: '#F59E0B', filterPreset: 'golden', cat: 'Games' },
  { id: 'three_d_holo', label: '3D Holo', emoji: '🔮', accent: '#A855F7', filterPreset: 'cyber', cat: '3D' },
  { id: 'colorful_hair', label: 'Nywele Rangi', emoji: '🎨', accent: '#EC4899', filterPreset: 'vivid', cat: 'Face' },
];

function generateCatalogEffects(totalCount = 120): CameraEffectDef[] {
  const list: CameraEffectDef[] = CORE_EFFECTS.map((item, idx) => ({
    ...item,
    faceImg: item.faceImg || PORTRAIT_FACES[idx % PORTRAIT_FACES.length],
  }));

  let seq = 0;
  while (list.length < totalCount) {
    const tpl = EFFECT_TEMPLATES[seq % EFFECT_TEMPLATES.length];
    const adj = THEME_ADJECTIVES[Math.floor(seq / EFFECT_TEMPLATES.length) % THEME_ADJECTIVES.length];
    const num = list.length + 1;
    const category: EffectLibraryCategory =
      num % 5 === 0 ? 'Games' : num % 3 === 0 ? 'Trending' : tpl.cat;
    list.push({
      id: tpl.id,
      uid: `ef_gen_${num}`,
      category,
      label: `${adj} ${tpl.label}`,
      emoji: tpl.emoji,
      accent: tpl.accent,
      soundQuery: EFFECT_SOUND_POOL[num % EFFECT_SOUND_POOL.length],
      filterPreset: tpl.filterPreset,
      faceImg: PORTRAIT_FACES[num % PORTRAIT_FACES.length],
    });
    seq += 1;
  }
  return list;
}

export const CAMERA_EFFECTS: CameraEffectDef[] = generateCatalogEffects(128);

export function getInfiniteEffectsForTab(
  tab: EffectLibraryCategory,
  visibleCount: number,
  customEffects: CameraEffectDef[] = []
): CameraEffectDef[] {
  // Custom effects ALWAYS appear immediately in Trending (and also in their chosen category)
  const pool =
    tab === 'Trending'
      ? [...customEffects, ...CAMERA_EFFECTS]
      : [...customEffects.filter((ef) => ef.category === tab), ...CAMERA_EFFECTS.filter((ef) => ef.category === tab)];
  const source = pool.length > 0 ? pool : CAMERA_EFFECTS;
  const result: CameraEffectDef[] = [];
  for (let i = 0; i < visibleCount; i += 1) {
    const base = source[i % source.length];
    const loopPass = Math.floor(i / source.length);
    if (loopPass === 0) {
      result.push(base);
    } else {
      const adj = THEME_ADJECTIVES[(i + loopPass) % THEME_ADJECTIVES.length];
      result.push({
        ...base,
        uid: `${base.uid || base.id}_p${loopPass}_${i}`,
        label: `${base.label} ${adj}`,
        faceImg: PORTRAIT_FACES[(i + 3) % PORTRAIT_FACES.length],
        soundQuery: EFFECT_SOUND_POOL[(i + loopPass) % EFFECT_SOUND_POOL.length],
      });
    }
  }
  return result;
}

export function computeEffectTransform(effect?: VideoEffectId, isMirrored = false): string {
  const parts: string[] = [];
  if (isMirrored) parts.push('scaleX(-1)');
  if (effect === 'long_face') {
    parts.push('scaleX(0.84) scaleY(1.22)');
  } else if (effect === 'small_face') {
    parts.push('scale(0.9)');
  } else if (effect === 'big_eyes') {
    parts.push('scale(1.06)');
  }
  return parts.join(' ') || 'none';
}

export const EffectVisualOverlay: React.FC<{
  filter?: VideoFilterId;
  effect?: VideoEffectId;
  customEffect?: CustomEffectOverlay;
}> = ({ filter, effect, customEffect }) => {
  const fDef = getFilterDef(filter);
  const customGlow = customEffect?.glowColor && customEffect.glowColor !== 'none' ? customEffect.glowColor : undefined;
  return (
    <>
      {/* Filter color tint overlay */}
      {fDef?.tintColor && (
        <div
          className="absolute inset-0 pointer-events-none mix-blend-color"
          style={{
            backgroundColor: fDef.tintColor,
            opacity: fDef.tintOpacity ?? 0.16,
          }}
        />
      )}

      {/* Visual Effect Overlays */}
      {effect === 'neon' && (
        <div className="absolute inset-0 pointer-events-none ring-4 ring-inset ring-[#25F4EE]/60 shadow-[inset_0_0_64px_rgba(254,44,85,0.38)]" />
      )}
      {effect === 'vhs' && (
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 1px, transparent 1px, transparent 4px)',
          }}
        />
      )}
      {effect === 'mirror' && (
        <div className="absolute inset-y-0 left-1/2 w-[2px] bg-white/50 shadow-[0_0_12px_rgba(255,255,255,0.8)] pointer-events-none" />
      )}
      {effect === 'glitch' && (
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-[#25F4EE]/20 via-transparent to-[#FE2C55]/25 mix-blend-screen" />
      )}
      {effect === 'sparkle' && (
        <>
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_25%_25%,rgba(255,255,255,0.34),transparent_34%),radial-gradient(circle_at_75%_65%,rgba(250,204,21,0.28),transparent_40%)]" />
          <div className="absolute inset-x-0 top-16 flex justify-center gap-6 text-3xl pointer-events-none drop-shadow-xl animate-pulse">
            <span>⭐</span>
            <span>✨</span>
            <span>🌟</span>
          </div>
          <div className="absolute bottom-64 left-8 text-3xl pointer-events-none drop-shadow-xl animate-bounce">
            ✨
          </div>
        </>
      )}
      {effect === 'disco' && (
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_20%_20%,rgba(236,72,153,0.26),transparent_40%),radial-gradient(circle_at_80%_75%,rgba(37,244,238,0.24),transparent_40%)] animate-pulse" />
      )}
      {effect === 'rainbow' && (
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-rose-500/30 via-amber-300/20 to-cyan-400/35 mix-blend-screen ring-4 ring-inset ring-pink-400/40" />
      )}
      {effect === 'fisheye' && (
        <div className="absolute inset-0 pointer-events-none rounded-[28%] ring-[22px] ring-black/45 shadow-[inset_0_0_45px_rgba(0,0,0,0.6)]" />
      )}
      {effect === 'blur_bg' && (
        <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_90px_rgba(244,114,182,0.45)] bg-rose-200/10" />
      )}
      {effect === 'mti' && (
        <>
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-emerald-900/35 via-transparent to-emerald-500/20 ring-4 ring-inset ring-emerald-400/35" />
          <div className="absolute top-16 left-4 text-4xl pointer-events-none drop-shadow-lg animate-pulse">🌿</div>
          <div className="absolute top-20 right-16 text-4xl pointer-events-none drop-shadow-lg">🌳</div>
          <div className="absolute bottom-64 left-6 text-3xl pointer-events-none drop-shadow-lg">🍃</div>
        </>
      )}
      {effect === 'greenscreen_city' && (
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-emerald-500/25 via-transparent to-cyan-500/20 ring-2 ring-inset ring-emerald-400/50" />
      )}
      {effect === 'greenscreen_space' && (
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_30%,rgba(99,102,241,0.32),transparent_65%)]" />
      )}
      {effect === 'face_hearts' && (
        <>
          <div className="absolute inset-0 pointer-events-none bg-rose-500/15 ring-4 ring-inset ring-rose-400/40" />
          <div className="absolute inset-x-0 top-20 flex justify-center gap-6 text-3xl pointer-events-none drop-shadow-xl animate-bounce">
            <span>💖</span>
            <span>❤️</span>
            <span>💕</span>
          </div>
          <div className="absolute bottom-64 right-16 text-3xl pointer-events-none drop-shadow-lg animate-pulse">💗</div>
        </>
      )}
      {effect === 'face_sunglasses' && (
        <div className="absolute inset-x-0 top-[35%] flex justify-center pointer-events-none">
          <span className="text-7xl sm:text-8xl drop-shadow-2xl select-none">🕶️</span>
        </div>
      )}
      {effect === 'hat' && (
        <div className="absolute inset-x-0 top-[14%] flex justify-center pointer-events-none">
          <span className="text-7xl sm:text-8xl drop-shadow-2xl select-none">🧢</span>
        </div>
      )}
      {effect === 'colorful_hair' && (
        <>
          <div
            className="absolute inset-x-0 top-0 h-[44%] pointer-events-none mix-blend-color opacity-80"
            style={{
              background:
                'linear-gradient(90deg, #ff2d55 0%, #ff9500 25%, #34c759 50%, #00c7be 75%, #af52de 100%)',
            }}
          />
          <div className="absolute inset-x-0 top-16 flex justify-center gap-4 text-2xl pointer-events-none drop-shadow">
            <span>🌈</span>
            <span>✨</span>
          </div>
        </>
      )}
      {effect === 'big_lips' && (
        <div className="absolute inset-x-0 top-[53%] flex justify-center pointer-events-none">
          <span className="text-6xl sm:text-7xl scale-x-125 drop-shadow-2xl select-none animate-pulse">💋</span>
        </div>
      )}
      {effect === 'funny_lips' && (
        <div className="absolute inset-x-0 top-[52%] flex flex-col items-center pointer-events-none">
          <span className="text-6xl sm:text-7xl scale-x-150 -rotate-3 drop-shadow-2xl select-none">👄</span>
          <span className="text-2xl -mt-3">😜</span>
        </div>
      )}
      {effect === 'laughing_lips' && (
        <>
          <div className="absolute inset-x-0 top-[52%] flex justify-center gap-3 items-center pointer-events-none">
            <span className="text-3xl animate-bounce">😆</span>
            <span className="text-6xl scale-125 drop-shadow-2xl select-none">😁</span>
            <span className="text-3xl animate-bounce">😂</span>
          </div>
          <div className="absolute inset-0 pointer-events-none bg-amber-300/10" />
        </>
      )}
      {effect === 'big_eyes' && (
        <div className="absolute inset-x-0 top-[36%] flex justify-center gap-6 pointer-events-none">
          <span className="text-5xl drop-shadow-2xl animate-pulse">👁️</span>
          <span className="text-5xl drop-shadow-2xl animate-pulse">👁️</span>
        </div>
      )}
      {effect === 'small_face' && (
        <div className="absolute inset-0 pointer-events-none ring-[14px] ring-inset ring-black/25 shadow-[inset_0_0_70px_rgba(244,114,182,0.3)]" />
      )}
      {effect === 'long_face' && (
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-purple-500/15 via-transparent to-cyan-500/15" />
      )}
      {effect === 'animal_dog' && (
        <>
          <div className="absolute inset-x-0 top-[20%] flex justify-center gap-24 text-5xl pointer-events-none drop-shadow-xl">
            <span className="-rotate-12">🐶</span>
            <span className="rotate-12 scale-x-[-1]">🐶</span>
          </div>
          <div className="absolute inset-x-0 top-[48%] flex flex-col items-center pointer-events-none">
            <span className="text-4xl drop-shadow-xl">🐽</span>
            <span className="text-3xl -mt-2 animate-bounce">👅</span>
          </div>
        </>
      )}
      {effect === 'animal_cat' && (
        <>
          <div className="absolute inset-x-0 top-[18%] flex justify-center gap-24 text-5xl pointer-events-none drop-shadow-xl">
            <span>🐱</span>
          </div>
          <div className="absolute inset-x-0 top-[46%] flex justify-center items-center gap-3 text-xl pointer-events-none drop-shadow">
            <span className="text-white/90 font-bold tracking-widest">彡</span>
            <span className="text-3xl">🩷</span>
            <span className="text-white/90 font-bold tracking-widest">ミ</span>
          </div>
        </>
      )}
      {effect === 'animal_bunny' && (
        <>
          <div className="absolute inset-x-0 top-[15%] flex justify-center gap-10 text-6xl pointer-events-none drop-shadow-xl">
            <span>🐰</span>
          </div>
          <div className="absolute inset-x-0 top-[47%] flex justify-center items-center gap-3 text-xl pointer-events-none drop-shadow">
            <span className="text-pink-200 font-bold">═</span>
            <span className="text-2xl">🩷</span>
            <span className="text-pink-200 font-bold">═</span>
          </div>
        </>
      )}
      {effect === 'three_d_prism' && (
        <div className="absolute inset-6 pointer-events-none border-2 border-[#25F4EE]/60 shadow-[6px_6px_0_rgba(254,44,85,0.55)] rounded-2xl" />
      )}
      {effect === 'three_d_holo' && (
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-purple-500/20 via-cyan-400/15 to-pink-500/20 ring-2 ring-inset ring-purple-400/50" />
      )}
      {effect === 'flowers' && (
        <>
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-pink-400/15 via-transparent to-rose-400/20" />
          <div className="absolute inset-x-0 top-[15%] flex justify-center gap-3 text-4xl pointer-events-none drop-shadow-2xl">
            <span className="-rotate-12">🌸</span>
            <span>🌺</span>
            <span>🌻</span>
            <span className="rotate-12">🌷</span>
          </div>
          <div className="absolute bottom-64 right-6 text-3xl pointer-events-none drop-shadow-xl animate-pulse">
            🌼
          </div>
        </>
      )}
      {effect === 'gari' && (
        <>
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-red-900/35 via-transparent to-amber-500/15 ring-4 ring-inset ring-red-500/45" />
          <div className="absolute top-20 inset-x-0 flex justify-center pointer-events-none">
            <span className="px-3 py-1 rounded-full bg-black/75 border border-red-400/50 text-xs font-extrabold text-white tracking-wider">
              🏎️ 240 KM/H TURBO
            </span>
          </div>
          <div className="absolute bottom-60 inset-x-6 flex justify-between items-center pointer-events-none">
            <span className="text-5xl drop-shadow-2xl animate-bounce">🏎️</span>
            <span className="text-4xl drop-shadow-2xl">💨</span>
          </div>
        </>
      )}
      {effect === 'game_car' && (
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between pt-20 pb-64">
          <div className="px-4 py-2 rounded-2xl bg-black/80 backdrop-blur-md border border-red-500/70 text-center shadow-2xl">
            <p className="text-xs font-extrabold text-[#FACE15] uppercase tracking-wider">
              🏁 MCHEZO WA GARI · LAP 1 · 180 KM/H
            </p>
          </div>
          <div className="w-full px-8 flex justify-between items-center text-4xl drop-shadow-2xl">
            <span>🚧</span>
            <span className="text-5xl animate-bounce">🏎️</span>
            <span>🏆</span>
          </div>
        </div>
      )}
      {(effect === 'game_blink' ||
        effect === 'game_wheel' ||
        effect === 'game_catch' ||
        effect === 'game_quiz' ||
        effect === 'game_smile' ||
        effect === 'game_dance') && (
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between pt-20 pb-64">
          <div className="px-4 py-2 rounded-2xl bg-black/75 backdrop-blur-md border border-[#25F4EE]/60 text-center shadow-2xl">
            <p className="text-xs font-extrabold text-[#25F4EE] uppercase tracking-wider">
              {effect === 'game_blink'
                ? '👀 BLINK CHALLENGE · SCORE 98'
                : effect === 'game_wheel'
                ? '🎡 SPIN THE WHEEL · JACKPOT!'
                : effect === 'game_catch'
                ? '🎯 FACE CATCH · COMBO x12'
                : effect === 'game_quiz'
                ? '🧩 EMOJI QUIZ · 100% MATCH'
                : effect === 'game_smile'
                ? '😁 SMILE METER · 100%'
                : '🕺 BEAT HIT · PERFECT!'}
            </p>
          </div>
          <div className="flex gap-5 text-4xl drop-shadow-2xl animate-bounce">
            {effect === 'game_blink' && (
              <>
                <span>👁️</span>
                <span>⚡</span>
                <span>👁️</span>
              </>
            )}
            {effect === 'game_wheel' && (
              <>
                <span>🎡</span>
                <span>🎁</span>
                <span>💎</span>
              </>
            )}
            {effect === 'game_catch' && (
              <>
                <span>🎯</span>
                <span>⭐</span>
                <span>🏆</span>
              </>
            )}
            {effect === 'game_quiz' && (
              <>
                <span>🦁</span>
                <span>➕</span>
                <span>👑</span>
              </>
            )}
            {effect === 'game_smile' && (
              <>
                <span>😄</span>
                <span>✨</span>
                <span>💖</span>
              </>
            )}
            {effect === 'game_dance' && (
              <>
                <span>💃</span>
                <span>🔥</span>
                <span>🕺</span>
              </>
            )}
          </div>
        </div>
      )}
      {effect === 'ai_portrait' && (
        <>
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-[#25F4EE]/20 via-transparent to-indigo-500/25 ring-2 ring-inset ring-[#25F4EE]/55" />
          <div className="absolute top-20 inset-x-0 flex justify-center pointer-events-none">
            <span className="px-3 py-1 rounded-full bg-black/75 border border-[#25F4EE]/60 text-[11px] font-extrabold text-[#25F4EE] tracking-wider">
              🤖 AI PORTRAIT ACTIVE
            </span>
          </div>
        </>
      )}
      {effect === 'ai_cyber' && (
        <>
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-purple-600/25 via-transparent to-cyan-400/25 ring-4 ring-inset ring-purple-400/50" />
          <div className="absolute top-20 inset-x-0 flex justify-center pointer-events-none">
            <span className="px-3 py-1 rounded-full bg-black/75 border border-purple-400/60 text-[11px] font-extrabold text-purple-200 tracking-wider">
              🧬 AI CYBER SCAN
            </span>
          </div>
        </>
      )}

      {/* 7 Superstar Artist Effects */}
      {effect === 'artist_diamond' && (
        <>
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at 50% 42%, rgba(250,204,21,0.28), rgba(245,158,11,0.16) 55%, rgba(0,0,0,0.25))',
              boxShadow: 'inset 0 0 68px rgba(250,204,21,0.75)',
            }}
          />
          <div className="absolute top-16 inset-x-0 flex justify-center pointer-events-none">
            <span className="px-4 py-1 rounded-full bg-black/75 border-2 border-[#FACE15] text-xs font-extrabold text-[#FACE15] tracking-wider shadow-xl">
              🦁 Simba ✨
            </span>
          </div>
          <div className="absolute inset-x-0 top-[34%] flex justify-center pointer-events-none">
            <span
              className="text-7xl sm:text-8xl select-none"
              style={{ filter: 'drop-shadow(0 0 18px #FACE15) sepia(1) saturate(4) brightness(1.15)' }}
            >
              🕶️
            </span>
          </div>
          <div className="absolute inset-x-10 bottom-60 flex justify-between text-2xl pointer-events-none animate-pulse">
            <span>✨</span>
            <span>💛</span>
          </div>
        </>
      )}

      {effect === 'artist_zuchu' && (
        <>
          <div
            className="absolute inset-x-0 top-0 h-[44%] pointer-events-none mix-blend-color opacity-80"
            style={{
              background: 'linear-gradient(180deg, #ff2d87 0%, #f472b6 65%, transparent 100%)',
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ boxShadow: 'inset 0 0 70px rgba(236,72,153,0.65)' }}
          />
          <div className="absolute top-16 inset-x-0 flex justify-center pointer-events-none">
            <span className="px-4 py-1 rounded-full bg-black/75 border-2 border-pink-400 text-xs font-extrabold text-pink-300 tracking-wider shadow-xl">
              🍬 Sukari 💖
            </span>
          </div>
          <div className="absolute inset-x-0 top-[24%] flex justify-center gap-4 text-3xl pointer-events-none drop-shadow-2xl">
            <span>🌸</span>
            <span className="text-4xl animate-pulse">💖</span>
            <span>🌺</span>
          </div>
          <div className="absolute inset-x-8 bottom-60 flex justify-between text-3xl pointer-events-none animate-bounce">
            <span>🌹</span>
            <span>💗</span>
          </div>
        </>
      )}

      {effect === 'artist_nandi' && (
        <>
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at 50% 45%, rgba(250,204,21,0.22), transparent 65%)',
              boxShadow: 'inset 0 0 64px rgba(250,204,21,0.65)',
            }}
          />
          <div className="absolute inset-x-0 top-[14%] flex justify-center pointer-events-none">
            <span className="text-7xl drop-shadow-[0_0_18px_rgba(250,204,21,0.9)] select-none animate-bounce">
              👑
            </span>
          </div>
          <div className="absolute inset-x-6 top-[28%] flex justify-between text-4xl pointer-events-none drop-shadow-2xl">
            <span className="-rotate-12">🌹</span>
            <span className="rotate-12">🌹</span>
          </div>
          <div className="absolute inset-x-8 bottom-60 flex justify-between text-3xl pointer-events-none">
            <span>❤️</span>
            <span>🌺</span>
          </div>
        </>
      )}

      {effect === 'artist_taylor' && (
        <>
          <div
            className="absolute inset-x-0 top-0 h-[42%] pointer-events-none mix-blend-soft-light opacity-85"
            style={{
              background: 'linear-gradient(180deg, #fde047 0%, #fef08a 65%, transparent 100%)',
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ boxShadow: 'inset 0 0 64px rgba(244,114,182,0.55)' }}
          />
          <div className="absolute inset-x-0 top-[35%] flex justify-center items-center gap-1 pointer-events-none">
            <span className="text-3xl animate-pulse drop-shadow-xl">⭐</span>
            <span className="text-7xl drop-shadow-2xl select-none">🕶️</span>
            <span className="text-3xl animate-pulse drop-shadow-xl">⭐</span>
          </div>
          <div className="absolute inset-x-10 bottom-60 flex justify-between text-3xl pointer-events-none animate-bounce">
            <span>🩷</span>
            <span>💖</span>
          </div>
        </>
      )}

      {effect === 'artist_chris_brown' && (
        <>
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(110deg, rgba(37,99,235,0.34) 0%, transparent 48%, rgba(254,44,85,0.34) 100%)',
              boxShadow: 'inset 0 0 60px rgba(37,99,235,0.55), inset -12px 0 55px rgba(254,44,85,0.55)',
            }}
          />
          <div className="absolute inset-x-0 top-[14%] flex justify-center pointer-events-none">
            <span className="text-7xl drop-shadow-2xl select-none">🧢</span>
          </div>
          <div className="absolute inset-x-0 top-[36%] flex justify-center pointer-events-none">
            <span className="text-7xl sm:text-8xl drop-shadow-2xl select-none">🕶️</span>
          </div>
        </>
      )}

      {effect === 'artist_harmonize' && (
        <>
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(135deg, rgba(34,197,94,0.28) 0%, transparent 50%, rgba(250,204,21,0.32) 100%)',
              boxShadow: 'inset 0 0 68px rgba(34,197,94,0.6), inset 0 0 28px rgba(250,204,21,0.65)',
            }}
          />
          <div className="absolute top-16 inset-x-0 flex justify-center pointer-events-none">
            <span className="px-4 py-1 rounded-full bg-black/80 border-2 border-[#22C55E] text-xs font-extrabold text-[#FACC15] tracking-wider shadow-xl">
              🦅 Konde ✨
            </span>
          </div>
          <div className="absolute inset-x-10 bottom-60 flex justify-between text-3xl pointer-events-none animate-pulse">
            <span>💚</span>
            <span>💛</span>
          </div>
        </>
      )}

      {effect === 'artist_rayvanny' && (
        <>
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at 50% 45%, rgba(37,99,235,0.28), rgba(14,165,233,0.18) 60%, rgba(0,0,0,0.25))',
              boxShadow: 'inset 0 0 70px rgba(37,99,235,0.75)',
            }}
          />
          <div className="absolute inset-x-0 top-[35%] flex justify-center pointer-events-none">
            <span className="text-7xl sm:text-8xl drop-shadow-[0_0_16px_rgba(59,130,246,0.9)] select-none">
              🕶️
            </span>
          </div>
          <div className="absolute inset-x-10 bottom-60 flex justify-between text-2xl pointer-events-none animate-pulse">
            <span>💙</span>
            <span>❄️</span>
          </div>
        </>
      )}

      {/* Custom User-Created Effect House Layer */}
      {customEffect && (
        <>
          {customGlow && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                boxShadow: `inset 0 0 70px ${customGlow}88, inset 0 0 18px ${customGlow}`,
              }}
            />
          )}
          {customEffect.tintColor && (
            <div
              className="absolute inset-0 pointer-events-none mix-blend-color opacity-25"
              style={{ backgroundColor: customEffect.tintColor }}
            />
          )}
          {customEffect.badgeText && (
            <div className="absolute top-16 inset-x-0 flex justify-center pointer-events-none">
              <span
                className="px-3.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-xs font-extrabold text-white tracking-wider shadow-xl border"
                style={{ borderColor: customGlow || 'rgba(255,255,255,0.4)' }}
              >
                {customEffect.emoji} {customEffect.badgeText}
              </span>
            </div>
          )}
          {customEffect.placement === 'crown' && (
            <div className="absolute inset-x-0 top-[14%] flex justify-center pointer-events-none">
              <span className="text-6xl sm:text-7xl drop-shadow-2xl select-none animate-bounce">
                {customEffect.emoji}
              </span>
            </div>
          )}
          {customEffect.placement === 'eyes' && (
            <div className="absolute inset-x-0 top-[35%] flex justify-center gap-7 pointer-events-none">
              <span className="text-5xl drop-shadow-2xl select-none">{customEffect.emoji}</span>
              <span className="text-5xl drop-shadow-2xl select-none">{customEffect.emoji}</span>
            </div>
          )}
          {customEffect.placement === 'cheeks' && (
            <div className="absolute inset-x-0 top-[47%] flex justify-center gap-24 pointer-events-none">
              <span className="text-4xl drop-shadow-2xl select-none -rotate-12">{customEffect.emoji}</span>
              <span className="text-4xl drop-shadow-2xl select-none rotate-12">{customEffect.emoji}</span>
            </div>
          )}
          {customEffect.placement === 'lips' && (
            <div className="absolute inset-x-0 top-[53%] flex justify-center pointer-events-none">
              <span className="text-6xl drop-shadow-2xl select-none animate-pulse">{customEffect.emoji}</span>
            </div>
          )}
          {customEffect.placement === 'frame' && (
            <>
              <span className="absolute top-16 left-4 text-4xl drop-shadow-xl pointer-events-none">{customEffect.emoji}</span>
              <span className="absolute top-16 right-4 text-4xl drop-shadow-xl pointer-events-none">{customEffect.emoji}</span>
              <span className="absolute bottom-56 left-4 text-4xl drop-shadow-xl pointer-events-none">{customEffect.emoji}</span>
              <span className="absolute bottom-56 right-4 text-4xl drop-shadow-xl pointer-events-none">{customEffect.emoji}</span>
            </>
          )}
          {customEffect.placement === 'floating' && (
            <>
              <div className="absolute inset-x-0 top-[18%] flex justify-center gap-8 text-4xl pointer-events-none drop-shadow-2xl animate-bounce">
                <span>{customEffect.emoji}</span>
                <span>✨</span>
                <span>{customEffect.emoji}</span>
              </div>
              <div className="absolute inset-x-10 bottom-60 flex justify-between text-3xl pointer-events-none drop-shadow-xl animate-pulse">
                <span>{customEffect.emoji}</span>
                <span>{customEffect.emoji}</span>
              </div>
            </>
          )}
        </>
      )}
    </>
  );
};
