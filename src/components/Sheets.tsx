import React, { useEffect, useRef, useState } from 'react';
import {
  AtSign,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crown,
  Download,
  Flag,
  Grid3X3,
  Heart,
  ImagePlus,
  Link2,
  Lock,
  MessageCircle,
  MessageSquare,
  MoreHorizontal,
  Music2,
  Pause,
  Pin,
  Play,
  Repeat2,
  Send,
  Share2,
  Smile,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CommentItem,
  CreatorSummary,
  LanguageCode,
  MessageThread,
  SoundTrack,
  UserProfile,
  VideoItem,
} from '../types';
import { soundEngine } from '../utils/audio';
import { formatCount } from '../utils/format';
import { t } from '../utils/i18n';
import { VideoCard } from './VideoCard';

export interface CommentPayload {
  text: string;
  stickerLabel?: string;
  stickerEmoji?: string;
  stickerColor?: string;
  gifTitle?: string;
  gifColor?: string;
  photoUrl?: string;
}

const COMMENT_EMOJI_TABS: { id: string; label: string; emojis: string[] }[] = [
  {
    id: 'smileys',
    label: 'Smileys',
    emojis: ['😂', '🔥', '😍', '😭', '🤣', '🤩', '🥳', '🤯', '😎', '🥹', '😤', '🙌', '👏', '💯', '✨', '💀'],
  },
  {
    id: 'love',
    label: 'Love',
    emojis: ['❤️', '🩷', '💖', '💘', '💝', '🥰', '😘', '🫶', '💕', '💓', '🌹', '🦋', '💫', '🫂', '💋', '❣️'],
  },
  {
    id: 'hands',
    label: 'Hands',
    emojis: ['👍', '🙌', '👏', '🤝', '✌️', '🤞', '🤟', '🤘', '👌', '🤌', '💪', '🙏', '👋', '🫡', '🫶', '👆'],
  },
  {
    id: 'party',
    label: 'Party',
    emojis: ['🎉', '🥳', '🪩', '🎶', '🎧', '🎤', '💃', '🕺', '⚡', '🏆', '🥇', '🚀', '🌟', '💎', '👑', '🎊'],
  },
];

type CommentStickerCat = 'Trending' | 'Emoji' | 'GIF' | 'Love' | 'Funny' | 'Reaction';

const COMMENT_STICKERS: Record<
  Exclude<CommentStickerCat, 'GIF'>,
  { label: string; emoji: string; color: string; isVipOnly?: boolean }[]
> = {
  Trending: [
    { label: 'VIP CROWN', emoji: '👑', color: '#D97706', isVipOnly: true },
    { label: 'GOLD VIP', emoji: '✨', color: '#B45309', isVipOnly: true },
    { label: 'PURE FIRE', emoji: '🔥', color: '#FE2C55' },
    { label: 'TOP TIER', emoji: '🏆', color: '#F59E0B' },
    { label: '100/100', emoji: '💯', color: '#10B981' },
    { label: 'ICONIC', emoji: '💎', color: '#EC4899', isVipOnly: true },
  ],
  Emoji: [
    { label: 'CRYING LAUGH', emoji: '😭', color: '#3B82F6' },
    { label: 'HEART EYES', emoji: '😍', color: '#FE2C55' },
    { label: 'MIND BLOWN', emoji: '🤯', color: '#8B5CF6' },
    { label: 'COOL VIBES', emoji: '😎', color: '#06B6D4' },
    { label: 'STAR STRUCK', emoji: '🤩', color: '#F59E0B' },
    { label: 'ROYALTY', emoji: '👑', color: '#D97706', isVipOnly: true },
  ],
  Love: [
    { label: 'LOVE THIS', emoji: '❤️', color: '#FE2C55' },
    { label: 'HEART YOU', emoji: '🫶', color: '#EC4899' },
    { label: 'SO CUTE', emoji: '🥹', color: '#F43F5E' },
    { label: 'OBSESSED', emoji: '💖', color: '#DB2777', isVipOnly: true },
    { label: 'BESTIES', emoji: '🫂', color: '#8B5CF6' },
    { label: 'ANGELIC', emoji: '😇', color: '#0EA5E9' },
  ],
  Funny: [
    { label: 'DEAD LOL', emoji: '💀', color: '#18181B' },
    { label: 'HAHAHA', emoji: '🤣', color: '#F59E0B' },
    { label: 'WHAT?!', emoji: '🤨', color: '#6366F1' },
    { label: 'CLOWNING', emoji: '🤡', color: '#EF4444' },
    { label: 'SIDE EYE', emoji: '👀', color: '#10B981' },
    { label: 'OOPS', emoji: '🫣', color: '#EC4899' },
  ],
  Reaction: [
    { label: 'W COMMENT', emoji: '🙌', color: '#10B981' },
    { label: 'SPEECHLESS', emoji: '😶', color: '#64748B' },
    { label: 'SALUTE', emoji: '🫡', color: '#0EA5E9' },
    { label: 'CHILLS', emoji: '🥶', color: '#06B6D4' },
    { label: 'REAL ONE', emoji: '🤝', color: '#F59E0B' },
    { label: 'BOOM', emoji: '💥', color: '#FE2C55' },
  ],
};

const COMMENT_GIFS: { title: string; badge: string; color: string; isVipOnly?: boolean }[] = [
  { title: 'VIP DROP', badge: '👑💎', color: '#D97706', isVipOnly: true },
  { title: 'MIC DROP', badge: '🎤💥', color: '#FE2C55' },
  { title: 'DANCE PARTY', badge: '💃🪩', color: '#8B5CF6' },
  { title: 'SO GOOD', badge: '🔥🙌', color: '#F59E0B' },
  { title: 'CHEF KISS', badge: '🤌✨', color: '#10B981' },
  { title: 'LOVE WAVE', badge: '💖🌊', color: '#EC4899', isVipOnly: true },
];

const QUICK_EMOJIS = ['😂', '🔥', '❤️', '😍', '😭', '🙌', '✨', '💯'];

/* -------------------- COMMENT SHEET -------------------- */
interface CommentSheetProps {
  video: VideoItem | null;
  creators: CreatorSummary[];
  currentUsername: string;
  isVip?: boolean;
  lang: LanguageCode;
  onClose: () => void;
  onOpenVip?: () => void;
  onAddComment: (videoId: string, payload: CommentPayload) => void;
  onAddReply: (videoId: string, commentId: string, payload: CommentPayload) => void;
  onToggleCommentLike: (videoId: string, commentId: string, replyId?: string) => void;
  onPinComment: (videoId: string, commentId: string) => void;
  onDeleteComment: (videoId: string, commentId: string) => void;
  onReportComment: (videoId: string, commentId: string) => void;
  onClickHashtag?: (tag: string) => void;
}

export const CommentSheet: React.FC<CommentSheetProps> = ({
  video,
  creators,
  currentUsername,
  isVip = false,
  lang,
  onClose,
  onOpenVip,
  onAddComment,
  onAddReply,
  onToggleCommentLike,
  onPinComment,
  onDeleteComment,
  onReportComment,
  onClickHashtag,
}) => {
  const [text, setText] = useState('');
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});
  const [drawerTab, setDrawerTab] = useState<'none' | 'emoji' | 'sticker' | 'mention'>('none');
  const [emojiCat, setEmojiCat] = useState('smileys');
  const [stickerCat, setStickerCat] = useState<CommentStickerCat>('Trending');
  const [pendingPhotoUrl, setPendingPhotoUrl] = useState<string | null>(null);
  const [menuComment, setMenuComment] = useState<CommentItem | null>(null);
  const [sheetToast, setSheetToast] = useState<string | null>(null);

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const mainInputRef = useRef<HTMLInputElement | null>(null);

  if (!video) return null;

  const commentsEnabled = video.allowComments !== false;
  const totalCount =
    video.comments.length +
    video.comments.reduce((acc, c) => acc + (c.replies ? c.replies.length : 0), 0);

  // Pinned comments always stay at top
  const orderedComments = [...video.comments].sort(
    (a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned))
  );

  const showToast = (msg: string) => {
    setSheetToast(msg);
    window.setTimeout(() => setSheetToast(null), 1800);
  };

  const handleSubmitMain = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if ((!trimmed && !pendingPhotoUrl) || !commentsEnabled) return;
    onAddComment(video.id, {
      text: trimmed,
      photoUrl: pendingPhotoUrl || undefined,
    });
    setText('');
    setPendingPhotoUrl(null);
    setDrawerTab('none');
  };

  const handleSubmitReply = (e: React.FormEvent, commentId: string) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed || !commentsEnabled) return;
    onAddReply(video.id, commentId, { text: trimmed });
    setReplyText('');
    setReplyTargetId(null);
    setExpandedReplies((prev) => ({ ...prev, [commentId]: true }));
  };

  const handlePickPhotoComment = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      let finalUrl = dataUrl;
      try {
        const res = await fetch('/api/media', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: `cmt_img_${Date.now()}`,
            dataUrl,
            kind: 'image',
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { url?: string };
          if (data.url) finalUrl = data.url;
        }
      } catch {
        // fallback to dataUrl
      }
      setPendingPhotoUrl(finalUrl);
      mainInputRef.current?.focus();
    };
    reader.readAsDataURL(file);
  };

  const startLongPress = (c: CommentItem) => {
    if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = window.setTimeout(() => {
      setMenuComment(c);
    }, 450);
  };

  const cancelLongPress = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const appendToActiveInput = (token: string) => {
    if (replyTargetId) {
      setReplyText((prev) => `${prev}${token}`);
    } else {
      setText((prev) => `${prev}${token}`);
    }
  };

  const renderRichText = (content: string) => {
    if (!content) return null;
    const tokens = content.split(/(\s+)/);
    return (
      <p className="text-sm mt-0.5 break-words leading-snug">
        {tokens.map((part, idx) => {
          if (part.startsWith('@') && part.length > 1) {
            return (
              <span key={idx} className="font-bold text-[#25F4EE] dark:text-[#25F4EE]">
                {part}
              </span>
            );
          }
          if (part.startsWith('#') && part.length > 1) {
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onClickHashtag?.(part.replace(/^#/, ''))}
                className="font-bold text-[#FE2C55] hover:underline"
              >
                {part}
              </button>
            );
          }
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        })}
      </p>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end justify-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-[#14141B] text-[#161823] dark:text-[#F5F5F7] rounded-t-3xl h-[76vh] flex flex-col overflow-hidden shadow-2xl relative"
      >
        <div className="w-10 h-1 bg-zinc-300 dark:bg-zinc-700 rounded-full mx-auto mt-2.5 shrink-0" />
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
          <div className="w-8" />
          <h2 className="font-display font-bold text-sm tabular-nums">
            {totalCount} {t(lang, 'comments')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comments"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* COMMENTS LIST */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {!commentsEnabled ? (
            <p className="text-center text-sm text-[#52545E] dark:text-zinc-400 py-10">
              Comments are turned off for this video.
            </p>
          ) : orderedComments.length === 0 ? (
            <p className="text-center text-sm text-[#52545E] dark:text-zinc-400 py-10">
              Be the first to comment with text, emoji, or stickers!
            </p>
          ) : (
            orderedComments.map((c) => {
              const replies = c.replies || [];
              const showReplies = Boolean(expandedReplies[c.id]) || replyTargetId === c.id;
              return (
                <div key={c.id} className="space-y-2">
                  <div
                    onPointerDown={() => startLongPress(c)}
                    onPointerUp={cancelLongPress}
                    onPointerLeave={cancelLongPress}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setMenuComment(c);
                    }}
                    className="flex items-start justify-between gap-3 select-none"
                  >
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <img
                        src={c.avatar}
                        alt={c.displayName}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-full object-cover shrink-0 border border-zinc-200 dark:border-zinc-800"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-[#52545E] dark:text-zinc-300">
                            @{c.username}
                          </span>
                          {(c.isVip || (c.username === currentUsername && isVip)) && (
                            <span
                              title="VIP Crown"
                              className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded-full bg-amber-400/20 text-amber-500 dark:text-amber-300 text-[10px] font-extrabold"
                            >
                              <Crown className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                              <span>👑</span>
                            </span>
                          )}
                          {c.username === video.creatorUsername && (
                            <span className="px-1.5 py-[1px] rounded bg-[#FE2C55]/15 text-[#FE2C55] text-[10px] font-bold">
                              Creator
                            </span>
                          )}
                          {c.isPinned && (
                            <span className="px-1.5 py-[1px] rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-bold inline-flex items-center gap-0.5">
                              <Pin className="w-2.5 h-2.5" /> Pinned
                            </span>
                          )}
                        </div>

                        {c.text && renderRichText(c.text)}

                        {/* Sticker Comment Card */}
                        {c.stickerLabel && (
                          <div
                            className="mt-1.5 inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-white font-display font-extrabold text-sm shadow-md"
                            style={{ backgroundColor: c.stickerColor || '#FE2C55' }}
                          >
                            <span className="text-2xl leading-none">{c.stickerEmoji || '✨'}</span>
                            <span>{c.stickerLabel}</span>
                          </div>
                        )}

                        {/* GIF Comment Card */}
                        {c.gifTitle && (
                          <div
                            className="mt-1.5 inline-flex flex-col items-start px-3.5 py-2.5 rounded-2xl text-white shadow-md min-w-[140px] relative overflow-hidden"
                            style={{
                              background: `linear-gradient(135deg, ${c.gifColor || '#8B5CF6'}, #111827)`,
                            }}
                          >
                            <span className="px-1.5 py-0.5 rounded bg-black/50 text-[9px] font-extrabold tracking-widest mb-1">
                              GIF
                            </span>
                            <span className="font-display font-extrabold text-sm flex items-center gap-1.5">
                              <span>{c.gifTitle}</span>
                              <span>{c.stickerEmoji || '⚡'}</span>
                            </span>
                          </div>
                        )}

                        {/* Photo Comment Attachment */}
                        {c.photoUrl && (
                          <img
                            src={c.photoUrl}
                            alt="Comment attachment"
                            referrerPolicy="no-referrer"
                            className="mt-1.5 w-36 h-36 rounded-xl object-cover border border-zinc-200 dark:border-zinc-700"
                          />
                        )}

                        <div className="flex items-center gap-3.5 mt-1 text-[11px] text-[#52545E] dark:text-zinc-400">
                          <span>{c.createdAt}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setReplyTargetId((prev) => (prev === c.id ? null : c.id));
                              setReplyText(`@${c.username} `);
                            }}
                            className="font-bold hover:text-[#161823] dark:hover:text-white"
                          >
                            Reply
                          </button>
                          <button
                            type="button"
                            onClick={() => setMenuComment(c)}
                            aria-label="Comment actions"
                            className="hover:text-[#161823] dark:hover:text-white"
                          >
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleCommentLike(video.id, c.id)}
                      className="flex flex-col items-center gap-0.5 text-zinc-400 hover:text-[#FE2C55] shrink-0 pt-1"
                    >
                      <Heart
                        className={`w-4 h-4 ${c.isLiked ? 'text-[#FE2C55] fill-[#FE2C55]' : ''}`}
                      />
                      <span className="text-[11px] tabular-nums">{c.likes}</span>
                    </button>
                  </div>

                  {/* INLINE REPLY BOX UNDER THAT COMMENT */}
                  {replyTargetId === c.id && (
                    <form
                      onSubmit={(e) => handleSubmitReply(e, c.id)}
                      className="ml-11 flex items-center gap-2 bg-[#F8F8F8] dark:bg-zinc-900 p-2 rounded-2xl border border-zinc-200 dark:border-zinc-800"
                    >
                      <input
                        type="text"
                        autoFocus
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={`Reply to @${c.username}...`}
                        className="flex-1 bg-transparent text-xs px-2 py-1 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setReplyTargetId(null)}
                        className="text-[11px] text-zinc-400 px-1.5"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={!replyText.trim()}
                        className="w-7 h-7 rounded-full bg-[#FE2C55] disabled:opacity-40 text-white flex items-center justify-center shrink-0"
                        aria-label="Send reply"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  )}

                  {/* REPLIES THREAD */}
                  {replies.length > 0 && (
                    <div className="ml-11 space-y-2.5">
                      {!showReplies ? (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedReplies((prev) => ({ ...prev, [c.id]: true }))
                          }
                          className="text-[11px] font-bold text-[#52545E] dark:text-zinc-400 flex items-center gap-1"
                        >
                          <span className="w-5 h-[1px] bg-zinc-400 inline-block" />
                          <span>
                            View {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
                          </span>
                        </button>
                      ) : (
                        <div className="space-y-2.5 border-l-2 border-zinc-200 dark:border-zinc-800 pl-3">
                          {replies.map((r) => (
                            <div key={r.id} className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2 min-w-0">
                                <img
                                  src={r.avatar}
                                  alt={r.displayName}
                                  referrerPolicy="no-referrer"
                                  className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5"
                                />
                                <div className="min-w-0">
                                  <p className="text-[11px] font-bold text-[#52545E] dark:text-zinc-400 flex items-center gap-1 flex-wrap">
                                    <span>@{r.username}</span>
                                    {(r.isVip || (r.username === currentUsername && isVip)) && (
                                      <span className="text-amber-400 text-[10px]">👑</span>
                                    )}
                                    <span className="font-normal">· {r.createdAt}</span>
                                  </p>
                                  {renderRichText(r.text)}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => onToggleCommentLike(video.id, c.id, r.id)}
                                className="flex flex-col items-center text-zinc-400 hover:text-[#FE2C55] shrink-0"
                              >
                                <Heart
                                  className={`w-3.5 h-3.5 ${
                                    r.isLiked ? 'text-[#FE2C55] fill-[#FE2C55]' : ''
                                  }`}
                                />
                                <span className="text-[10px] tabular-nums">{r.likes}</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* EXPANDABLE DRAWERS: @MENTIONS, FULL EMOJI KEYBOARD, STICKER & GIF LIBRARY */}
        {commentsEnabled && drawerTab === 'mention' && (
          <div className="px-3 py-2.5 border-t border-zinc-200 dark:border-zinc-800 bg-[#F8F8F8] dark:bg-zinc-900 space-y-2">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {creators.map((cr) => (
                <button
                  key={cr.id}
                  type="button"
                  onClick={() => {
                    appendToActiveInput(`@${cr.username} `);
                    setDrawerTab('none');
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold shrink-0"
                >
                  <img
                    src={cr.avatar}
                    alt={cr.displayName}
                    referrerPolicy="no-referrer"
                    className="w-4 h-4 rounded-full object-cover"
                  />
                  <span>@{cr.username}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px]">
              {['#shandeup', '#fyp', '#trending', '#viral', '#music', '#dance'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    appendToActiveInput(`${tag} `);
                    setDrawerTab('none');
                  }}
                  className="px-2.5 py-1 rounded-full bg-[#FE2C55]/10 text-[#FE2C55] font-bold shrink-0"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {commentsEnabled && drawerTab === 'emoji' && (
          <div className="border-t border-zinc-200 dark:border-zinc-800 bg-[#F8F8F8] dark:bg-zinc-900 p-3 space-y-2.5">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar text-xs font-bold">
              {COMMENT_EMOJI_TABS.map((et) => (
                <button
                  key={et.id}
                  type="button"
                  onClick={() => setEmojiCat(et.id)}
                  className={`px-3 py-1 rounded-full transition-colors ${
                    emojiCat === et.id
                      ? 'bg-[#161823] dark:bg-white text-white dark:text-black'
                      : 'bg-white dark:bg-zinc-800 text-zinc-500'
                  }`}
                >
                  {et.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {(COMMENT_EMOJI_TABS.find((t) => t.id === emojiCat) || COMMENT_EMOJI_TABS[0]).emojis.map(
                (em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => appendToActiveInput(em)}
                    className="h-9 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 text-xl flex items-center justify-center active:scale-90 transition-transform"
                  >
                    {em}
                  </button>
                )
              )}
            </div>
          </div>
        )}

        {commentsEnabled && drawerTab === 'sticker' && (
          <div className="border-t border-zinc-200 dark:border-zinc-800 bg-[#F8F8F8] dark:bg-zinc-900 p-3 space-y-2.5 max-h-56 flex flex-col">
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar text-xs font-bold border-b border-zinc-200 dark:border-zinc-800 pb-2 shrink-0">
              {(['Trending', 'Emoji', 'GIF', 'Love', 'Funny', 'Reaction'] as CommentStickerCat[]).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setStickerCat(cat)}
                    className={`whitespace-nowrap px-2.5 py-1 rounded-full transition-colors ${
                      stickerCat === cat
                        ? 'bg-[#FE2C55] text-white'
                        : 'text-[#52545E] dark:text-zinc-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>

            <div className="overflow-y-auto grid grid-cols-3 gap-2 pt-0.5">
              {stickerCat === 'GIF'
                ? COMMENT_GIFS.map((g) => {
                    const locked = Boolean(g.isVipOnly && !isVip);
                    return (
                      <button
                        key={g.title}
                        type="button"
                        onClick={() => {
                          if (locked) {
                            onOpenVip?.();
                            return;
                          }
                          onAddComment(video.id, {
                            text: '',
                            gifTitle: g.title,
                            gifColor: g.color,
                            stickerEmoji: g.badge,
                          });
                          setDrawerTab('none');
                        }}
                        className="relative p-2.5 rounded-xl text-white text-left font-display font-extrabold text-xs shadow active:scale-95 transition-transform"
                        style={{ background: `linear-gradient(135deg, ${g.color}, #18181b)` }}
                      >
                        {locked && (
                          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-amber-400 text-black text-[9px] font-extrabold flex items-center gap-0.5">
                            <Lock className="w-2.5 h-2.5" /> VIP
                          </span>
                        )}
                        <span className="block text-[9px] opacity-80">GIF</span>
                        <span className="block truncate">{g.title}</span>
                        <span className="text-base">{g.badge}</span>
                      </button>
                    );
                  })
                : COMMENT_STICKERS[stickerCat].map((stk) => {
                    const locked = Boolean(stk.isVipOnly && !isVip);
                    return (
                      <button
                        key={stk.label}
                        type="button"
                        onClick={() => {
                          if (locked) {
                            onOpenVip?.();
                            return;
                          }
                          onAddComment(video.id, {
                            text: '',
                            stickerLabel: stk.label,
                            stickerEmoji: stk.emoji,
                            stickerColor: stk.color,
                          });
                          setDrawerTab('none');
                        }}
                        className="relative p-2.5 rounded-xl text-white flex flex-col items-center gap-1 shadow active:scale-95 transition-transform"
                        style={{ backgroundColor: stk.color }}
                      >
                        {locked && (
                          <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-amber-400 text-black text-[9px] font-extrabold flex items-center gap-0.5">
                            <Lock className="w-2.5 h-2.5" /> VIP
                          </span>
                        )}
                        <span className="text-2xl leading-none">{stk.emoji}</span>
                        <span className="text-[10px] font-extrabold tracking-wide truncate max-w-full">
                          {stk.label}
                        </span>
                      </button>
                    );
                  })}
            </div>
          </div>
        )}

        {/* QUICK EMOJI BAR + PHOTO PREVIEW */}
        {commentsEnabled && (
          <div className="px-3 pt-2 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#14141B] space-y-2">
            {pendingPhotoUrl && (
              <div className="flex items-center gap-2 bg-[#F8F8F8] dark:bg-zinc-900 p-1.5 rounded-xl w-fit">
                <img
                  src={pendingPhotoUrl}
                  alt="Upload preview"
                  className="w-10 h-10 rounded-lg object-cover"
                />
                <button
                  type="button"
                  onClick={() => setPendingPhotoUrl(null)}
                  className="text-xs font-bold text-[#FE2C55] px-1.5"
                >
                  Remove
                </button>
              </div>
            )}

            <div className="flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
              {QUICK_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => appendToActiveInput(em)}
                  className="text-lg px-1.5 py-0.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-90 transition-transform"
                >
                  {em}
                </button>
              ))}
            </div>

            {/* BOTTOM COMMENT BAR: Add comment input left, @ Mention, Emoji, Sticker, Photo, Send right */}
            <form onSubmit={handleSubmitMain} className="pb-3 flex items-center gap-1.5">
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePickPhotoComment}
              />

              <div className="flex-1 flex items-center bg-[#F1F1F2] dark:bg-zinc-900 rounded-full px-3 py-1.5 gap-1.5 min-w-0">
                <input
                  ref={mainInputRef}
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Add comment..."
                  className="flex-1 bg-transparent text-sm py-1 focus:outline-none min-w-0"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDrawerTab((d) => (d === 'mention' ? 'none' : 'mention'))
                  }
                  aria-label="Mention creator"
                  className={`p-1 rounded-full ${
                    drawerTab === 'mention' ? 'text-[#FE2C55]' : 'text-zinc-500'
                  }`}
                >
                  <AtSign className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab((d) => (d === 'emoji' ? 'none' : 'emoji'))}
                  aria-label="Emoji keyboard"
                  className={`p-1 rounded-full ${
                    drawerTab === 'emoji' ? 'text-[#FE2C55]' : 'text-zinc-500'
                  }`}
                >
                  <Smile className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDrawerTab((d) => (d === 'sticker' ? 'none' : 'sticker'))
                  }
                  aria-label="Comment stickers"
                  className={`p-1 rounded-full ${
                    drawerTab === 'sticker' ? 'text-[#FE2C55]' : 'text-zinc-500'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  aria-label="Attach photo"
                  className="p-1 rounded-full text-zinc-500 hover:text-[#FE2C55]"
                >
                  <ImagePlus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="submit"
                disabled={!text.trim() && !pendingPhotoUrl}
                className="w-9 h-9 rounded-full bg-[#FE2C55] disabled:opacity-35 text-white flex items-center justify-center shrink-0"
                aria-label="Send comment"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* LONG-PRESS COMMENT ACTION SHEET: Like, Reply, Report, Delete, Pin, Copy */}
        {menuComment && (
          <div
            className="absolute inset-0 z-30 bg-black/60 backdrop-blur-xs flex items-end"
            onClick={() => setMenuComment(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-white dark:bg-[#181820] rounded-t-3xl p-4 pb-6 space-y-1.5 border-t border-zinc-200 dark:border-zinc-800"
            >
              <div className="flex items-center justify-between pb-2 mb-1 border-b border-zinc-200 dark:border-zinc-800">
                <span className="text-xs font-bold text-zinc-500">
                  @{menuComment.username}
                </span>
                <button
                  type="button"
                  onClick={() => setMenuComment(null)}
                  className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {[
                {
                  label: menuComment.isLiked ? 'Unlike' : 'Like',
                  icon: Heart,
                  action: () => {
                    onToggleCommentLike(video.id, menuComment.id);
                    setMenuComment(null);
                  },
                },
                {
                  label: 'Reply',
                  icon: MessageCircle,
                  action: () => {
                    setReplyTargetId(menuComment.id);
                    setReplyText(`@${menuComment.username} `);
                    setMenuComment(null);
                  },
                },
                {
                  label: menuComment.isPinned ? 'Unpin comment' : 'Pin comment',
                  icon: Pin,
                  action: () => {
                    onPinComment(video.id, menuComment.id);
                    setMenuComment(null);
                    showToast(menuComment.isPinned ? 'Unpinned' : 'Pinned comment to top');
                  },
                },
                {
                  label: 'Copy comment',
                  icon: Copy,
                  action: () => {
                    const txt =
                      menuComment.text || menuComment.stickerLabel || menuComment.gifTitle || '';
                    navigator.clipboard?.writeText(txt).catch(() => {});
                    setMenuComment(null);
                    showToast('Copied comment');
                  },
                },
                {
                  label: 'Report comment',
                  icon: Flag,
                  action: () => {
                    onReportComment(video.id, menuComment.id);
                    setMenuComment(null);
                    showToast('Comment reported');
                  },
                },
                {
                  label:
                    menuComment.username === currentUsername || video.creatorUsername === currentUsername
                      ? 'Delete comment'
                      : 'Delete',
                  icon: Trash2,
                  danger: true,
                  action: () => {
                    onDeleteComment(video.id, menuComment.id);
                    setMenuComment(null);
                    showToast('Comment deleted');
                  },
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.action}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
                      item.danger ? 'text-[#FE2C55]' : ''
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {sheetToast && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-40 px-3.5 py-1.5 rounded-full bg-black/85 text-white text-xs font-semibold shadow-lg">
            {sheetToast}
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------- SHARE SHEET -------------------- */
interface ShareSheetProps {
  video: VideoItem | null;
  threads: MessageThread[];
  lang: LanguageCode;
  allowDownload?: boolean;
  isVip?: boolean;
  onOpenVip?: () => void;
  onDownloadNoWatermark?: (video: VideoItem) => void;
  onClose: () => void;
  onToggleRepost: (videoId: string) => void;
  onSaveOffline: (videoId: string) => void;
  onSendToThread: (threadId: string, video: VideoItem) => void;
  onIncrementShare: (videoId: string) => void;
}

export const ShareSheet: React.FC<ShareSheetProps> = ({
  video,
  threads,
  lang,
  allowDownload = true,
  isVip = false,
  onOpenVip,
  onDownloadNoWatermark,
  onClose,
  onToggleRepost,
  onSaveOffline,
  onSendToThread,
  onIncrementShare,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [sentIds, setSentIds] = useState<string[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  if (!video) return null;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 1800);
  };

  const handleCopy = () => {
    const url = `${window.location.origin}/?v=${video.id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    onIncrementShare(video.id);
    setCopied(true);
    showToast('Link copied to clipboard');
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(`Check out this video on SHANDE UP: ${video.caption} ${window.location.origin}/?v=${video.id}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
    onIncrementShare(video.id);
    showToast('Opened WhatsApp');
  };

  const handleEmail = () => {
    const subject = encodeURIComponent(`Awesome video on SHANDE UP`);
    const body = encodeURIComponent(`Check this out: ${video.caption}\n${window.location.origin}/?v=${video.id}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
    onIncrementShare(video.id);
  };

  const handleSMS = () => {
    const body = encodeURIComponent(`Check this video on SHANDE UP: ${window.location.origin}/?v=${video.id}`);
    window.location.href = `sms:?body=${body}`;
    onIncrementShare(video.id);
  };

  const filteredThreads = threads.filter((th) =>
    th.participantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    th.participantUsername.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-[#14141B] text-[#161823] dark:text-[#F5F5F7] rounded-t-3xl sm:rounded-2xl p-4 pb-7 space-y-4 shadow-2xl relative"
      >
        <div className="flex items-center justify-between pb-1">
          <div className="w-8" />
          <h2 className="font-display font-bold text-sm tracking-tight">Send to</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share sheet"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1. Search Bar under Send to title */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search friends or apps..."
            className="w-full h-10 pl-3.5 pr-4 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-xs font-medium focus:outline-none placeholder:text-zinc-400"
          />
        </div>

        {/* 2. Send to Friends Row (48px round avatars, names not cut off) */}
        <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800">
          <p className="text-[11px] font-semibold text-[#52545E] dark:text-zinc-400 mb-2">
            Send to friends
          </p>
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
            {filteredThreads.map((th) => {
              const sent = sentIds.includes(th.id);
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => {
                    if (!sent) {
                      onSendToThread(th.id, video);
                      setSentIds((prev) => [...prev, th.id]);
                      showToast(`Sent to @${th.participantUsername}`);
                    }
                  }}
                  className="flex flex-col items-center gap-1.5 min-w-[64px] max-w-[64px] shrink-0"
                >
                  <div className="relative">
                    <img
                      src={th.participantAvatar}
                      alt={th.participantName}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shadow-sm"
                    />
                    {sent && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-center truncate w-full leading-tight">
                    {sent ? 'Sent' : th.participantName.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Row 1: WhatsApp, Copy link, WhatsApp Business, Email, SMS, Repost, No Watermark, More */}
        <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800">
          <p className="text-[11px] font-semibold text-[#52545E] dark:text-zinc-400 mb-2">
            Share and Apps
          </p>
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
            {/* WhatsApp */}
            <button
              type="button"
              onClick={handleWhatsApp}
              className="flex flex-col items-center gap-1.5 min-w-[64px] shrink-0"
            >
              <div className="w-12 h-12 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-emerald-600 shadow-sm">
                <MessageCircle className="w-5 h-5 fill-emerald-500 text-white" />
              </div>
              <span className="text-[10px] font-medium text-center truncate max-w-[64px]">WhatsApp</span>
            </button>

            {/* Copy Link */}
            <button
              type="button"
              onClick={handleCopy}
              className="flex flex-col items-center gap-1.5 min-w-[64px] shrink-0"
            >
              <div className="w-12 h-12 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-[#161823] dark:text-white shadow-sm">
                {copied ? <Check className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
              </div>
              <span className="text-[10px] font-medium text-center truncate max-w-[64px]">
                {copied ? 'Copied' : 'Copy link'}
              </span>
            </button>

            {/* WhatsApp Business */}
            <button
              type="button"
              onClick={handleWhatsApp}
              className="flex flex-col items-center gap-1.5 min-w-[64px] shrink-0"
            >
              <div className="w-12 h-12 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-teal-600 shadow-sm">
                <MessageSquare className="w-5 h-5 text-teal-600" />
              </div>
              <span className="text-[10px] font-medium text-center leading-tight max-w-[68px]">
                WhatsApp Business
              </span>
            </button>

            {/* Email */}
            <button
              type="button"
              onClick={handleEmail}
              className="flex flex-col items-center gap-1.5 min-w-[64px] shrink-0"
            >
              <div className="w-12 h-12 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-blue-500 shadow-sm">
                <AtSign className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium text-center truncate max-w-[64px]">Email</span>
            </button>

            {/* SMS */}
            <button
              type="button"
              onClick={handleSMS}
              className="flex flex-col items-center gap-1.5 min-w-[64px] shrink-0"
            >
              <div className="w-12 h-12 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-purple-500 shadow-sm">
                <MessageSquare className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium text-center truncate max-w-[64px]">SMS</span>
            </button>

            {/* Repost */}
            <button
              type="button"
              onClick={() => {
                onToggleRepost(video.id);
                onClose();
              }}
              className="flex flex-col items-center gap-1.5 min-w-[64px] shrink-0"
            >
              <div
                className={`w-12 h-12 rounded-full border border-zinc-200 dark:border-zinc-700 flex items-center justify-center shadow-sm ${
                  video.isReposted ? 'bg-[#25F4EE] text-black' : 'bg-white dark:bg-zinc-800 text-[#161823] dark:text-white'
                }`}
              >
                <Repeat2 className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium text-center truncate max-w-[64px]">
                {video.isReposted ? 'Reposted' : 'Repost'}
              </span>
            </button>

            {/* No Watermark (VIP) */}
            <button
              type="button"
              onClick={() => {
                if (!isVip) {
                  onOpenVip?.();
                  return;
                }
                onDownloadNoWatermark?.(video);
                onClose();
              }}
              className="flex flex-col items-center gap-1.5 min-w-[64px] shrink-0"
            >
              <div className="relative w-12 h-12 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-[#161823] dark:text-white shadow-sm">
                <Download className="w-5 h-5" />
                {!isVip ? (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-black flex items-center justify-center shadow text-[9px]">
                    <Lock className="w-2.5 h-2.5" />
                  </span>
                ) : (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-black text-amber-300 flex items-center justify-center shadow text-[9px]">
                    <Crown className="w-2.5 h-2.5" />
                  </span>
                )}
              </div>
              <span className="text-[10px] font-bold text-center truncate max-w-[64px]">
                {isVip ? 'No Watermark' : 'No Watermark'}
              </span>
            </button>

            {/* More */}
            <button
              type="button"
              onClick={() => {
                onIncrementShare(video.id);
                if (navigator.share) {
                  navigator.share({ title: 'SHANDE UP', text: video.caption }).catch(() => {});
                } else {
                  handleCopy();
                }
              }}
              className="flex flex-col items-center gap-1.5 min-w-[64px] shrink-0"
            >
              <div className="w-12 h-12 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-[#161823] dark:text-white shadow-sm">
                <Link2 className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium text-center truncate max-w-[64px]">More</span>
            </button>
          </div>
        </div>

        {/* 4. Row 2: Report, Not interested, Download, Add to Story, Create group */}
        <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800">
          <p className="text-[11px] font-semibold text-[#52545E] dark:text-zinc-400 mb-2">
            Actions & Tools
          </p>
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
            {/* Report */}
            <button
              type="button"
              onClick={() => {
                showToast('Report submitted to Safety team');
                onClose();
              }}
              className="flex flex-col items-center gap-1.5 min-w-[64px] shrink-0"
            >
              <div className="w-12 h-12 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-red-500 shadow-sm">
                <Flag className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium text-center truncate max-w-[64px]">Report</span>
            </button>

            {/* Not interested */}
            <button
              type="button"
              onClick={() => {
                showToast('Video marked as not interested');
                onClose();
              }}
              className="flex flex-col items-center gap-1.5 min-w-[64px] shrink-0"
            >
              <div className="w-12 h-12 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-[#161823] dark:text-white shadow-sm">
                <Trash2 className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium text-center truncate max-w-[64px]">Not interested</span>
            </button>

            {/* Download (Requirement 5: Remove "Offline Ready" - replace with "Download") */}
            <button
              type="button"
              disabled={!allowDownload}
              onClick={() => {
                if (!allowDownload) return;
                onSaveOffline(video.id);
                showToast('Video downloaded for offline playback');
                onClose();
              }}
              className="flex flex-col items-center gap-1.5 min-w-[64px] shrink-0 disabled:opacity-40"
            >
              <div
                className={`w-12 h-12 rounded-full border border-zinc-200 dark:border-zinc-700 flex items-center justify-center shadow-sm ${
                  video.isOfflineAvailable
                    ? 'bg-[#FE2C55] text-white'
                    : 'bg-white dark:bg-zinc-800 text-[#161823] dark:text-white'
                }`}
              >
                <Download className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium text-center truncate max-w-[64px]">
                Download
              </span>
            </button>

            {/* Add to Story */}
            <button
              type="button"
              onClick={() => {
                showToast('Added video to your Story');
                onClose();
              }}
              className="flex flex-col items-center gap-1.5 min-w-[64px] shrink-0"
            >
              <div className="w-12 h-12 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-[#25F4EE] shadow-sm">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium text-center truncate max-w-[64px]">Add to Story</span>
            </button>

            {/* Create group */}
            <button
              type="button"
              onClick={() => {
                showToast('Group chat creator opened');
                onClose();
              }}
              className="flex flex-col items-center gap-1.5 min-w-[64px] shrink-0"
            >
              <div className="w-12 h-12 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-indigo-500 shadow-sm">
                <MessageCircle className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium text-center truncate max-w-[64px]">Create group</span>
            </button>
          </div>
        </div>

        {toastMsg && (
          <div className="absolute top-12 left-1/2 -translate-x-1/2 z-40 px-3.5 py-1.5 rounded-full bg-black/85 text-white text-xs font-semibold shadow-lg pointer-events-none">
            {toastMsg}
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------- SOUND DETAIL PAGE SHEET -------------------- */
interface SoundSheetProps {
  video: VideoItem | null;
  videos: VideoItem[];
  sounds: SoundTrack[];
  favoriteSoundIds: string[];
  onToggleFavoriteSound: (soundId: string) => void;
  onPlayVideo: (video: VideoItem, list: VideoItem[]) => void;
  onClose: () => void;
  onUseSound: (sound: SoundTrack) => void;
}

export const SoundSheet: React.FC<SoundSheetProps> = ({
  video,
  videos,
  sounds,
  favoriteSoundIds,
  onToggleFavoriteSound,
  onPlayVideo,
  onClose,
  onUseSound,
}) => {
  const [playing, setPlaying] = useState(false);
  if (!video) return null;

  const track = sounds.find((s) => s.id === video.soundId) || sounds[0];
  const isFav = favoriteSoundIds.includes(track.id);
  const effectiveAudioUrl = video.soundAudioUrl || track.audioUrl;

  const soundVideos = videos.filter(
    (v) =>
      !v.isPrivate &&
      (v.soundId === track.id ||
        v.soundTitle.toLowerCase() === video.soundTitle.toLowerCase())
  );

  const handleTogglePlay = () => {
    if (playing) {
      soundEngine.stop();
      setPlaying(false);
    } else {
      soundEngine.playTrack(track.id, track.bpm, track.baseFreq, effectiveAudioUrl, {
        volume: video.soundVolume !== undefined ? video.soundVolume / 100 : 0.85,
        startOffsetSec: video.soundTrimStartSec || 0,
        effect: video.soundEffect || 'none',
      });
      setPlaying(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center"
      onClick={() => {
        soundEngine.stop();
        onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-[#14141B] text-[#161823] dark:text-[#F5F5F7] rounded-t-3xl sm:rounded-2xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
          <div className="w-8" />
          <h2 className="font-display font-bold text-base">Sound</h2>
          <button
            type="button"
            onClick={() => {
              soundEngine.stop();
              onClose();
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Sound Info Header with Cover Photo */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="relative w-20 h-20 rounded-2xl overflow-hidden flex items-center justify-center text-white shrink-0 shadow-md"
              style={{ backgroundColor: track.accentColor }}
            >
              {(track.coverUrl || video.posterUrl) && (
                <img
                  src={track.coverUrl || video.posterUrl}
                  alt={track.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                {playing ? (
                  <Pause className="w-7 h-7 fill-white" />
                ) : (
                  <Play className="w-7 h-7 fill-white ml-0.5" />
                )}
              </div>
            </button>

            <div className="min-w-0 flex-1 space-y-1">
              <p className="font-display font-bold text-base truncate">{track.title}</p>
              <p className="text-xs text-[#52545E] dark:text-zinc-400">
                {track.artist} · {track.durationSec}s
                {video.soundEffect && video.soundEffect !== 'none'
                  ? ` · ${video.soundEffect.toUpperCase()} FX`
                  : ''}
              </p>
              <p className="text-xs font-semibold text-[#52545E] dark:text-zinc-400 tabular-nums">
                {formatCount(Math.max(track.usageCount, soundVideos.length))} videos
              </p>
            </div>
          </div>

          {/* Add to Favorites Bookmark Action */}
          <button
            type="button"
            onClick={() => onToggleFavoriteSound(track.id)}
            className={`w-full h-10 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-colors ${
              isFav
                ? 'border-[#FACE15] bg-[#FACE15]/15 text-[#161823] dark:text-[#FACE15]'
                : 'border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            <Bookmark
              className={`w-4 h-4 ${isFav ? 'text-[#FACE15] fill-[#FACE15]' : ''}`}
            />
            <span>{isFav ? 'Saved to Favorites' : 'Add to Favorites'}</span>
          </button>

          {/* All Videos Using This Sound Grid */}
          <div className="space-y-2 pt-1">
            <h3 className="text-xs font-bold text-[#52545E] dark:text-zinc-400 uppercase tracking-wider">
              Videos with this sound ({soundVideos.length})
            </h3>
            {soundVideos.length === 0 ? (
              <p className="text-xs text-[#52545E] dark:text-zinc-400 py-6 text-center">
                Be the first to shoot a video with this sound!
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-1">
                {soundVideos.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      soundEngine.stop();
                      onClose();
                      onPlayVideo(v, soundVideos);
                    }}
                    className="relative aspect-[3/4] bg-zinc-900 overflow-hidden group text-left rounded-md"
                  >
                    {v.posterUrl ? (
                      <img
                        src={v.posterUrl}
                        alt={v.caption}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div
                        className="w-full h-full p-2 flex items-center justify-center text-white text-[10px] font-bold text-center"
                        style={{
                          background: `linear-gradient(135deg, ${v.accentGradient[0]}, ${v.accentGradient[1]})`,
                        }}
                      >
                        {v.caption.slice(0, 32)}
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-between text-white text-[10px] font-semibold">
                      <span className="truncate">@{v.creatorUsername}</span>
                      <span className="inline-flex items-center gap-0.5 tabular-nums shrink-0">
                        <Play className="w-2.5 h-2.5 fill-white" />
                        {formatCount(v.views)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Use This Sound CTA */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 shrink-0 bg-white dark:bg-[#14141B]">
          <button
            type="button"
            onClick={() => {
              soundEngine.stop();
              onClose();
              onUseSound({ ...track, audioUrl: effectiveAudioUrl });
            }}
            className="w-full h-11 rounded-xl bg-[#FE2C55] hover:bg-[#e52349] text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-lg"
          >
            <Music2 className="w-4 h-4" />
            <span>Use this sound</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------- FULLSCREEN VIDEO PLAYER MODAL (for Profile/Search/Inbox tiles) -------------------- */
interface FullscreenVideoModalProps {
  videos: VideoItem[];
  sounds?: SoundTrack[];
  startVideoId: string | null;
  isOffline: boolean;
  muted: boolean;
  lang: LanguageCode;
  currentUserId: string;
  isVip?: boolean;
  onClose: () => void;
  onToggleMute: () => void;
  onToggleLike: (videoId: string) => void;
  onForceLike: (videoId: string) => void;
  onToggleSave: (videoId: string) => void;
  onToggleFollow: (creatorId: string) => void;
  onOpenComments: (video: VideoItem) => void;
  onOpenShare: (video: VideoItem) => void;
  onOpenSound: (video: VideoItem) => void;
  onOpenCreator: (creatorId: string) => void;
  onClickHashtag: (tag: string) => void;
}

export const FullscreenVideoModal: React.FC<FullscreenVideoModalProps> = ({
  videos,
  sounds,
  startVideoId,
  isOffline,
  muted,
  lang,
  currentUserId,
  isVip = false,
  onClose,
  onToggleMute,
  onToggleLike,
  onForceLike,
  onToggleSave,
  onToggleFollow,
  onOpenComments,
  onOpenShare,
  onOpenSound,
  onOpenCreator,
  onClickHashtag,
}) => {
  const initialIdx = Math.max(0, videos.findIndex((v) => v.id === startVideoId));
  const [index, setIndex] = useState(initialIdx);

  if (!startVideoId || videos.length === 0) return null;
  const activeVideo = videos[index] || videos[0];

  return (
    <div className="fixed inset-0 z-40 bg-black flex flex-col">
      <button
        type="button"
        onClick={onClose}
        aria-label="Back"
        className="absolute top-4 left-4 z-50 w-10 h-10 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/70"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      {videos.length > 1 && (
        <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            className="px-3 py-1.5 rounded-full bg-black/50 text-white text-xs font-semibold disabled:opacity-30"
          >
            Prev
          </button>
          <button
            type="button"
            disabled={index >= videos.length - 1}
            onClick={() => setIndex((i) => Math.min(videos.length - 1, i + 1))}
            className="px-3 py-1.5 rounded-full bg-black/50 text-white text-xs font-semibold disabled:opacity-30"
          >
            Next
          </button>
        </div>
      )}

      <div className="flex-1 w-full h-full">
        <VideoCard
          video={activeVideo}
          sounds={sounds}
          isActive={true}
          isOffline={isOffline}
          muted={muted}
          lang={lang}
          isOwnVideo={activeVideo.creatorId === currentUserId}
          currentUserIsVip={isVip}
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
    </div>
  );
};

/* -------------------- EDIT PROFILE MODAL -------------------- */
interface EditProfileModalProps {
  isOpen: boolean;
  user: UserProfile;
  onClose: () => void;
  onSave: (updates: Partial<UserProfile>) => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  user,
  onClose,
  onSave,
}) => {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio);
  const [avatar, setAvatar] = useState(user.avatar);

  useEffect(() => {
    if (isOpen) {
      setDisplayName(user.displayName);
      setUsername(user.username);
      setBio(user.bio);
      setAvatar(user.avatar);
    }
  }, [isOpen, user.displayName, user.username, user.bio, user.avatar]);

  if (!isOpen) return null;

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md bg-white dark:bg-[#14141B] text-[#161823] dark:text-[#F5F5F7] rounded-t-3xl sm:rounded-2xl p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <button type="button" onClick={onClose} className="text-sm font-medium text-zinc-500">
            Cancel
          </button>
          <h2 className="font-display font-bold text-base">Edit profile</h2>
          <button
            type="button"
            onClick={() => {
              onSave({
                displayName: displayName.trim() || user.displayName,
                username: username.trim().replace(/^@/, '') || user.username,
                bio: bio.trim(),
                avatar,
              });
              onClose();
            }}
            className="text-sm font-bold text-[#FE2C55]"
          >
            Save
          </button>
        </div>

        <div className="flex flex-col items-center gap-2">
          <img
            src={avatar}
            alt={displayName}
            referrerPolicy="no-referrer"
            className="w-20 h-20 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
          />
          <label className="text-xs font-semibold text-[#FE2C55] cursor-pointer hover:underline">
            Change photo
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </label>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-1">
              Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-1">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-1">
              Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Add a bio to your profile..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none resize-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------- CREATOR VIDEO ACCOUNT MODAL -------------------- */
interface CreatorProfileModalProps {
  creator: CreatorSummary | null;
  videos: VideoItem[];
  onClose: () => void;
  onToggleFollow: (creatorId: string) => void;
  onMessageCreator?: (creator: CreatorSummary) => void;
  onPlayVideo: (video: VideoItem, list: VideoItem[]) => void;
}

export const CreatorProfileModal: React.FC<CreatorProfileModalProps> = ({
  creator,
  videos,
  onClose,
  onToggleFollow,
  onMessageCreator,
  onPlayVideo,
}) => {
  const [accountTab, setAccountTab] = useState<'videos' | 'liked'>('videos');

  if (!creator) return null;
  const creatorVideos = videos.filter(
    (v) =>
      !v.isPrivate &&
      (v.creatorId === creator.id || v.creatorUsername === creator.username)
  );
  const displayList = accountTab === 'videos' ? creatorVideos : creatorVideos.filter((v) => v.likes > 0);

  return (
    <div className="fixed inset-0 z-[42] bg-white dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] flex flex-col">
      <header className="flex items-center justify-between px-4 h-14 border-b border-zinc-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={onClose}
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h2 className="font-display font-bold text-base">{creator.displayName}</h2>
        <button
          type="button"
          onClick={() => navigator.share?.({ title: creator.displayName }).catch(() => {})}
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <Share2 className="w-5 h-5" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-4 pt-6 pb-10">
        <div className="max-w-3xl mx-auto flex flex-col items-center text-center">
          <img
            src={creator.avatar}
            alt={creator.displayName}
            referrerPolicy="no-referrer"
            className="w-24 h-24 rounded-full object-cover border-2 border-zinc-200 dark:border-zinc-800 mb-3"
          />
          <p className="font-display font-extrabold text-xl">{creator.displayName}</p>
          <p className="text-sm text-[#52545E] dark:text-zinc-400">@{creator.username}</p>
          <div className="flex items-center gap-6 mt-3">
            <div>
              <p className="font-bold tabular-nums">{formatCount(creator.following)}</p>
              <p className="text-xs text-[#52545E] dark:text-zinc-400">Following</p>
            </div>
            <div>
              <p className="font-bold tabular-nums">{formatCount(creator.followers)}</p>
              <p className="text-xs text-[#52545E] dark:text-zinc-400">Followers</p>
            </div>
            <div>
              <p className="font-bold tabular-nums">{formatCount(creator.likes)}</p>
              <p className="text-xs text-[#52545E] dark:text-zinc-400">Likes</p>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4">
            <button
              type="button"
              onClick={() => onToggleFollow(creator.id)}
              className={`px-7 py-2.5 rounded-lg text-sm font-bold ${
                creator.isFollowing
                  ? 'bg-[#F1F1F2] dark:bg-zinc-800 text-[#161823] dark:text-white'
                  : 'bg-[#FE2C55] text-white'
              }`}
            >
              {creator.isFollowing ? 'Following' : 'Follow'}
            </button>
            {onMessageCreator && (
              <button
                type="button"
                onClick={() => onMessageCreator(creator)}
                className="px-5 py-2.5 rounded-lg bg-[#F1F1F2] dark:bg-zinc-800 text-sm font-bold flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Message</span>
              </button>
            )}
          </div>

          <p className="text-sm text-[#52545E] dark:text-zinc-300 mt-3 max-w-md">{creator.bio}</p>

          <div className="w-full grid grid-cols-2 border-b border-zinc-200 dark:border-zinc-800 mt-5">
            <button
              type="button"
              onClick={() => setAccountTab('videos')}
              className={`py-2.5 flex items-center justify-center gap-1.5 text-xs font-bold border-b-2 ${
                accountTab === 'videos'
                  ? 'border-[#161823] dark:border-white text-[#161823] dark:text-white'
                  : 'border-transparent text-zinc-400'
              }`}
            >
              <Grid3X3 className="w-4 h-4" />
              <span>Videos ({creatorVideos.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setAccountTab('liked')}
              className={`py-2.5 flex items-center justify-center gap-1.5 text-xs font-bold border-b-2 ${
                accountTab === 'liked'
                  ? 'border-[#161823] dark:border-white text-[#161823] dark:text-white'
                  : 'border-transparent text-zinc-400'
              }`}
            >
              <Heart className="w-4 h-4" />
              <span>Popular</span>
            </button>
          </div>

          <div className="w-full grid grid-cols-3 gap-1 mt-1.5">
            {displayList.map((vid) => (
              <button
                key={vid.id}
                type="button"
                onClick={() => onPlayVideo(vid, displayList)}
                className="relative aspect-[3/4] bg-zinc-900 overflow-hidden text-left group"
              >
                {vid.posterUrl ? (
                  <img
                    src={vid.posterUrl}
                    alt={vid.caption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                ) : (
                  <div
                    className="w-full h-full p-2 flex items-center justify-center text-white text-xs font-bold text-center"
                    style={{
                      background: `linear-gradient(135deg, ${vid.accentGradient[0]}, ${vid.accentGradient[1]}, ${vid.accentGradient[2]})`,
                    }}
                  >
                    <span className="line-clamp-3">{vid.overlayText || vid.caption}</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-1.5 left-2 flex items-center gap-1 text-white text-xs font-semibold tabular-nums">
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>{formatCount(vid.views)}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
