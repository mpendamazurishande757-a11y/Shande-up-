import React, { useMemo, useRef, useState } from 'react';
import {
  Ban,
  BellOff,
  Check,
  Flag,
  Heart,
  MessageCircle,
  Plus,
  Search,
  Send,
  Settings,
  SlidersHorizontal,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  AppSettings,
  CreatorSummary,
  LanguageCode,
  SoundTrack,
  UserProfile,
  VideoItem,
} from '../types';
import { ASSET_IMAGES } from '../data/seedData';
import { formatCount } from '../utils/format';
import { t } from '../utils/i18n';
import { VideoCard } from './VideoCard';

interface FriendsViewProps {
  user: UserProfile;
  settings: AppSettings;
  creators: CreatorSummary[];
  videos: VideoItem[];
  sounds?: SoundTrack[];
  isOffline: boolean;
  muted: boolean;
  lang: LanguageCode;
  onUpdateSettings: (updates: Partial<AppSettings>) => void;
  onToggleMute: () => void;
  onToggleFollow: (creatorId: string) => void;
  onToggleLike: (videoId: string) => void;
  onForceLike: (videoId: string) => void;
  onToggleSave: (videoId: string) => void;
  onOpenComments: (video: VideoItem) => void;
  onOpenShare: (video: VideoItem) => void;
  onOpenSound: (video: VideoItem) => void;
  onOpenCreator: (creatorId: string) => void;
  onClickHashtag: (tag: string) => void;
  onOpenCreateStory: () => void;
  onOpenSearch: () => void;
  onMessageCreator: (creator: CreatorSummary) => void;
  onBlockUser: (username: string) => void;
  onNotifyToast: (msg: string) => void;
}

interface FriendStory {
  id: string;
  creatorId: string;
  name: string;
  username: string;
  avatar: string;
  mediaUrl: string;
  caption: string;
  likes: number;
  liked: boolean;
  comments: { id: string; user: string; text: string }[];
}

const INITIAL_FRIEND_STORIES: FriendStory[] = [
  {
    id: 'fst_iram',
    creatorId: 'cr_zara',
    name: 'iram jeiara',
    username: 'iram.jeiara',
    avatar: ASSET_IMAGES.zaraAvatar,
    mediaUrl: ASSET_IMAGES.danceCover,
    caption: 'Backstage warmups before tonight’s rooftop shoot 🔥',
    likes: 42,
    liked: false,
    comments: [{ id: 'fsc1', user: 'zara.beats', text: 'Cant wait for the drop!' }],
  },
  {
    id: 'fst_golden',
    creatorId: 'cr_maya',
    name: 'Golden A.',
    username: 'golden.a',
    avatar: ASSET_IMAGES.travelCover,
    mediaUrl: ASSET_IMAGES.travelCover,
    caption: 'Coastline golden hour vibes ✨',
    likes: 31,
    liked: false,
    comments: [{ id: 'fsc2', user: 'leo_stem', text: 'Unreal colors!' }],
  },
  {
    id: 'fst_leo',
    creatorId: 'cr_leo',
    name: 'Leo Optics',
    username: 'leo_stem',
    avatar: ASSET_IMAGES.leoAvatar,
    mediaUrl: ASSET_IMAGES.stemCover,
    caption: 'Testing new prism array on the bench',
    likes: 19,
    liked: false,
    comments: [],
  },
];

const CONTACT_SUGGESTIONS = [
  { id: 'cnt_1', name: 'Tadiwa M.', username: 'tadiwa.dev', phone: '+263 77 320 9912', avatar: ASSET_IMAGES.stemCover },
  { id: 'cnt_2', name: 'Kofi Motion', username: 'kofi.dance', phone: '+263 71 804 1140', avatar: ASSET_IMAGES.danceCover },
];

export const FriendsView: React.FC<FriendsViewProps> = ({
  user,
  settings,
  creators,
  videos,
  sounds,
  isOffline,
  muted,
  lang,
  onUpdateSettings,
  onToggleMute,
  onToggleFollow,
  onToggleLike,
  onForceLike,
  onToggleSave,
  onOpenComments,
  onOpenShare,
  onOpenSound,
  onOpenCreator,
  onClickHashtag,
  onOpenCreateStory,
  onOpenSearch,
  onMessageCreator,
  onBlockUser,
  onNotifyToast,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // Stories state
  const [stories, setStories] = useState<FriendStory[]>(INITIAL_FRIEND_STORIES);
  const [openStoryId, setOpenStoryId] = useState<string | null>(null);
  const [storyInput, setStoryInput] = useState('');

  // Friends Settings & Find Friends Modals
  const [showFriendsSettings, setShowFriendsSettings] = useState(false);
  const [showFindFriends, setShowFindFriends] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [reportTarget, setReportTarget] = useState<string | null>(null);

  const mutedUsernames = settings.mutedUsernames || [];

  const friendVideos = useMemo(() => {
    return videos.filter((v) => {
      if (v.isPrivate) return false;
      if (settings.blockedUsernames.includes(v.creatorUsername)) return false;
      if (mutedUsernames.includes(v.creatorUsername)) return false;
      const followedCreator = creators.some((c) => c.id === v.creatorId && c.isFollowing);
      return v.isFollowingCreator || followedCreator || v.category === 'Following';
    });
  }, [videos, creators, settings.blockedUsernames, mutedUsernames]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el || el.clientHeight === 0) return;
    const idx = Math.round(el.scrollTop / el.clientHeight);
    if (idx !== activeIndex && idx >= 0 && idx < friendVideos.length) {
      setActiveIndex(idx);
    }
  };

  const activeStory = stories.find((s) => s.id === openStoryId) || null;
  const filteredCreators = creators.filter(
    (c) =>
      c.displayName.toLowerCase().includes(findQuery.toLowerCase()) ||
      c.username.toLowerCase().includes(findQuery.toLowerCase())
  );

  return (
    <div className="relative w-full h-full bg-black text-white overflow-hidden">
      {/* 1 & 2. TOP BAR + STORIES ROW OVERLAY (TikTok Friends style) */}
      <header className="absolute top-0 inset-x-0 z-30 bg-gradient-to-b from-black/85 via-black/55 to-transparent pt-2.5 pb-3">
        {/* TOP BAR: Find Friends / Settings left, Friends center, Search right */}
        <div className="px-3.5 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowFindFriends(true)}
              aria-label="Find friends"
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10"
            >
              <UserPlus className="w-5 h-5 text-white" />
            </button>
            <button
              type="button"
              onClick={() => setShowFriendsSettings(true)}
              aria-label="Friends settings"
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10"
            >
              <Settings className="w-5 h-5 text-white" />
            </button>
          </div>

          <h1 className="font-display font-bold text-[17px] tracking-tight text-white">
            {t(lang, 'friends')}
          </h1>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search friends"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10"
          >
            <Search className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* STORIES ROW: Create bubble + first, then friend stories (iram jeiara, Golden A., etc.) */}
        <div className="px-3.5 pt-2.5 flex items-center gap-3.5 overflow-x-auto no-scrollbar">
          {/* Create Story */}
          <button
            type="button"
            onClick={onOpenCreateStory}
            className="flex flex-col items-center shrink-0"
          >
            <div className="relative w-14 h-14 rounded-full">
              <img
                src={user.avatar}
                alt="Create story"
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-full object-cover border-2 border-white/40"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#20D5EC] text-white border-2 border-black flex items-center justify-center shadow">
                <Plus className="w-3 h-3 stroke-[3]" />
              </span>
            </div>
            <span className="text-[11px] font-medium text-white/90 mt-1">Create</span>
          </button>

          {/* Friend Stories */}
          {stories.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setOpenStoryId(st.id)}
              className="flex flex-col items-center shrink-0"
            >
              <div className="w-14 h-14 rounded-full p-[2px] ring-2 ring-[#25F4EE] bg-gradient-to-tr from-[#25F4EE] to-[#FE2C55]">
                <img
                  src={st.avatar}
                  alt={st.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full rounded-full object-cover border-2 border-black"
                />
              </div>
              <span className="text-[11px] font-medium text-white/95 mt-1 max-w-[64px] truncate">
                {st.name}
              </span>
            </button>
          ))}
        </div>
      </header>

      {/* 5, 6, 7, 8. FULL SCREEN VERTICAL FRIENDS / FOLLOWING FEED */}
      {friendVideos.length === 0 ? (
        <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center gap-3 pt-28">
          <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
            <Users className="w-8 h-8 text-[#25F4EE]" />
          </div>
          <p className="font-display font-bold text-lg">No friend videos yet</p>
          <p className="text-xs text-white/70 max-w-xs">
            Follow creators in Find Friends to watch their full-screen videos right here.
          </p>
          <button
            type="button"
            onClick={() => setShowFindFriends(true)}
            className="mt-1 px-5 py-2.5 rounded-xl bg-[#FE2C55] text-white text-sm font-bold"
          >
            Find Friends
          </button>
        </div>
      ) : (
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="w-full h-full overflow-y-scroll snap-y snap-mandatory no-scrollbar"
        >
          {friendVideos.map((video, idx) => (
            <div key={video.id} className="w-full h-full snap-start snap-always shrink-0">
              <VideoCard
                video={video}
                sounds={sounds}
                isActive={idx === activeIndex}
                isOffline={isOffline}
                muted={muted}
                lang={lang}
                isOwnVideo={video.creatorId === user.id}
                currentUserIsVip={Boolean(
                  user.isVip && (!user.vipExpiresAt || user.vipExpiresAt > Date.now())
                )}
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
              />
            </div>
          ))}
        </div>
      )}

      {/* 4. FULL-SCREEN STORY VIEWER WITH LIKE, COMMENT, REPLY, CLOSE */}
      {activeStory && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col text-white">
          {/* Progress bar */}
          <div className="px-3 pt-3 flex gap-1">
            <div className="flex-1 h-1 rounded-full bg-white/30 overflow-hidden">
              <div className="h-full w-3/4 bg-white rounded-full" />
            </div>
          </div>

          {/* Story Header */}
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2.5">
              <img
                src={activeStory.avatar}
                alt={activeStory.name}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-white"
              />
              <div>
                <p className="text-sm font-bold">{activeStory.name}</p>
                <p className="text-[11px] text-white/70">@{activeStory.username} · 1h</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpenStoryId(null)}
              aria-label="Close story"
              className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Story Media Stage */}
          <div className="relative flex-1 mx-2 rounded-3xl overflow-hidden bg-zinc-900">
            <img
              src={activeStory.mediaUrl}
              alt={activeStory.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25 pointer-events-none" />

            {/* Story Caption & Comments */}
            <div className="absolute inset-x-4 bottom-4 space-y-2">
              <p className="text-sm font-semibold drop-shadow">{activeStory.caption}</p>
              {activeStory.comments.length > 0 && (
                <div className="space-y-1 max-h-24 overflow-y-auto">
                  {activeStory.comments.map((c) => (
                    <div
                      key={c.id}
                      className="px-2.5 py-1 rounded-lg bg-black/50 backdrop-blur-sm text-xs w-fit"
                    >
                      <span className="font-bold text-[#25F4EE] mr-1.5">@{c.user}</span>
                      <span>{c.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Story Bottom Actions: Reply / Comment + Like */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = storyInput.trim();
              if (!trimmed) return;
              setStories((prev) =>
                prev.map((st) =>
                  st.id === activeStory.id
                    ? {
                        ...st,
                        comments: [
                          ...st.comments,
                          { id: String(Date.now()), user: user.username, text: trimmed },
                        ],
                      }
                    : st
                )
              );
              setStoryInput('');
              onNotifyToast(`Replied to ${activeStory.name}'s story`);
            }}
            className="px-4 py-3 flex items-center gap-2.5"
          >
            <input
              type="text"
              value={storyInput}
              onChange={(e) => setStoryInput(e.target.value)}
              placeholder={`Reply or comment on ${activeStory.name}'s story...`}
              className="flex-1 px-4 py-2.5 rounded-full bg-white/15 border border-white/20 text-sm text-white placeholder:text-white/60 focus:outline-none"
            />
            <button
              type="button"
              onClick={() =>
                setStories((prev) =>
                  prev.map((st) =>
                    st.id === activeStory.id
                      ? {
                          ...st,
                          liked: !st.liked,
                          likes: st.liked ? Math.max(0, st.likes - 1) : st.likes + 1,
                        }
                      : st
                  )
                )
              }
              aria-label="Like story"
              className="w-10 h-10 rounded-full bg-white/15 flex flex-col items-center justify-center shrink-0"
            >
              <Heart
                className={`w-5 h-5 ${
                  activeStory.liked ? 'text-[#FE2C55] fill-[#FE2C55]' : 'text-white'
                }`}
              />
            </button>
            <button
              type="submit"
              aria-label="Send reply"
              className="w-10 h-10 rounded-full bg-[#FE2C55] text-white flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* 10. ALL FRIENDS SETTINGS MODAL */}
      {showFriendsSettings && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center"
          onClick={() => setShowFriendsSettings(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#14141B] text-[#161823] dark:text-[#F5F5F7] rounded-t-3xl sm:rounded-2xl p-5 space-y-4 max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="font-display font-bold text-base flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#FE2C55]" />
                <span>Friends Feed Settings</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowFriendsSettings(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Who can see Friends videos */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#52545E] dark:text-zinc-400">
                Who can see Friends videos
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'everyone', label: 'Everyone' },
                    { id: 'friends', label: 'Friends' },
                    { id: 'only_you', label: 'Only you' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ friendsFeedVisibility: opt.id })}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border ${
                      (settings.friendsFeedVisibility || 'friends') === opt.id
                        ? 'border-[#FE2C55] bg-[#FE2C55]/10 text-[#FE2C55]'
                        : 'border-zinc-200 dark:border-zinc-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Suggest Friends & Sync Contacts */}
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium">Suggest Friends</p>
                  <p className="text-[11px] text-zinc-500">Show mutual creators and account suggestions</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.suggestToOthers}
                  onClick={() => onUpdateSettings({ suggestToOthers: !settings.suggestToOthers })}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                    settings.suggestToOthers ? 'bg-[#FE2C55]' : 'bg-zinc-300 dark:bg-zinc-700'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      settings.suggestToOthers ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium">Sync Contacts</p>
                  <p className="text-[11px] text-zinc-500">Find phone contacts on SHANDE UP</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(settings.syncContacts)}
                  onClick={() => {
                    const next = !settings.syncContacts;
                    onUpdateSettings({ syncContacts: next });
                    onNotifyToast(next ? 'Phone contacts synced' : 'Contacts sync turned off');
                  }}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                    settings.syncContacts ? 'bg-[#FE2C55]' : 'bg-zinc-300 dark:bg-zinc-700'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      settings.syncContacts ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowFriendsSettings(false);
                setShowFindFriends(true);
              }}
              className="w-full py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-xs font-bold flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4 text-[#FE2C55]" />
              <span>Find Friends & Manage Block / Mute / Report</span>
            </button>
          </div>
        </div>
      )}

      {/* FIND FRIENDS + BLOCK / MUTE / REPORT MODAL */}
      {showFindFriends && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center"
          onClick={() => setShowFindFriends(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white dark:bg-[#14141B] text-[#161823] dark:text-[#F5F5F7] rounded-t-3xl sm:rounded-2xl p-5 space-y-4 h-[82vh] flex flex-col"
          >
            <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="font-display font-bold text-base">Find Friends</h2>
              <button
                type="button"
                onClick={() => setShowFindFriends(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={findQuery}
                onChange={(e) => setFindQuery(e.target.value)}
                placeholder="Search creators or contacts..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-3">
              {settings.syncContacts && (
                <div className="space-y-2 pb-2 border-b border-zinc-200 dark:border-zinc-800">
                  <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Synced Contacts</span>
                  </p>
                  {CONTACT_SUGGESTIONS.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img src={c.avatar} alt={c.name} className="w-10 h-10 rounded-full object-cover" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{c.name}</p>
                          <p className="text-[11px] text-zinc-500 truncate">@{c.username} · {c.phone}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNotifyToast(`Invited / Followed @${c.username}`)}
                        className="px-3 py-1.5 rounded-lg bg-[#FE2C55] text-white text-xs font-bold shrink-0"
                      >
                        Follow
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {filteredCreators.map((creator) => {
                const isMuted = mutedUsernames.includes(creator.username);
                const isBlocked = settings.blockedUsernames.includes(creator.username);
                return (
                  <div
                    key={creator.id}
                    className="p-3 rounded-2xl bg-[#F8F8F8] dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setShowFindFriends(false);
                          onOpenCreator(creator.id);
                        }}
                        className="flex items-center gap-3 min-w-0 text-left"
                      >
                        <img
                          src={creator.avatar}
                          alt={creator.displayName}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-sm truncate">{creator.displayName}</p>
                          <p className="text-xs text-[#52545E] dark:text-zinc-400 truncate">
                            @{creator.username} · {formatCount(creator.followers)} followers
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setShowFindFriends(false);
                            onMessageCreator(creator);
                          }}
                          className="w-8 h-8 rounded-lg bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center"
                          aria-label={`Message ${creator.displayName}`}
                        >
                          <MessageCircle className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFollow(creator.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                            creator.isFollowing
                              ? 'bg-zinc-200 dark:bg-zinc-800 text-[#161823] dark:text-white'
                              : 'bg-[#FE2C55] text-white'
                          }`}
                        >
                          {creator.isFollowing ? (
                            <span className="inline-flex items-center gap-1">
                              <Check className="w-3 h-3" /> Following
                            </span>
                          ) : (
                            'Follow'
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Mute, Block, Report row */}
                    <div className="flex items-center gap-2 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => {
                          const next = isMuted
                            ? mutedUsernames.filter((u) => u !== creator.username)
                            : [...mutedUsernames, creator.username];
                          onUpdateSettings({ mutedUsernames: next });
                          onNotifyToast(
                            isMuted ? `Unmuted @${creator.username}` : `Muted @${creator.username}`
                          );
                        }}
                        className={`px-2.5 py-1 rounded-lg flex items-center gap-1 ${
                          isMuted
                            ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                            : 'bg-zinc-200/70 dark:bg-zinc-800'
                        }`}
                      >
                        <BellOff className="w-3 h-3" />
                        <span>{isMuted ? 'Muted' : 'Mute'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (isBlocked) {
                            onUpdateSettings({
                              blockedUsernames: settings.blockedUsernames.filter(
                                (u) => u !== creator.username
                              ),
                            });
                            onNotifyToast(`Unblocked @${creator.username}`);
                          } else {
                            onBlockUser(creator.username);
                          }
                        }}
                        className={`px-2.5 py-1 rounded-lg flex items-center gap-1 ${
                          isBlocked
                            ? 'bg-[#FE2C55] text-white'
                            : 'bg-zinc-200/70 dark:bg-zinc-800'
                        }`}
                      >
                        <Ban className="w-3 h-3" />
                        <span>{isBlocked ? 'Blocked' : 'Block'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setReportTarget(creator.username)}
                        className="px-2.5 py-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-800 flex items-center gap-1"
                      >
                        <Flag className="w-3 h-3" />
                        <span>Report</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {reportTarget && (
        <div
          className="fixed inset-0 z-[60] bg-black/75 flex items-center justify-center p-4"
          onClick={() => setReportTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white dark:bg-[#14141B] text-[#161823] dark:text-white rounded-2xl p-5 space-y-3"
          >
            <h3 className="font-display font-bold text-base">Report @{reportTarget}</h3>
            {['Spam account', 'Impersonation', 'Harassment', 'Inappropriate videos'].map((reason) => (
              <button
                key={reason}
                type="button"
                onClick={() => {
                  onNotifyToast(`Reported @${reportTarget} (${reason})`);
                  setReportTarget(null);
                }}
                className="w-full text-left px-3.5 py-2.5 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-xs font-semibold"
              >
                {reason}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
