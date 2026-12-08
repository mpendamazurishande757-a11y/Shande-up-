import React, { useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  Crown,
  Eye,
  Grid3X3,
  Heart,
  Lock,
  Menu,
  MessageCircle,
  Pencil,
  Play,
  Plus,
  Repeat2,
  Share2,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { LanguageCode, ProfileTab, UserProfile, VideoItem } from '../types';
import { ASSET_IMAGES } from '../data/seedData';
import { formatCount } from '../utils/format';
import { t } from '../utils/i18n';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  user: UserProfile;
  videos: VideoItem[];
  lang: LanguageCode;
  isPrivateAccount: boolean;
  unreadCount?: number;
  onOpenSettings: () => void;
  onOpenEditProfile: () => void;
  onOpenAuth: () => void;
  onOpenFriends: () => void;
  onOpenInbox: () => void;
  onOpenCreateStory: () => void;
  onOpenVip: () => void;
  onPlayVideo: (video: VideoItem, list: VideoItem[]) => void;
  onShareProfile: () => void;
}

const STORY_PROMPTS = [
  'Coffee or tea?',
  'Drop a song!',
  'Ask me anything',
  'Studio check ✨',
];

const PROFILE_VIEWERS = [
  { id: 'pv1', name: 'Zara Beats', username: 'zara.beats', avatar: ASSET_IMAGES.zaraAvatar, time: '8m ago' },
  { id: 'pv2', name: 'Leo Lab', username: 'leo_stem', avatar: ASSET_IMAGES.leoAvatar, time: '42m ago' },
  { id: 'pv3', name: 'Golden A.', username: 'golden.a', avatar: ASSET_IMAGES.travelCover, time: '2h ago' },
  { id: 'pv4', name: 'Kofi Motion', username: 'kofi.dance', avatar: ASSET_IMAGES.danceCover, time: '5h ago' },
  { id: 'pv5', name: 'Tadiwa M.', username: 'tadiwa.dev', avatar: ASSET_IMAGES.stemCover, time: '1d ago' },
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  videos,
  lang,
  isPrivateAccount,
  unreadCount = 0,
  onOpenSettings,
  onOpenEditProfile,
  onOpenAuth,
  onOpenFriends,
  onOpenInbox,
  onOpenCreateStory,
  onOpenVip,
  onPlayVideo,
  onShareProfile,
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTab | 'tagged'>('videos');
  const [showExpiredBanner, setShowExpiredBanner] = useState(true);
  const [promptIdx, setPromptIdx] = useState(0);
  const [showProfileViews, setShowProfileViews] = useState(false);

  const isVipActive = Boolean(
    user.isVip && (!user.vipExpiresAt || user.vipExpiresAt > Date.now())
  );
  const vipDaysLeft = user.vipExpiresAt
    ? Math.max(1, Math.ceil((user.vipExpiresAt - Date.now()) / (24 * 60 * 60 * 1000)))
    : null;

  const isOwnVideo = (v: VideoItem) =>
    v.creatorId === user.id || v.creatorUsername === user.username || Boolean(v.isUserPost);

  const userPublicVideos = videos.filter((v) => isOwnVideo(v) && !v.isPrivate);
  const userPrivateVideos = videos.filter((v) => isOwnVideo(v) && v.isPrivate);
  const repostedVideos = videos.filter((v) => v.isReposted);
  const effectVideos = videos.filter(
    (v) => isOwnVideo(v) && ((v.stickers && v.stickers.length > 0) || (v.effect && v.effect !== 'none'))
  );
  const savedVideos = videos.filter((v) => v.isSaved);
  const likedVideos = videos.filter((v) => v.isLiked);

  const tabVideos: Record<ProfileTab | 'tagged', VideoItem[]> = {
    videos: userPublicVideos,
    private: userPrivateVideos,
    repost: repostedVideos,
    tagged: effectVideos,
    saved: savedVideos,
    liked: likedVideos,
  };

  const currentList = tabVideos[activeTab];

  const tabs: {
    id: ProfileTab | 'tagged';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'videos', label: t(lang, 'videos'), icon: Grid3X3 },
    { id: 'private', label: t(lang, 'private'), icon: Lock },
    { id: 'repost', label: t(lang, 'repost'), icon: Repeat2 },
    { id: 'tagged', label: 'Stickers', icon: Sparkles },
    { id: 'saved', label: t(lang, 'saved'), icon: Bookmark },
    { id: 'liked', label: t(lang, 'liked'), icon: Heart },
  ];

  return (
    <div className="w-full h-full overflow-y-auto bg-white dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] pb-24">
      {/* 1. TOP BAR: Edit pencil + Gold VIP Crown on left, Profile Views, Inbox Avatar, Add Friend, Menu on right */}
      <header className="sticky top-0 z-20 bg-white/95 dark:bg-[#0B0B0F]/95 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 h-13 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenEditProfile}
              aria-label="Edit profile"
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <Pencil className="w-5 h-5" />
            </button>

            {/* Gold VIP Crown Button */}
            <button
              type="button"
              onClick={onOpenVip}
              aria-label="SHANDE UP VIP"
              className="px-3 h-8 rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 text-black font-display font-extrabold text-xs flex items-center gap-1 shadow-md hover:brightness-105 active:scale-95 transition-all"
            >
              <Crown className="w-3.5 h-3.5 fill-black" />
              <span>{isVipActive ? 'VIP 👑' : 'VIP'}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Profile Views (VIP feature, locked for free users) */}
            <button
              type="button"
              onClick={() => {
                if (!isVipActive) {
                  onOpenVip();
                  return;
                }
                setShowProfileViews(true);
              }}
              aria-label="See who viewed your profile"
              className="relative w-9 h-9 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <Eye className="w-5 h-5" />
              {!isVipActive && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-amber-400 text-black flex items-center justify-center shadow">
                  <Lock className="w-2.5 h-2.5" />
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenInbox}
              aria-label="Profile notifications"
              className="relative w-9 h-9 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <img
                src={user.avatar}
                alt={user.displayName}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
              />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FE2C55] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenFriends}
              aria-label="Add friends"
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <UserPlus className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Settings and privacy"
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 pt-2">
        {/* 2, 3, 4. PROFILE SPLIT HEADER: Name + Stats on Left, Story Bubble + Avatar with Blue + on Right */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1 pt-1">
            {/* NAME + dropdown arrow + Gold Crown when VIP */}
            <button
              type="button"
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 font-display font-extrabold text-2xl tracking-tight hover:opacity-80 text-left"
            >
              <span className="truncate">{user.displayName}</span>
              {isVipActive && <span title="VIP Member">👑</span>}
              {isPrivateAccount && <Lock className="w-4 h-4 text-zinc-500 shrink-0" />}
              <ChevronDown className="w-4 h-4 shrink-0" />
            </button>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <p className="text-sm font-medium text-[#52545E] dark:text-zinc-400">
                @{user.username}
              </p>
              {isVipActive && (
                <button
                  type="button"
                  onClick={onOpenVip}
                  className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-600 dark:text-amber-300 text-[10px] font-extrabold"
                >
                  VIP{(vipDaysLeft ? ` · ${vipDaysLeft}d` : '')} 👑
                </button>
              )}
            </div>

            {/* STATS ROW */}
            <div className="flex items-center gap-4 mt-3.5">
              <button
                type="button"
                onClick={onOpenFriends}
                className="flex items-baseline gap-1 hover:opacity-75"
              >
                <span className="text-base font-display font-extrabold tabular-nums">
                  {formatCount(user.followingCount)}
                </span>
                <span className="text-xs text-[#52545E] dark:text-zinc-400">
                  {t(lang, 'following')}
                </span>
              </button>

              <div className="flex items-baseline gap-1">
                <span className="text-base font-display font-extrabold tabular-nums">
                  {formatCount(user.followerCount)}
                </span>
                <span className="text-xs text-[#52545E] dark:text-zinc-400">
                  {t(lang, 'followers')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('liked')}
                className="flex items-baseline gap-1 hover:opacity-75"
              >
                <span className="text-base font-display font-extrabold tabular-nums">
                  {formatCount(user.likeCount)}
                </span>
                <span className="text-xs text-[#52545E] dark:text-zinc-400">
                  {t(lang, 'likes')}
                </span>
              </button>
            </div>
          </div>

          {/* RIGHT SIDE: Story bubble ("Coffee or tea?") + Profile photo with Blue + button */}
          <div className="flex flex-col items-center shrink-0">
            <button
              type="button"
              onClick={() => setPromptIdx((i) => (i + 1) % STORY_PROMPTS.length)}
              className="relative mb-1.5 px-3 py-1 rounded-2xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shadow-md text-[11px] font-semibold text-[#161823] dark:text-white whitespace-nowrap"
            >
              {STORY_PROMPTS[promptIdx]}
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white dark:bg-zinc-800 border-r border-b border-zinc-200 dark:border-zinc-700 rotate-45" />
            </button>

            <div className="relative">
              {isVipActive && (
                <span
                  title="VIP Crown"
                  className="absolute -top-2.5 -right-1 z-10 w-7 h-7 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 text-black border-2 border-white dark:border-[#0B0B0F] flex items-center justify-center shadow-lg text-sm"
                >
                  👑
                </span>
              )}
              <button
                type="button"
                onClick={onOpenCreateStory}
                aria-label="Create story"
                className={`w-20 h-20 rounded-full overflow-hidden shadow-sm bg-zinc-100 dark:bg-zinc-900 block ${
                  isVipActive
                    ? 'border-[3px] border-amber-400 ring-2 ring-amber-400/40'
                    : 'border-2 border-zinc-200 dark:border-zinc-800'
                }`}
              >
                <img
                  src={user.avatar}
                  alt={user.displayName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </button>
              <button
                type="button"
                onClick={onOpenCreateStory}
                aria-label="Add story"
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#20D5EC] text-white border-2 border-white dark:border-[#0B0B0F] flex items-center justify-center shadow-md active:scale-95"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </div>
        </div>

        {/* 5. BIO ROW: "+ Add bio" and "Get in touch with me..." with message icon + Share */}
        <div className="flex flex-wrap items-center gap-2 mt-3.5">
          <button
            type="button"
            onClick={onOpenEditProfile}
            className="px-3 py-1.5 rounded-lg bg-[#F1F1F2] dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold transition-colors"
          >
            {user.bio ? user.bio : `+ ${t(lang, 'addBio')}`}
          </button>

          <button
            type="button"
            onClick={onOpenInbox}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F1F1F2] dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-[#52545E] dark:text-zinc-300 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Get in touch with me...</span>
          </button>

          <button
            type="button"
            onClick={onShareProfile}
            aria-label="Share profile"
            className="w-8 h-8 rounded-lg bg-[#F1F1F2] dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>

          <PWAInstallButton variant="button" />
        </div>

        {/* 6. TABS ROW: 6 tabs - Videos grid, Lock private, Repost, Stickers/Effects, Bookmark saved, Heart liked */}
        <div className="mt-4 border-b border-zinc-200 dark:border-zinc-800 grid grid-cols-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-label={tab.label}
                className={`relative py-3 flex items-center justify-center gap-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'text-[#161823] dark:text-white'
                    : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {active && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-[#161823] dark:bg-white rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* 7. STORIES BANNER: "View expired Stories in Your private videos" with X to close */}
        {showExpiredBanner && (
          <div className="mt-2 px-3 py-2 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('private')}
              className="text-left text-[#52545E] dark:text-zinc-300 hover:underline truncate"
            >
              View expired Stories in <span className="font-semibold text-[#161823] dark:text-white">Your private videos</span>
            </button>
            <button
              type="button"
              onClick={() => setShowExpiredBanner(false)}
              aria-label="Close stories banner"
              className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-800 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* 8. 3-COLUMN VIDEO GRID */}
        {currentList.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm font-medium text-[#52545E] dark:text-zinc-400">
              No videos in {tabs.find((x) => x.id === activeTab)?.label} yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-0.5 sm:gap-1.5 mt-1.5">
            {currentList.map((vid) => (
              <button
                key={vid.id}
                type="button"
                onClick={() => onPlayVideo(vid, currentList)}
                className="relative aspect-[3/4] bg-zinc-900 overflow-hidden group text-left"
              >
                {vid.posterUrl ? (
                  <img
                    src={vid.posterUrl}
                    alt={vid.caption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center p-2 text-white text-xs font-bold text-center"
                    style={{
                      background: `linear-gradient(135deg, ${vid.accentGradient[0]}, ${vid.accentGradient[1]}, ${vid.accentGradient[2]})`,
                    }}
                  >
                    <span className="line-clamp-3">{vid.overlayText || vid.caption}</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                {vid.isPrivate && (
                  <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center">
                    <Lock className="w-3 h-3" />
                  </span>
                )}
                <div className="absolute bottom-1.5 left-2 flex items-center gap-1 text-white text-xs font-semibold tabular-nums drop-shadow">
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>{formatCount(vid.views)}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* VIP PROFILE VIEWS MODAL */}
      {showProfileViews && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center"
          onClick={() => setShowProfileViews(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#14141B] text-[#161823] dark:text-[#F5F5F7] rounded-t-3xl sm:rounded-2xl p-4 pb-6 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-amber-400" />
                <h2 className="font-display font-bold text-base">
                  Profile views ({PROFILE_VIEWERS.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileViews(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#52545E] dark:text-zinc-400">
              People who viewed your profile in the past 30 days (VIP Perk 👑)
            </p>
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {PROFILE_VIEWERS.map((pv) => (
                <div
                  key={pv.id}
                  className="flex items-center justify-between gap-3 p-2 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={pv.avatar}
                      alt={pv.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{pv.name}</p>
                      <p className="text-[11px] text-zinc-500 truncate">
                        @{pv.username} · Viewed {pv.time}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileViews(false);
                      onOpenInbox();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#FE2C55] text-white text-xs font-bold shrink-0"
                  >
                    Message
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
