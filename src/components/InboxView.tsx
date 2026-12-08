import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Ban,
  BellOff,
  Camera,
  Check,
  ChevronRight,
  Flag,
  Heart,
  ImagePlus,
  Inbox,
  Lock,
  MessageCircle,
  Mic,
  MoreHorizontal,
  Play,
  Plus,
  Search,
  Send,
  Settings,
  Smile,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  Video,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import {
  AppSettings,
  DirectMessage,
  LanguageCode,
  MessageThread,
  NotificationItem,
  PrivacyAudience,
  UserProfile,
  VideoItem,
} from '../types';
import { ASSET_IMAGES } from '../data/seedData';
import { t } from '../utils/i18n';

interface InboxViewProps {
  user: UserProfile;
  settings: AppSettings;
  notifications: NotificationItem[];
  threads: MessageThread[];
  videos: VideoItem[];
  lang: LanguageCode;
  activeThreadId: string | null;
  onUpdateSettings: (updates: Partial<AppSettings>) => void;
  onSelectThread: (threadId: string | null) => void;
  onSendMessage: (
    threadId: string,
    text: string,
    attachment?: Pick<
      DirectMessage,
      'imageUrl' | 'videoId' | 'videoTitle' | 'videoThumb' | 'voiceDurationSec' | 'stickerLabel'
    >
  ) => void;
  onMarkAllRead: () => void;
  onToggleFollowBack: (notifId: string, actorUsername: string) => void;
  onPlayVideoById: (videoId: string) => void;
  onToggleMuteThread: (threadId: string) => void;
  onDeleteThread: (threadId: string) => void;
  onAcceptRequest: (threadId: string) => void;
  onBlockUser: (username: string) => void;
  onOpenFriends: () => void;
  onOpenCreateStory: () => void;
  onNotifyToast: (msg: string) => void;
}

const INBOX_STORIES = [
  {
    id: 'st_iram',
    name: 'iram jeiara',
    username: 'iram.jeiara',
    avatar: ASSET_IMAGES.zaraAvatar,
    caption: 'Studio light check today!',
    seen: false,
  },
  {
    id: 'st_amo',
    name: 'Its.me.Amo...',
    username: 'its.me.amo',
    avatar: ASSET_IMAGES.danceCover,
    caption: 'Weekend vibe in Harare',
    seen: false,
  },
  {
    id: 'st_golden',
    name: 'Golden A.',
    username: 'golden.a',
    avatar: ASSET_IMAGES.travelCover,
    caption: 'Sunset by the coast',
    seen: false,
  },
];

const CHAT_EMOJIS = ['😂', '❤️', '🔥', '🙌', '😍', '👏', '😭', '🥳', '💯', '✨', '🤝', '🎵'];

const CHAT_STICKERS = [
  '🔥 LIT',
  '💖 LOVE IT',
  '😂 TOO FUNNY',
  '✨ ICONIC',
  '🎵 VIBE CHECK',
  '👏 RESPECT',
  '💯 NO CAP',
  '🎉 LET’S GO',
];

const REPORT_REASONS = [
  'Spam or scam links',
  'Harassment or hate speech',
  'Impersonation',
  'Inappropriate content',
];

export const InboxView: React.FC<InboxViewProps> = ({
  user,
  settings,
  notifications,
  threads,
  videos,
  lang,
  activeThreadId,
  onUpdateSettings,
  onSelectThread,
  onSendMessage,
  onMarkAllRead,
  onToggleFollowBack,
  onPlayVideoById,
  onToggleMuteThread,
  onDeleteThread,
  onAcceptRequest,
  onBlockUser,
  onOpenFriends,
  onOpenCreateStory,
  onNotifyToast,
}) => {
  const [subView, setSubView] = useState<'main' | 'activity' | 'requests'>('main');
  const [activityFilter, setActivityFilter] = useState<'all' | 'likes' | 'comments' | 'followers' | 'mentions'>('all');
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showInboxSettings, setShowInboxSettings] = useState(false);

  // Story viewer modal
  const [activeStory, setActiveStory] = useState<(typeof INBOX_STORIES)[number] | null>(null);
  const [storyReply, setStoryReply] = useState('');

  // Chat composer & modals
  const [msgText, setMsgText] = useState('');
  const [showVideoPicker, setShowVideoPicker] = useState(false);
  const [showEmojiTray, setShowEmojiTray] = useState(false);
  const [showStickerTray, setShowStickerTray] = useState(false);
  const [recordingVoice, setRecordingVoice] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [showChatSettings, setShowChatSettings] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoFileInputRef = useRef<HTMLInputElement | null>(null);

  const visibleThreads = threads.filter(
    (th) => !th.isRequest && !settings.blockedUsernames.includes(th.participantUsername)
  );
  const requestThreads = threads.filter(
    (th) => th.isRequest && !settings.blockedUsernames.includes(th.participantUsername)
  );
  const activeThread = threads.find((th) => th.id === activeThreadId) || null;

  const followerNotifs = notifications.filter((n) => n.type === 'follow');
  const activityNotifs = notifications.filter((n) => n.type !== 'follow');
  const unreadFollowers = followerNotifs.filter((n) => !n.read).length;
  const unreadActivity = activityNotifs.filter((n) => !n.read).length;

  const latestFollower = followerNotifs[0];
  const latestActivity = activityNotifs[0];

  // -------------------- FULL CHAT PAGE --------------------
  if (activeThread) {
    const isBlocked = settings.blockedUsernames.includes(activeThread.participantUsername);

    const handleSendVoice = () => {
      if (!recordingVoice) {
        setRecordingVoice(true);
        return;
      }
      setRecordingVoice(false);
      onSendMessage(activeThread.id, 'Voice message (0:06)', { voiceDurationSec: 6 });
    };

    return (
      <div className="w-full h-full flex flex-col bg-white dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] pb-16">
        <header className="flex items-center justify-between gap-2 px-3 py-3 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onSelectThread(null)}
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 shrink-0"
              aria-label="Back to inbox"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <img
              src={activeThread.participantAvatar}
              alt={activeThread.participantName}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-display font-bold truncate">{activeThread.participantName}</p>
                {activeThread.isMuted && <BellOff className="w-3.5 h-3.5 text-zinc-400 shrink-0" />}
              </div>
              <p className="text-xs text-[#52545E] dark:text-zinc-400 truncate">
                @{activeThread.participantUsername}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowChatSettings(true)}
            aria-label="Chat settings"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 shrink-0"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </header>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {activeThread.messages.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <img
                src={activeThread.participantAvatar}
                alt={activeThread.participantName}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover mx-auto border border-zinc-200 dark:border-zinc-800"
              />
              <p className="font-display font-bold text-sm">{activeThread.participantName}</p>
              <p className="text-xs text-[#52545E] dark:text-zinc-400">
                Say hi or send a sticker to start chatting!
              </p>
              <button
                type="button"
                onClick={() => onSendMessage(activeThread.id, 'Hey! 👋')}
                className="px-4 py-1.5 rounded-full bg-[#FE2C55] text-white text-xs font-bold"
              >
                Wave 👋
              </button>
            </div>
          ) : (
            activeThread.messages.map((m, idx) => {
              const isLastMine =
                m.sender === 'me' && idx === activeThread.messages.length - 1;
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.sender === 'me' ? 'items-end' : 'items-start'}`}
                >
                  {m.stickerLabel ? (
                    <div className="px-4 py-2.5 rounded-2xl bg-gradient-to-tr from-[#FE2C55] to-[#25F4EE] text-white font-display font-extrabold text-sm shadow-md">
                      {m.stickerLabel}
                    </div>
                  ) : (
                    <div
                      className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm space-y-2 ${
                        m.sender === 'me'
                          ? 'bg-[#FE2C55] text-white rounded-br-sm'
                          : 'bg-[#F1F1F2] dark:bg-zinc-800 text-[#161823] dark:text-white rounded-bl-sm'
                      }`}
                    >
                      {m.imageUrl && (
                        <img
                          src={m.imageUrl}
                          alt="Sent photo"
                          className="w-48 max-w-full rounded-xl object-cover"
                        />
                      )}
                      {m.voiceDurationSec && (
                        <button
                          type="button"
                          onClick={() =>
                            setPlayingVoiceId((cur) => (cur === m.id ? null : m.id))
                          }
                          className="flex items-center gap-2.5 min-w-[150px]"
                        >
                          <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                            {playingVoiceId === m.id ? (
                              <Volume2 className="w-4 h-4 animate-pulse" />
                            ) : (
                              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                            )}
                          </span>
                          <div className="flex-1 flex items-center gap-0.5 h-4">
                            {[4, 10, 7, 13, 8, 12, 5, 9, 6].map((h, barIdx) => (
                              <span
                                key={barIdx}
                                className="flex-1 rounded-full bg-current opacity-85"
                                style={{ height: `${h}px` }}
                              />
                            ))}
                          </div>
                          <span className="text-[11px] font-semibold tabular-nums">
                            0:0{m.voiceDurationSec}
                          </span>
                        </button>
                      )}
                      {m.videoId && (
                        <button
                          type="button"
                          onClick={() => onPlayVideoById(m.videoId!)}
                          className="relative w-40 aspect-[3/4] rounded-xl overflow-hidden bg-black block text-left"
                        >
                          {m.videoThumb && (
                            <img
                              src={m.videoThumb}
                              alt={m.videoTitle || 'Shared video'}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          )}
                          <div className="absolute inset-0 bg-black/35 flex flex-col justify-between p-2">
                            <span className="w-8 h-8 rounded-full bg-white/90 text-black flex items-center justify-center self-center my-auto">
                              <Play className="w-4 h-4 fill-black ml-0.5" />
                            </span>
                            <p className="text-[11px] font-semibold text-white line-clamp-2">
                              {m.videoTitle || 'Watch video'}
                            </p>
                          </div>
                        </button>
                      )}
                      {m.text && !m.voiceDurationSec && <p>{m.text}</p>}
                    </div>
                  )}
                  <span className="text-[10px] text-zinc-400 mt-1 px-1">
                    {m.time}
                    {isLastMine && settings.readReceipts !== false ? ' · Seen' : ''}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Emoji / Sticker Trays */}
        {showEmojiTray && (
          <div className="px-3 py-2 border-t border-zinc-200 dark:border-zinc-800 bg-[#F8F8F8] dark:bg-zinc-900 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {CHAT_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setMsgText((prev) => `${prev}${em}`)}
                className="text-xl px-1.5 py-1 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 shrink-0"
              >
                {em}
              </button>
            ))}
          </div>
        )}

        {showStickerTray && (
          <div className="px-3 py-2.5 border-t border-zinc-200 dark:border-zinc-800 bg-[#F8F8F8] dark:bg-zinc-900 grid grid-cols-4 gap-1.5">
            {CHAT_STICKERS.map((stk) => (
              <button
                key={stk}
                type="button"
                onClick={() => {
                  onSendMessage(activeThread.id, `Sticker: ${stk}`, { stickerLabel: stk });
                  setShowStickerTray(false);
                }}
                className="py-2 px-1.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-[11px] font-bold hover:border-[#FE2C55]"
              >
                {stk}
              </button>
            ))}
          </div>
        )}

        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === 'string') {
                onSendMessage(activeThread.id, 'Sent a photo', { imageUrl: reader.result });
              }
            };
            reader.readAsDataURL(file);
            e.target.value = '';
          }}
        />
        <input
          ref={videoFileInputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            onSendMessage(activeThread.id, `Sent video clip: ${file.name}`);
            e.target.value = '';
          }}
        />

        {/* Composer Bar: Text, Photo, Video, Voice, Emoji, Sticker */}
        {isBlocked ? (
          <div className="p-3 border-t border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-500">
            You blocked @{activeThread.participantUsername}. Unblock in Settings to send messages.
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!msgText.trim()) return;
              onSendMessage(activeThread.id, msgText.trim());
              setMsgText('');
              setShowEmojiTray(false);
            }}
            className="p-2.5 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5 bg-white dark:bg-[#0B0B0F]"
          >
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              aria-label="Send photo"
              className="w-8 h-8 rounded-full bg-[#F1F1F2] dark:bg-zinc-900 flex items-center justify-center shrink-0 hover:bg-zinc-200 dark:hover:bg-zinc-800"
            >
              <ImagePlus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowVideoPicker(true)}
              aria-label="Send video"
              className="w-8 h-8 rounded-full bg-[#F1F1F2] dark:bg-zinc-900 flex items-center justify-center shrink-0 hover:bg-zinc-200 dark:hover:bg-zinc-800"
            >
              <Video className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleSendVoice}
              aria-label={recordingVoice ? 'Send voice message' : 'Record voice message'}
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                recordingVoice
                  ? 'bg-[#FE2C55] text-white animate-pulse'
                  : 'bg-[#F1F1F2] dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800'
              }`}
            >
              <Mic className="w-4 h-4" />
            </button>

            <div className="flex-1 relative flex items-center">
              <input
                type="text"
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder={recordingVoice ? 'Tap mic to send voice note...' : 'Send a message...'}
                className="w-full pl-3.5 pr-16 py-2 rounded-full bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
              />
              <div className="absolute right-2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowEmojiTray((v) => !v);
                    setShowStickerTray(false);
                  }}
                  aria-label="Emoji"
                  className="p-1 text-zinc-500 hover:text-[#FE2C55]"
                >
                  <Smile className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowStickerTray((v) => !v);
                    setShowEmojiTray(false);
                  }}
                  aria-label="Stickers"
                  className="p-1 text-zinc-500 hover:text-[#FE2C55]"
                >
                  <Sparkles className="w-4 h-4" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-9 h-9 rounded-full bg-[#FE2C55] text-white flex items-center justify-center shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* Share Video Picker Modal */}
        {showVideoPicker && (
          <div
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center"
            onClick={() => setShowVideoPicker(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white dark:bg-[#14141B] text-[#161823] dark:text-white rounded-t-3xl sm:rounded-2xl p-4 max-h-[74vh] flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <h3 className="font-display font-bold text-sm">Send a Video</h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => videoFileInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-lg bg-[#FE2C55] text-white text-xs font-bold"
                  >
                    Upload Video
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowVideoPicker(false)}
                    className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto grid grid-cols-3 gap-2 pt-3">
                {videos.filter((v) => !v.isPrivate).slice(0, 12).map((vid) => (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => {
                      onSendMessage(activeThread.id, `Shared @${vid.creatorUsername}'s video`, {
                        videoId: vid.id,
                        videoTitle: vid.caption,
                        videoThumb: vid.posterUrl || vid.creatorAvatar,
                      });
                      setShowVideoPicker(false);
                    }}
                    className="relative aspect-[3/4] rounded-xl overflow-hidden bg-zinc-900 text-left"
                  >
                    {vid.posterUrl && (
                      <img
                        src={vid.posterUrl}
                        alt={vid.caption}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <p className="absolute bottom-1.5 left-1.5 right-1.5 text-[10px] font-semibold text-white line-clamp-2">
                      @{vid.creatorUsername}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Per-Chat Settings Modal: Mute, Read receipts, Block, Report, Delete chat */}
        {showChatSettings && (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center"
            onClick={() => setShowChatSettings(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white dark:bg-[#14141B] text-[#161823] dark:text-white rounded-t-3xl sm:rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
                <h3 className="font-display font-bold text-base">Chat Settings</h3>
                <button
                  type="button"
                  onClick={() => setShowChatSettings(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                <div className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <BellOff className="w-4 h-4 text-zinc-500" />
                    <span className="text-sm font-medium">Mute notifications</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(activeThread.isMuted)}
                    onClick={() => onToggleMuteThread(activeThread.id)}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                      activeThread.isMuted ? 'bg-[#FE2C55]' : 'bg-zinc-300 dark:bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                        activeThread.isMuted ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-zinc-500" />
                    <span className="text-sm font-medium">Read receipts</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.readReceipts !== false}
                    onClick={() =>
                      onUpdateSettings({ readReceipts: settings.readReceipts === false })
                    }
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                      settings.readReceipts !== false
                        ? 'bg-[#FE2C55]'
                        : 'bg-zinc-300 dark:bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                        settings.readReceipts !== false ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onBlockUser(activeThread.participantUsername);
                    setShowChatSettings(false);
                    onSelectThread(null);
                  }}
                  className="w-full flex items-center gap-3 py-3 text-left text-sm font-medium hover:text-[#FE2C55]"
                >
                  <Ban className="w-4 h-4 text-zinc-500" />
                  <span>Block @{activeThread.participantUsername}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowChatSettings(false);
                    setShowReportModal(true);
                  }}
                  className="w-full flex items-center gap-3 py-3 text-left text-sm font-medium hover:text-[#FE2C55]"
                >
                  <Flag className="w-4 h-4 text-zinc-500" />
                  <span>Report user</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onDeleteThread(activeThread.id);
                    setShowChatSettings(false);
                    onSelectThread(null);
                  }}
                  className="w-full flex items-center gap-3 py-3 text-left text-sm font-bold text-[#FE2C55]"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete chat</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Report Reason Modal */}
        {showReportModal && (
          <div
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowReportModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-white dark:bg-[#14141B] text-[#161823] dark:text-white rounded-2xl p-5 space-y-3"
            >
              <h3 className="font-display font-bold text-base">
                Report @{activeThread.participantUsername}
              </h3>
              <div className="space-y-2">
                {REPORT_REASONS.map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => {
                      setShowReportModal(false);
                      onNotifyToast(`Reported @${activeThread.participantUsername} for ${reason}`);
                    }}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-xs font-semibold"
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // -------------------- ACTIVITY SUB-PAGE (Likes, Comments, Followers, Mentions) --------------------
  if (subView === 'activity') {
    const filteredNotifications = notifications.filter((n) => {
      if (activityFilter === 'likes') return n.type === 'like';
      if (activityFilter === 'comments') return n.type === 'comment';
      if (activityFilter === 'followers') return n.type === 'follow';
      if (activityFilter === 'mentions') return n.type === 'mention';
      return true;
    });

    return (
      <div className="w-full h-full flex flex-col bg-white dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] pb-20">
        <header className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setSubView('main')}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
            aria-label="Back to inbox"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display font-bold text-base">All activity</h1>
          <button
            type="button"
            onClick={onMarkAllRead}
            className="text-xs font-bold text-[#FE2C55] hover:underline"
          >
            Mark read
          </button>
        </header>

        <div className="flex items-center gap-2 px-4 py-3 overflow-x-auto no-scrollbar border-b border-zinc-200 dark:border-zinc-800">
          {[
            { id: 'all' as const, label: 'All' },
            { id: 'likes' as const, label: 'Likes' },
            { id: 'comments' as const, label: 'Comments' },
            { id: 'followers' as const, label: 'Followers' },
            { id: 'mentions' as const, label: 'Mentions' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActivityFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                activityFilter === tab.id
                  ? 'bg-[#161823] dark:bg-white text-white dark:text-[#161823]'
                  : 'bg-[#F1F1F2] dark:bg-zinc-900 text-[#52545E] dark:text-zinc-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 divide-y divide-zinc-100 dark:divide-zinc-800/80">
          {filteredNotifications.map((n) => (
            <div
              key={n.id}
              className={`flex items-center justify-between gap-3 py-3 px-1 ${
                !n.read ? 'bg-[#FE2C55]/[0.03]' : ''
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="relative shrink-0">
                  <img
                    src={n.actorAvatar}
                    alt={n.actorName}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-cover"
                  />
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center text-white border-2 border-white dark:border-[#0B0B0F] ${
                      n.type === 'like'
                        ? 'bg-[#FE2C55]'
                        : n.type === 'follow'
                        ? 'bg-[#20D5EC]'
                        : 'bg-indigo-500'
                    }`}
                  >
                    {n.type === 'like' ? (
                      <Heart className="w-2.5 h-2.5 fill-current" />
                    ) : n.type === 'follow' ? (
                      <UserPlus className="w-2.5 h-2.5" />
                    ) : (
                      <MessageCircle className="w-2.5 h-2.5" />
                    )}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm leading-snug">
                    <span className="font-semibold mr-1">{n.actorName}</span>
                    <span className="text-[#52545E] dark:text-zinc-300">{n.message}</span>
                  </p>
                  <span className="text-xs text-zinc-400">{n.timeAgo}</span>
                </div>
              </div>

              {n.type === 'follow' ? (
                <button
                  type="button"
                  onClick={() => onToggleFollowBack(n.id, n.actorUsername)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                    n.isFollowingBack
                      ? 'bg-zinc-200 dark:bg-zinc-800 text-[#161823] dark:text-white'
                      : 'bg-[#FE2C55] text-white'
                  }`}
                >
                  {n.isFollowingBack ? 'Friends' : 'Follow back'}
                </button>
              ) : (
                n.videoThumb &&
                n.videoId && (
                  <button
                    type="button"
                    onClick={() => onPlayVideoById(n.videoId!)}
                    className="w-11 h-14 rounded-lg overflow-hidden bg-zinc-900 shrink-0"
                  >
                    <img
                      src={n.videoThumb}
                      alt="Video thumbnail"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                )
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // -------------------- MESSAGE REQUESTS SUB-PAGE --------------------
  if (subView === 'requests') {
    return (
      <div className="w-full h-full flex flex-col bg-white dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] pb-20">
        <header className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setSubView('main')}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display font-bold text-base">Message requests</h1>
          <div className="w-9" />
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {requestThreads.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#52545E] dark:text-zinc-400">
              No pending message requests.
            </div>
          ) : (
            requestThreads.map((req) => (
              <div
                key={req.id}
                className="p-3 rounded-2xl bg-[#F8F8F8] dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-2.5"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={req.participantAvatar}
                    alt={req.participantName}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-bold text-sm truncate">{req.participantName}</p>
                    <p className="text-xs text-[#52545E] dark:text-zinc-400 truncate">
                      {req.lastMessage} · {req.timeAgo}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onDeleteThread(req.id)}
                    className="flex-1 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-xs font-bold"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onAcceptRequest(req.id);
                      setSubView('main');
                      onSelectThread(req.id);
                    }}
                    className="flex-1 py-2 rounded-xl bg-[#FE2C55] text-white text-xs font-bold"
                  >
                    Accept
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // -------------------- MAIN TIKTOK INBOX SCREEN --------------------
  const q = searchQuery.trim().toLowerCase();
  const filteredThreads = visibleThreads.filter(
    (th) =>
      !q ||
      th.participantName.toLowerCase().includes(q) ||
      th.lastMessage.toLowerCase().includes(q)
  );

  return (
    <div className="w-full h-full overflow-y-auto bg-white dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] pb-24">
      <div className="max-w-4xl mx-auto">
        {/* 1. TOP BAR: Friends icon left, Inbox title center with green dot, Search + Settings right */}
        <header className="sticky top-0 z-20 bg-white/95 dark:bg-[#0B0B0F]/95 backdrop-blur-md px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onOpenFriends}
            aria-label="Friends"
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <Users className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-1.5">
            <h1 className="font-display font-bold text-lg tracking-tight">{t(lang, 'inbox')}</h1>
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" aria-hidden="true" />
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowInboxSettings(true)}
              aria-label="Inbox settings"
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <Settings className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setShowSearchBar((s) => !s)}
              aria-label="Search inbox"
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>
        </header>

        {showSearchBar && (
          <div className="px-4 pb-3">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chats..."
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* 2. STORIES ROW: Create with "Coffee or tea?" bubble + blue +, then user stories with green ring */}
        <div className="px-4 pt-3 pb-4 flex items-end gap-4 overflow-x-auto no-scrollbar">
          {/* Create Story */}
          <div className="flex flex-col items-center shrink-0">
            <button
              type="button"
              onClick={onOpenCreateStory}
              className="relative mb-1 px-2.5 py-0.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shadow text-[10px] font-semibold whitespace-nowrap"
            >
              Coffee or tea?
            </button>
            <button
              type="button"
              onClick={onOpenCreateStory}
              className="relative w-16 h-16 rounded-full"
            >
              <img
                src={user.avatar}
                alt="Create story"
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
              />
              <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-[#20D5EC] text-white border-2 border-white dark:border-[#0B0B0F] flex items-center justify-center shadow">
                <Plus className="w-3 h-3 stroke-[3]" />
              </span>
            </button>
            <span className="text-[11px] font-medium mt-1.5 text-[#52545E] dark:text-zinc-400">
              Create
            </span>
          </div>

          {/* User Stories with Green Ring */}
          {INBOX_STORIES.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setActiveStory(st)}
              className="flex flex-col items-center shrink-0"
            >
              <div className="w-16 h-16 rounded-full p-[2.5px] ring-2 ring-emerald-500">
                <img
                  src={st.avatar}
                  alt={st.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full rounded-full object-cover border-2 border-white dark:border-[#0B0B0F]"
                />
              </div>
              <span className="text-[11px] font-medium mt-1.5 max-w-[68px] truncate">
                {st.name}
              </span>
            </button>
          ))}
        </div>

        {/* 3 & 4. NOTIFICATION ROWS 1 & 2 */}
        <div className="px-4 space-y-1">
          {/* NOTIFICATION ROW 1: @hcvb tz started following you, blue followers icon, red badge 1 */}
          <button
            type="button"
            onClick={() => {
              setActivityFilter('followers');
              setSubView('activity');
            }}
            className="w-full flex items-center justify-between gap-3 py-2.5 px-1 rounded-xl hover:bg-[#F8F8F8] dark:hover:bg-zinc-900 text-left transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-12 h-12 shrink-0">
                <img
                  src={latestFollower?.actorAvatar || ASSET_IMAGES.zaraAvatar}
                  alt={latestFollower?.actorName || 'New followers'}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#20D5EC] text-white border-2 border-white dark:border-[#0B0B0F] flex items-center justify-center">
                  <Users className="w-2.5 h-2.5" />
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">New followers</p>
                <p className="text-xs text-[#52545E] dark:text-zinc-400 truncate">
                  {latestFollower
                    ? `${latestFollower.actorName} ${latestFollower.message}`
                    : '@hcvb tz started following you'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {unreadFollowers > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#FE2C55] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {unreadFollowers}
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-zinc-400" />
            </div>
          </button>

          {/* NOTIFICATION ROW 2: Activity & new followers — chiweka liked your photos, pink lightning icon, red badge 9 */}
          <button
            type="button"
            onClick={() => {
              setActivityFilter('all');
              setSubView('activity');
            }}
            className="w-full flex items-center justify-between gap-3 py-2.5 px-1 rounded-xl hover:bg-[#F8F8F8] dark:hover:bg-zinc-900 text-left transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-full bg-[#FE2C55] text-white flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 fill-white" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">Activity & new followers</p>
                <p className="text-xs text-[#52545E] dark:text-zinc-400 truncate">
                  {latestActivity
                    ? `${latestActivity.actorName} ${latestActivity.message}`
                    : 'chiweka liked your photos'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {unreadActivity > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#FE2C55] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {unreadActivity}
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-zinc-400" />
            </div>
          </button>

          {/* Message Requests quick row if any */}
          {requestThreads.length > 0 && (
            <button
              type="button"
              onClick={() => setSubView('requests')}
              className="w-full flex items-center justify-between gap-3 py-2.5 px-1 rounded-xl hover:bg-[#F8F8F8] dark:hover:bg-zinc-900 text-left transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-full bg-[#F1F1F2] dark:bg-zinc-800 flex items-center justify-center shrink-0">
                  <Inbox className="w-5 h-5 text-[#161823] dark:text-white" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">Message requests</p>
                  <p className="text-xs text-[#52545E] dark:text-zinc-400 truncate">
                    {requestThreads[0].participantName}: {requestThreads[0].lastMessage}
                  </p>
                </div>
              </div>
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#FE2C55] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                {requestThreads.length}
              </span>
            </button>
          )}
        </div>

        {/* 5 & 6. CHAT LIST: Profile photo, Name, Last message, Time, Camera or Wave hand icon on right */}
        <div className="px-4 mt-2 divide-y divide-zinc-100/80 dark:divide-zinc-900">
          {filteredThreads.map((th) => {
            const isWave = th.rightAction === 'wave' || th.lastMessage.startsWith('Say hi');
            return (
              <div
                key={th.id}
                className="flex items-center justify-between gap-3 py-2.5 px-1 rounded-xl hover:bg-[#F8F8F8] dark:hover:bg-zinc-900 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectThread(th.id)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left"
                >
                  <img
                    src={th.participantAvatar}
                    alt={th.participantName}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-bold truncate">{th.participantName}</p>
                      {th.isMuted && <BellOff className="w-3 h-3 text-zinc-400 shrink-0" />}
                    </div>
                    <p className="text-xs text-[#52545E] dark:text-zinc-400 truncate">
                      {th.lastMessage} · {th.timeAgo}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  {th.unreadCount > 0 && (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#FE2C55] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                      {th.unreadCount}
                    </span>
                  )}
                  {isWave ? (
                    <button
                      type="button"
                      onClick={() => {
                        onSendMessage(th.id, 'Hey! 👋');
                        onSelectThread(th.id);
                      }}
                      aria-label={`Say hi to ${th.participantName}`}
                      className="w-9 h-9 rounded-full bg-[#F1F1F2] dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center text-base"
                    >
                      👋
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectThread(th.id)}
                      aria-label={`Send photo or video to ${th.participantName}`}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800"
                    >
                      <Camera className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Story Viewer Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-50 bg-black flex flex-col justify-between p-4 text-white"
          onClick={() => setActiveStory(null)}
        >
          <div className="flex items-center justify-between pt-2" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2.5">
              <img
                src={activeStory.avatar}
                alt={activeStory.name}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-white"
              />
              <div>
                <p className="text-sm font-bold">{activeStory.name}</p>
                <p className="text-[11px] text-white/70">@{activeStory.username} · Story</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveStory(null)}
              className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="flex-1 my-4 rounded-3xl overflow-hidden relative flex items-center justify-center bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeStory.avatar}
              alt={activeStory.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-4 bottom-8 text-center">
              <span className="px-4 py-2 rounded-2xl bg-black/65 backdrop-blur-md text-sm font-bold">
                {activeStory.caption}
              </span>
            </div>
          </div>

          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!storyReply.trim()) return;
              onNotifyToast(`Sent story reply to ${activeStory.name}`);
              setStoryReply('');
              setActiveStory(null);
            }}
            className="flex items-center gap-2 pb-2"
          >
            <input
              type="text"
              value={storyReply}
              onChange={(e) => setStoryReply(e.target.value)}
              placeholder={`Reply to ${activeStory.name}...`}
              className="flex-1 px-4 py-2.5 rounded-full bg-white/15 text-sm text-white placeholder:text-white/60 focus:outline-none"
            />
            <button
              type="submit"
              className="w-10 h-10 rounded-full bg-[#FE2C55] flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* INBOX SETTINGS MODAL: Message requests, Who can message you, Notifications On/Off, Read receipts */}
      {showInboxSettings && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center"
          onClick={() => setShowInboxSettings(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#14141B] text-[#161823] dark:text-[#F5F5F7] rounded-t-3xl sm:rounded-2xl p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="font-display font-bold text-base">Inbox & Message Settings</h2>
              <button
                type="button"
                onClick={() => setShowInboxSettings(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowInboxSettings(false);
                setSubView('requests');
              }}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-[#F8F8F8] dark:bg-zinc-900"
            >
              <span className="text-sm font-semibold">Message requests</span>
              <span className="text-xs font-bold text-[#FE2C55]">
                {requestThreads.length} pending
              </span>
            </button>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#52545E] dark:text-zinc-400">
                Who can send you direct messages
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'everyone', label: 'Everyone' },
                    { id: 'friends', label: 'Friends' },
                    { id: 'no_one', label: 'No one' },
                  ] as { id: PrivacyAudience; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ whoCanMessage: opt.id })}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border ${
                      settings.whoCanMessage === opt.id
                        ? 'border-[#FE2C55] bg-[#FE2C55]/10 text-[#FE2C55]'
                        : 'border-zinc-200 dark:border-zinc-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium">Direct message notifications</p>
                  <p className="text-[11px] text-zinc-500">Alerts for new messages & requests</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.dmNotifications}
                  onClick={() => onUpdateSettings({ dmNotifications: !settings.dmNotifications })}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                    settings.dmNotifications ? 'bg-[#FE2C55]' : 'bg-zinc-300 dark:bg-zinc-700'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      settings.dmNotifications ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium">Read status (Read receipts)</p>
                  <p className="text-[11px] text-zinc-500">Show when messages are seen</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.readReceipts !== false}
                  onClick={() =>
                    onUpdateSettings({ readReceipts: settings.readReceipts === false })
                  }
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                    settings.readReceipts !== false
                      ? 'bg-[#FE2C55]'
                      : 'bg-zinc-300 dark:bg-zinc-700'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      settings.readReceipts !== false ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
