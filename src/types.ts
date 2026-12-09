export type FeedTab = 'LIVE' | 'STEM' | 'Community' | 'Following' | 'For You';
export type BottomNavTab = 'home' | 'friends' | 'create' | 'inbox' | 'profile';
export type ProfileTab = 'videos' | 'private' | 'repost' | 'saved' | 'liked';
export type LanguageCode = 'en' | 'fr' | 'es' | 'pt' | 'sw' | 'zh';

export type VideoFilterId =
  | 'none'
  | 'vivid'
  | 'noir'
  | 'warm'
  | 'cyber'
  | 'vintage'
  | 'natural'
  | 'smooth'
  | 'soft'
  | 'glow'
  | 'bright'
  | 'portrait_warm'
  | 'portrait_cool'
  | 'sunny'
  | 'blue_sky'
  | 'golden'
  | 'green'
  | 'ocean'
  | 'fresh'
  | 'food_warm'
  | 'sweet'
  | 'pink'
  | 'purple'
  | 'orange'
  | 'blue'
  | 'neon'
  | 'sunset'
  | 'film'
  | 'old'
  | 'sepia'
  | 'cinema'
  | 'drama'
  | 'horror'
  | 'dream'
  | 'filter_estetik'
  | 'transition_filter'
  | 'amapiano_bea'
  | 'coastal_highway'
  | 'cute_face'
  | 'funny_face'
  | 'white_filter'
  | 'cool_filter'
  | 'bw_filter'
  | 'bw'
  | 'blackbeauty'
  | 'yellow'
  | 'headlights'
  | 'red_eyes'
  | 'black_white'
  | 'beauty_face'
  | 'forever_young'
  | 'aminu_dantori'
  | 'dark_filter';

export type VideoEffectId =
  | 'none'
  | 'neon'
  | 'vhs'
  | 'sparkle'
  | 'mirror'
  | 'glitch'
  | 'disco'
  | 'rainbow'
  | 'fisheye'
  | 'blur_bg'
  | 'greenscreen_city'
  | 'greenscreen_space'
  | 'face_hearts'
  | 'face_sunglasses'
  | 'animal_cat'
  | 'animal_bunny'
  | 'three_d_prism'
  | 'three_d_holo'
  | 'mti'
  | 'big_lips'
  | 'funny_lips'
  | 'laughing_lips'
  | 'animal_dog'
  | 'big_eyes'
  | 'small_face'
  | 'long_face'
  | 'colorful_hair'
  | 'hat'
  | 'gari'
  | 'flowers'
  | 'game_car'
  | 'game_blink'
  | 'game_wheel'
  | 'game_catch'
  | 'game_quiz'
  | 'game_smile'
  | 'game_dance'
  | 'ai_portrait'
  | 'ai_cyber'
  | 'artist_diamond'
  | 'artist_zuchu'
  | 'artist_nandi'
  | 'artist_taylor'
  | 'artist_chris_brown'
  | 'artist_harmonize'
  | 'artist_rayvanny'
  | 'modern_art'
  | 'chrome_heart'
  | 'cartoon_face'
  | 'retro_1997'
  | 'makeup_glam'
  | 'bw_stars'
  | 'hidden_truth'
  | 'beauty_woman'
  | 'quotation_feel'
  | 'life_used'
  | 'smax_sketch'
  | 'search_effect'
  | 'beauty_girl'
  | 'bw_man'
  | 'girl_dress'
  | 'quote_text'
  | 'grey_face'
  | 'face_zoom'
  | 'tiktok_logo'
  | 'j_killer'
  | 'blue_tint'
  | 'moto_bike'
  | 'godly'
  | 'christmas';

export type CustomEffectPlacement = 'crown' | 'eyes' | 'cheeks' | 'lips' | 'frame' | 'floating';

export interface CustomEffectOverlay {
  uid: string;
  label: string;
  category:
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
  baseEffect: VideoEffectId;
  filterPreset: VideoFilterId;
  emoji: string;
  placement: CustomEffectPlacement;
  glowColor: string;
  tintColor?: string;
  badgeText?: string;
  faceImg: string;
  soundId?: string;
  soundTitle?: string;
  creatorName?: string;
  createdAt?: string;
}

export interface BeautifySettings {
  smoothSkin: number;
  whiten: number;
  slimFace: number;
  bigEyes: number;
}

export type StickerCategory =
  | 'Trending'
  | 'Emoji'
  | 'GIF'
  | 'Text'
  | 'Poll'
  | 'Music'
  | 'Location'
  | 'Mention'
  | 'Hashtag'
  | 'Countdown';

export type VipPlanId = 'weekly' | 'monthly' | 'yearly';
export type VipPaymentMethod = 'mpesa' | 'airtel_money' | 'tigo_pesa' | 'halopesa' | 'card';

export interface VideoSticker {
  id: string;
  category: StickerCategory;
  kind:
    | 'emoji'
    | 'gif'
    | 'text'
    | 'poll'
    | 'music'
    | 'location'
    | 'mention'
    | 'hashtag'
    | 'countdown'
    | 'badge';
  label: string;
  secondary?: string;
  options?: string[];
  votes?: number[];
  accentColor?: string;
  isVipOnly?: boolean;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export type SoundEffectPreset = 'none' | 'echo' | 'robot' | 'chipmunk' | 'deep';

export interface SoundTrack {
  id: string;
  title: string;
  artist: string;
  durationSec: number;
  bpm: number;
  baseFreq: number;
  accentColor: string;
  coverUrl?: string;
  audioUrl?: string;
  category: 'trending' | 'for_you';
  isCommercial?: boolean;
  usageCount: number;
}

export interface CommentReplyItem {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  text: string;
  createdAt: string;
  likes: number;
  isLiked?: boolean;
  isVip?: boolean;
  stickerLabel?: string;
  stickerEmoji?: string;
  stickerColor?: string;
  gifTitle?: string;
  gifColor?: string;
  photoUrl?: string;
}

export interface CommentItem {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  text: string;
  createdAt: string;
  likes: number;
  isLiked?: boolean;
  isVip?: boolean;
  isPinned?: boolean;
  stickerLabel?: string;
  stickerEmoji?: string;
  stickerColor?: string;
  gifTitle?: string;
  gifColor?: string;
  photoUrl?: string;
  replies?: CommentReplyItem[];
}

export interface CreatorSummary {
  id: string;
  displayName: string;
  username: string;
  avatar: string;
  bio: string;
  followers: number;
  following: number;
  likes: number;
  isFollowing: boolean;
  isFriend?: boolean;
  verified?: boolean;
  isVip?: boolean;
}

export interface VideoItem {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorUsername: string;
  creatorAvatar: string;
  creatorFollowers: number;
  isFollowingCreator: boolean;
  caption: string;
  hashtags: string[];
  soundId: string;
  soundTitle: string;
  soundAudioUrl?: string;
  category: FeedTab;
  videoUrl?: string;
  mediaBlobKey?: string;
  posterUrl?: string;
  sceneTheme: 'dance' | 'stem' | 'travel' | 'urban' | 'music' | 'live' | 'custom';
  accentGradient: [string, string, string];
  likes: number;
  isLiked: boolean;
  comments: CommentItem[];
  shares: number;
  saves: number;
  isSaved: boolean;
  isReposted: boolean;
  isOfflineAvailable: boolean;
  views: number;
  isPrivate?: boolean;
  visibility?: 'everyone' | 'friends' | 'only_you';
  allowComments?: boolean;
  allowDuet?: boolean;
  allowStitch?: boolean;
  isUserPost?: boolean;
  creatorIsVip?: boolean;
  isLive?: boolean;
  liveViewers?: number;
  filter?: VideoFilterId;
  filterStrength?: number;
  effect?: VideoEffectId;
  customEffect?: CustomEffectOverlay;
  beauty?: boolean;
  beautify?: BeautifySettings;
  overlayText?: string;
  stickers?: VideoSticker[];
  playbackSpeed?: number;
  durationSec: number;
  createdAt: string;
  soundVolume?: number;
  originalVolume?: number;
  soundTrimStartSec?: number;
  soundEffect?: SoundEffectPreset;
  allowUseSound?: boolean;
  location?: string;
  scheduledAt?: string;
}

export interface UserProfile {
  id: string;
  displayName: string;
  username: string;
  avatar: string;
  bio: string;
  followingCount: number;
  followerCount: number;
  likeCount: number;
  authProvider: 'phone' | 'email' | 'google';
  contactValue?: string;
  phoneNumber?: string;
  email?: string;
  isVip?: boolean;
  vipPlan?: VipPlanId;
  vipExpiresAt?: number;
  vipPaymentMethod?: VipPaymentMethod;
  vipSubscribedAt?: string;
  vipPhone?: string;
}

export interface NotificationItem {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'mention';
  actorName: string;
  actorUsername: string;
  actorAvatar: string;
  message: string;
  timeAgo: string;
  read: boolean;
  videoId?: string;
  videoThumb?: string;
  isFollowingBack?: boolean;
}

export interface DirectMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  time: string;
  imageUrl?: string;
  videoId?: string;
  videoTitle?: string;
  videoThumb?: string;
  voiceDurationSec?: number;
  stickerLabel?: string;
}

export interface MessageThread {
  id: string;
  participantName: string;
  participantUsername: string;
  participantAvatar: string;
  lastMessage: string;
  timeAgo: string;
  unreadCount: number;
  isMuted?: boolean;
  isRequest?: boolean;
  rightAction?: 'camera' | 'wave';
  messages: DirectMessage[];
}

export type PrivacyAudience = 'everyone' | 'friends' | 'no_one';

export interface AppSettings {
  darkMode: boolean;
  language: LanguageCode;
  privateAccount: boolean;
  whoCanWatchVideos: 'everyone' | 'friends' | 'only_you';
  whoCanComment: PrivacyAudience;
  whoCanDuet: PrivacyAudience;
  whoCanStitch: PrivacyAudience;
  whoCanMessage: PrivacyAudience;
  blockedUsernames: string[];
  twoFactorAuth: boolean;
  saveLoginInfo: boolean;
  allowComments: boolean;
  allowReposts: boolean;
  suggestToOthers: boolean;
  personalization: boolean;
  contentPreferences: string[];
  filteredKeywords: string[];
  videoQualityHd: boolean;
  downloadVideos: boolean;
  autoplay: boolean;
  pushNotifications: boolean;
  likeNotifications: boolean;
  commentNotifications: boolean;
  followerNotifications: boolean;
  dmNotifications: boolean;
  liveNotifications: boolean;
  readReceipts?: boolean;
  syncContacts?: boolean;
  friendsFeedVisibility?: 'everyone' | 'friends' | 'only_you';
  mutedUsernames?: string[];
  dataSaver: boolean;
  simulateOffline: boolean;
  wifiOnlyDownload?: boolean;
  offlineQuality?: string;
  cacheSizeMb: number;
  downloadsSizeMb: number;
  passwordUpdatedAt?: string;
  lastUpdateCheck?: string;
  reportedUsers?: string[];
  autoCaptionsFromSound?: boolean;
  allowOthersUseMySound?: boolean;
  commercialSoundsOnly?: boolean;
}

export function isOwnerUser(user?: { username?: string; email?: string; displayName?: string; phoneNumber?: string } | null): boolean {
  if (!user) return false;
  const u = (user.username || '').toLowerCase();
  const e = (user.email || '').toLowerCase();
  const d = (user.displayName || '').toLowerCase();
  const p = (user.phoneNumber || '').toLowerCase();
  return (
    u.includes('mass') ||
    u.includes('shande') ||
    u.includes('jonisia') ||
    e.includes('mpendamazurishande757') ||
    e.includes('shande') ||
    e.includes('jonisia') ||
    d.includes('mass') ||
    d.includes('shande') ||
    d.includes('jonisia') ||
    p.includes('0712835123')
  );
}

