/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Home,
  MessageSquare,
  Plus,
  User,
  Users,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AppSettings,
  BottomNavTab,
  CommentItem,
  CreatorSummary,
  DirectMessage,
  FeedTab,
  MessageThread,
  NotificationItem,
  SoundTrack,
  UserProfile,
  VideoItem,
  VipPaymentMethod,
  VipPlanId,
  isOwnerUser,
} from './types';
import {
  ASSET_IMAGES,
  INITIAL_CREATORS,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
  INITIAL_USER_PROFILE,
  INITIAL_VIDEOS,
  SOUND_TRACKS,
} from './data/seedData';
import { t } from './utils/i18n';
import { soundEngine } from './utils/audio';
import { clearMediaBlobs } from './utils/mediaStore';
import { HomeFeed } from './components/HomeFeed';
import { FriendsView } from './components/FriendsView';
import { CreateStudio } from './components/CreateStudio';
import { InboxView } from './components/InboxView';
import { ProfileView } from './components/ProfileView';
import { SearchView } from './components/SearchView';
import { AuthModal } from './components/AuthModal';
import { SettingsView } from './components/SettingsView';
import { AdminPanelModal, PendingVipPayment, VipModal } from './components/VipModal';
import {
  CommentPayload,
  CommentSheet,
  CreatorProfileModal,
  EditProfileModal,
  FullscreenVideoModal,
  ShareSheet,
  SoundSheet,
} from './components/Sheets';
import { OfflineIndicator } from './components/PWAInstallButton';

const STORAGE_KEYS = {
  user: 'shande_up_user_v1',
  vip: 'shande_up_vip_v1',
  pendingVips: 'shande_up_pending_vips_v1',
  accounts: 'shande_up_accounts_v1',
  loggedIn: 'shande_up_logged_in_v1',
  settings: 'shande_up_settings_v1',
  videos: 'shande_up_videos_v2',
  creators: 'shande_up_creators_v1',
  notifs: 'shande_up_notifs_v3',
  threads: 'shande_up_threads_v2',
  sounds: 'shande_up_sounds_v2',
  favSounds: 'shande_up_fav_sounds_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.loggedIn, true)
  );
  const [user, setUser] = useState<UserProfile>(() => {
    const storedUser = readStorage<Partial<UserProfile>>(STORAGE_KEYS.user, INITIAL_USER_PROFILE);
    const storedVip = readStorage<{
      isVip?: boolean;
      vipPlan?: VipPlanId;
      vipExpiresAt?: number;
      vipPaymentMethod?: VipPaymentMethod;
      vipSubscribedAt?: string;
      vipPhone?: string;
    } | null>(STORAGE_KEYS.vip, null);
    const merged: UserProfile = {
      ...INITIAL_USER_PROFILE,
      ...storedUser,
      ...(storedVip ? storedVip : {}),
    };
    const stillValid = Boolean(
      merged.isVip && (!merged.vipExpiresAt || merged.vipExpiresAt > Date.now())
    );
    return { ...merged, isVip: stillValid };
  });
  const [savedAccounts, setSavedAccounts] = useState<UserProfile[]>(() => {
    const stored = readStorage<UserProfile[]>(STORAGE_KEYS.accounts, []);
    return stored.length > 0 ? stored : [INITIAL_USER_PROFILE];
  });
  const [settings, setSettings] = useState<AppSettings>(() => ({
    ...INITIAL_SETTINGS,
    ...readStorage<Partial<AppSettings>>(STORAGE_KEYS.settings, INITIAL_SETTINGS),
  }));
  const [videos, setVideos] = useState<VideoItem[]>(() => {
    const v2 = readStorage<VideoItem[] | null>(STORAGE_KEYS.videos, null);
    if (v2 && v2.length > 0) return v2;
    const legacyV1 = readStorage<VideoItem[]>('shande_up_videos_v1', []);
    const userPosts = legacyV1.filter((v) => v.isUserPost && !INITIAL_VIDEOS.some((iv) => iv.id === v.id));
    return [...userPosts, ...INITIAL_VIDEOS];
  });
  const [creators, setCreators] = useState<CreatorSummary[]>(() =>
    readStorage<CreatorSummary[]>(STORAGE_KEYS.creators, INITIAL_CREATORS)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readStorage<NotificationItem[]>(STORAGE_KEYS.notifs, INITIAL_NOTIFICATIONS)
  );
  const [threads, setThreads] = useState<MessageThread[]>(() =>
    readStorage<MessageThread[]>(STORAGE_KEYS.threads, INITIAL_MESSAGES)
  );
  const [sounds, setSounds] = useState<SoundTrack[]>(() =>
    readStorage<SoundTrack[]>(STORAGE_KEYS.sounds, SOUND_TRACKS)
  );
  const [favoriteSoundIds, setFavoriteSoundIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.favSounds, [])
  );

  // Navigation & Modal state
  const [bottomTab, setBottomTab] = useState<BottomNavTab>('home');
  const [feedTab, setFeedTab] = useState<FeedTab>('For You');
  const [muted, setMuted] = useState<boolean>(false);
  const [networkOnline, setNetworkOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const [showCreate, setShowCreate] = useState(false);
  const [createInitialSound, setCreateInitialSound] = useState<SoundTrack | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQueryInit, setSearchQueryInit] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showVipModal, setShowVipModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [pendingPayments, setPendingPayments] = useState<PendingVipPayment[]>(() =>
    readStorage<PendingVipPayment[]>(STORAGE_KEYS.pendingVips, [])
  );

  const [commentVideoId, setCommentVideoId] = useState<string | null>(null);
  const [shareVideoId, setShareVideoId] = useState<string | null>(null);
  const [soundVideoId, setSoundVideoId] = useState<string | null>(null);
  const [activeCreatorId, setActiveCreatorId] = useState<string | null>(null);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  const [fullscreenList, setFullscreenList] = useState<VideoItem[]>([]);
  const [fullscreenStartId, setFullscreenStartId] = useState<string | null>(null);

  const [toast, setToast] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  // Sync Dark Mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.darkMode]);

  // Listen to real browser online / offline events
  useEffect(() => {
    const handleOnline = () => setNetworkOnline(true);
    const handleOffline = () => setNetworkOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Persist core state locally so posted videos, settings, comments, VIP, and account state never disappear
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.loggedIn, JSON.stringify(isLoggedIn));
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
      localStorage.setItem(
        STORAGE_KEYS.vip,
        JSON.stringify({
          isVip: Boolean(user.isVip),
          vipPlan: user.vipPlan,
          vipExpiresAt: user.vipExpiresAt,
          vipPaymentMethod: user.vipPaymentMethod,
          vipSubscribedAt: user.vipSubscribedAt,
          vipPhone: user.vipPhone,
        })
      );
      localStorage.setItem(STORAGE_KEYS.pendingVips, JSON.stringify(pendingPayments));
      localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(savedAccounts));
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
      localStorage.setItem(STORAGE_KEYS.videos, JSON.stringify(videos));
      localStorage.setItem(STORAGE_KEYS.creators, JSON.stringify(creators));
      localStorage.setItem(STORAGE_KEYS.notifs, JSON.stringify(notifications));
      localStorage.setItem(STORAGE_KEYS.threads, JSON.stringify(threads));
      localStorage.setItem(STORAGE_KEYS.sounds, JSON.stringify(sounds));
      localStorage.setItem(STORAGE_KEYS.favSounds, JSON.stringify(favoriteSoundIds));
    } catch {
      // Ignore storage quota exceptions cleanly
    }
  }, [isLoggedIn, user, pendingPayments, savedAccounts, settings, videos, creators, notifications, threads, sounds, favoriteSoundIds]);

  // Automatically turn off VIP when expiry date ends
  useEffect(() => {
    const checkExpiry = () => {
      if (user.isVip && user.vipExpiresAt && user.vipExpiresAt <= Date.now()) {
        setUser((prev) => ({ ...prev, isVip: false }));
        setVideos((prev) =>
          prev.map((v) => (v.creatorId === user.id ? { ...v, creatorIsVip: false } : v))
        );
        triggerToast('Your VIP subscription expired');
      }
    };
    checkExpiry();
    const interval = window.setInterval(checkExpiry, 30000);
    return () => window.clearInterval(interval);
  }, [user.isVip, user.vipExpiresAt, user.id]);

  const isVipActive = Boolean(
    user.isVip && (!user.vipExpiresAt || user.vipExpiresAt > Date.now())
  );
  const isOffline = !networkOnline || settings.simulateOffline;
  const unreadInboxCount = notifications.filter((n) => !n.read).length;

  // Sync shared For You feed & sounds with Express server on mount / reconnect
  useEffect(() => {
    if (isOffline) return;
    let cancelled = false;

    fetch('/api/bootstrap')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { videos?: VideoItem[]; sounds?: SoundTrack[] } | null) => {
        if (cancelled || !data) return;
        if (Array.isArray(data.sounds) && data.sounds.length > 0) {
          const serverSounds = data.sounds;
          const serverSoundIds = new Set(serverSounds.map((s) => s.id));
          setSounds((prevLocal) => {
            const localCustom = prevLocal.filter((ls) => !serverSoundIds.has(ls.id));
            localCustom.forEach((ls) => {
              fetch('/api/sounds', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(ls),
              }).catch(() => {});
            });
            return [...localCustom, ...serverSounds];
          });
        }
        if (Array.isArray(data.videos) && data.videos.length > 0) {
          const serverVideos = data.videos;
          const serverIdSet = new Set(serverVideos.map((sv) => sv.id));

          setVideos((prevLocal) => {
            const localById = new Map<string, VideoItem>(prevLocal.map((lv) => [lv.id, lv]));

            // Preserve any locally posted public videos not yet on server and push them up
            const localOnlyPublic = prevLocal.filter(
              (lv) => !lv.isPrivate && !serverIdSet.has(lv.id) && (lv.isUserPost || lv.creatorId === user.id)
            );
            localOnlyPublic.forEach((lv) => {
              fetch('/api/videos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(lv),
              }).catch(() => {});
            });

            // Preserve local private videos
            const localPrivate = prevLocal.filter((lv) => lv.isPrivate && !serverIdSet.has(lv.id));

            // Merge shared server videos while keeping local per-user flags & IndexedDB blob keys
            const mergedServer = serverVideos.map((sv) => {
              const local = localById.get(sv.id);
              const belongsToUser =
                sv.creatorId === user.id || sv.creatorUsername === user.username;
              return {
                ...sv,
                isUserPost: belongsToUser,
                isLiked: local?.isLiked ?? sv.isLiked,
                isSaved: local?.isSaved ?? sv.isSaved,
                isReposted: local?.isReposted ?? sv.isReposted,
                isFollowingCreator: local?.isFollowingCreator ?? sv.isFollowingCreator,
                isOfflineAvailable: local?.isOfflineAvailable ?? sv.isOfflineAvailable,
                mediaBlobKey: local?.mediaBlobKey ?? sv.mediaBlobKey,
                posterUrl: sv.posterUrl || local?.posterUrl,
                videoUrl: sv.videoUrl || local?.videoUrl,
                likes: local ? Math.max(sv.likes, local.likes) : sv.likes,
                views: local ? Math.max(sv.views, local.views) : sv.views,
              };
            });

            return [...localOnlyPublic, ...mergedServer, ...localPrivate];
          });
        }
      })
      .catch(() => {
        // Offline / server unavailable -> keep localStorage state seamlessly
      });

    return () => {
      cancelled = true;
    };
  }, [isOffline, user.id, user.username]);

  const postJsonSafe = (url: string, body: unknown) => {
    if (isOffline) return;
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).catch(() => {});
  };

  // ---------------- ACTION HANDLERS ----------------
  const handleToggleLike = (videoId: string) => {
    let delta = 0;
    setVideos((prev) =>
      prev.map((v) => {
        if (v.id !== videoId) return v;
        const nextLiked = !v.isLiked;
        delta = nextLiked ? 1 : -1;
        return {
          ...v,
          isLiked: nextLiked,
          likes: Math.max(0, v.likes + delta),
        };
      })
    );
    if (delta !== 0) {
      setUser((prev) => ({ ...prev, likeCount: Math.max(0, prev.likeCount + delta) }));
      postJsonSafe(`/api/videos/${encodeURIComponent(videoId)}/like`, { delta });
    }
  };

  const handleForceLike = (videoId: string) => {
    let gained = false;
    setVideos((prev) =>
      prev.map((v) => {
        if (v.id !== videoId || v.isLiked) return v;
        gained = true;
        return { ...v, isLiked: true, likes: v.likes + 1 };
      })
    );
    if (gained) {
      setUser((prev) => ({ ...prev, likeCount: prev.likeCount + 1 }));
      postJsonSafe(`/api/videos/${encodeURIComponent(videoId)}/like`, { delta: 1 });
    }
  };

  const handleToggleSave = (videoId: string) => {
    let delta = 0;
    setVideos((prev) =>
      prev.map((v) => {
        if (v.id !== videoId) return v;
        const nextSaved = !v.isSaved;
        delta = nextSaved ? 1 : -1;
        return {
          ...v,
          isSaved: nextSaved,
          isOfflineAvailable: nextSaved ? true : v.isOfflineAvailable,
          saves: Math.max(0, v.saves + delta),
        };
      })
    );
    if (delta !== 0) {
      postJsonSafe(`/api/videos/${encodeURIComponent(videoId)}/save`, { delta });
    }
  };

  const handleToggleFollow = (creatorId: string) => {
    if (creatorId === user.id) return;
    let delta = 0;
    let followedName = '';

    setCreators((prev) =>
      prev.map((c) => {
        if (c.id !== creatorId) return c;
        const nextFollow = !c.isFollowing;
        delta = nextFollow ? 1 : -1;
        followedName = c.displayName;
        return {
          ...c,
          isFollowing: nextFollow,
          followers: Math.max(0, c.followers + delta),
        };
      })
    );

    setVideos((prev) =>
      prev.map((v) => {
        if (v.creatorId !== creatorId) return v;
        const nextFollow = !v.isFollowingCreator;
        if (delta === 0) delta = nextFollow ? 1 : -1;
        if (!followedName) followedName = v.creatorName;
        return {
          ...v,
          isFollowingCreator: nextFollow,
          creatorFollowers: Math.max(0, v.creatorFollowers + (nextFollow ? 1 : -1)),
        };
      })
    );

    if (delta !== 0) {
      setUser((prev) => ({
        ...prev,
        followingCount: Math.max(0, prev.followingCount + delta),
      }));
      triggerToast(delta > 0 ? `Following ${followedName}` : `Unfollowed ${followedName}`);
    }
  };

  const handleAddComment = (videoId: string, payload: CommentPayload) => {
    const newComment: CommentItem = {
      id: `c_${Date.now()}`,
      username: user.username,
      displayName: user.displayName,
      avatar: user.avatar,
      text: payload.text,
      isVip: isVipActive,
      stickerLabel: payload.stickerLabel,
      stickerEmoji: payload.stickerEmoji,
      stickerColor: payload.stickerColor,
      gifTitle: payload.gifTitle,
      gifColor: payload.gifColor,
      photoUrl: payload.photoUrl,
      createdAt: 'Just now',
      likes: 0,
      replies: [],
    };
    setVideos((prev) =>
      prev.map((v) =>
        v.id !== videoId ? v : { ...v, comments: [newComment, ...v.comments] }
      )
    );
    postJsonSafe(`/api/videos/${encodeURIComponent(videoId)}/comment`, newComment);
  };

  const handleAddReply = (videoId: string, commentId: string, payload: CommentPayload) => {
    const reply = {
      id: `rep_${Date.now()}`,
      username: user.username,
      displayName: user.displayName,
      avatar: user.avatar,
      text: payload.text,
      isVip: isVipActive,
      stickerLabel: payload.stickerLabel,
      stickerEmoji: payload.stickerEmoji,
      stickerColor: payload.stickerColor,
      gifTitle: payload.gifTitle,
      gifColor: payload.gifColor,
      photoUrl: payload.photoUrl,
      createdAt: 'Just now',
      likes: 0,
    };
    setVideos((prev) =>
      prev.map((v) => {
        if (v.id !== videoId) return v;
        return {
          ...v,
          comments: v.comments.map((c) =>
            c.id !== commentId ? c : { ...c, replies: [...(c.replies || []), reply] }
          ),
        };
      })
    );
    postJsonSafe(
      `/api/videos/${encodeURIComponent(videoId)}/comment/${encodeURIComponent(commentId)}/reply`,
      reply
    );
  };

  const handleToggleCommentLike = (videoId: string, commentId: string, replyId?: string) => {
    setVideos((prev) =>
      prev.map((v) => {
        if (v.id !== videoId) return v;
        return {
          ...v,
          comments: v.comments.map((c) => {
            if (c.id !== commentId) return c;
            if (replyId) {
              return {
                ...c,
                replies: (c.replies || []).map((r) => {
                  if (r.id !== replyId) return r;
                  const liked = !r.isLiked;
                  return { ...r, isLiked: liked, likes: Math.max(0, r.likes + (liked ? 1 : -1)) };
                }),
              };
            }
            const liked = !c.isLiked;
            return { ...c, isLiked: liked, likes: Math.max(0, c.likes + (liked ? 1 : -1)) };
          }),
        };
      })
    );
    if (!replyId) {
      postJsonSafe(
        `/api/videos/${encodeURIComponent(videoId)}/comment/${encodeURIComponent(commentId)}/like`,
        {}
      );
    }
  };

  const handlePinComment = (videoId: string, commentId: string) => {
    setVideos((prev) =>
      prev.map((v) => {
        if (v.id !== videoId) return v;
        const target = v.comments.find((c) => c.id === commentId);
        const willPin = !target?.isPinned;
        const updated = v.comments.map((c) =>
          c.id === commentId ? { ...c, isPinned: willPin } : { ...c, isPinned: false }
        );
        updated.sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));
        return { ...v, comments: updated };
      })
    );
    postJsonSafe(
      `/api/videos/${encodeURIComponent(videoId)}/comment/${encodeURIComponent(commentId)}/pin`,
      {}
    );
    triggerToast('Updated pinned comment');
  };

  const handleDeleteComment = (videoId: string, commentId: string) => {
    setVideos((prev) =>
      prev.map((v) =>
        v.id !== videoId ? v : { ...v, comments: v.comments.filter((c) => c.id !== commentId) }
      )
    );
    if (!isOffline) {
      fetch(
        `/api/videos/${encodeURIComponent(videoId)}/comment/${encodeURIComponent(commentId)}`,
        { method: 'DELETE' }
      ).catch(() => {});
    }
    triggerToast('Comment deleted');
  };

  const handleReportComment = (_videoId: string, _commentId: string) => {
    triggerToast('Comment reported to Safety team');
  };

  const handleToggleRepost = (videoId: string) => {
    let sharedNow = false;
    setVideos((prev) =>
      prev.map((v) => {
        if (v.id !== videoId) return v;
        const next = !v.isReposted;
        sharedNow = next;
        triggerToast(next ? 'Reposted to your profile' : 'Removed repost');
        return {
          ...v,
          isReposted: next,
          shares: v.shares + (next ? 1 : 0),
        };
      })
    );
    if (sharedNow) {
      postJsonSafe(`/api/videos/${encodeURIComponent(videoId)}/share`, {});
    }
  };

  const handleSaveOffline = (videoId: string) => {
    setVideos((prev) =>
      prev.map((v) =>
        v.id === videoId ? { ...v, isOfflineAvailable: true, isSaved: true } : v
      )
    );
    setSettings((prev) => ({ ...prev, downloadsSizeMb: Number((prev.downloadsSizeMb + 4.8).toFixed(1)) }));
    triggerToast('Saved for offline playback');
  };

  const handleDownloadNoWatermark = (video: VideoItem) => {
    if (!isVipActive) {
      setShowVipModal(true);
      return;
    }
    const downloadUrl = video.videoUrl || video.posterUrl;
    if (downloadUrl) {
      try {
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = `SHANDE_UP_${video.creatorUsername}_${video.id}_nowatermark${
          video.videoUrl ? '.webm' : '.jpg'
        }`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch {
        // Fallback offline save
      }
    }
    handleSaveOffline(video.id);
    triggerToast('Downloaded WITHOUT watermark 👑');
  };

  const handleActivateVip = (
    plan: VipPlanId,
    method: VipPaymentMethod,
    phone?: string
  ) => {
    const durationDays = plan === 'weekly' ? 7 : plan === 'monthly' ? 30 : 365;
    const vipExpiresAt = Date.now() + durationDays * 24 * 60 * 60 * 1000;
    const vipSubscribedAt = new Date().toISOString();

    setUser((prev) => {
      const updated: UserProfile = {
        ...prev,
        isVip: true,
        vipPlan: plan,
        vipExpiresAt,
        vipPaymentMethod: method,
        vipSubscribedAt,
        vipPhone: phone || prev.vipPhone,
      };
      setSavedAccounts((accs) =>
        accs.some((a) => a.id === updated.id)
          ? accs.map((a) => (a.id === updated.id ? updated : a))
          : [updated, ...accs]
      );
      return updated;
    });

    setVideos((prev) =>
      prev.map((v) => (v.creatorId === user.id ? { ...v, creatorIsVip: true } : v))
    );
    triggerToast('Welcome to VIP 👑 Activated!');
  };

  const handleSubmitPendingPayment = (payload: Omit<PendingVipPayment, 'id' | 'date' | 'status'>) => {
    const newPayment: PendingVipPayment = {
      ...payload,
      id: `pay_${Date.now()}`,
      date: new Date().toLocaleString(),
      status: 'APPROVED',
    };
    setPendingPayments((prev) => [newPayment, ...prev]);
    handleActivateVip(payload.planId, 'mpesa');
    triggerToast('Karibu VIP 👑! VIP imewaka mara moja.');
  };

  const handleApprovePayment = (paymentId: string) => {
    const target = pendingPayments.find((p) => p.id === paymentId);
    if (!target) return;
    setPendingPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, status: 'APPROVED' } : p))
    );
    if (target.username === user.username) {
      handleActivateVip(target.planId, 'mpesa');
    }
    triggerToast(`Approved VIP for @${target.username} 👑`);
  };

  const handleRejectPayment = (paymentId: string) => {
    const target = pendingPayments.find((p) => p.id === paymentId);
    setPendingPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, status: 'REJECTED' } : p))
    );
    if (target && target.username === user.username) {
      setUser((prev) => ({ ...prev, isVip: false }));
    }
    triggerToast('VIP revoked / payment rejected (fake transaction ID)');
  };

  const handleToggleBanUser = (username: string) => {
    setSettings((prev) => {
      const blocked = prev.blockedUsernames || [];
      const next = blocked.includes(username)
        ? blocked.filter((u) => u !== username)
        : [...blocked, username];
      return { ...prev, blockedUsernames: next };
    });
    triggerToast(`Updated ban status for @${username}`);
  };

  const handleGiveFreeVip = (username: string) => {
    if (username === user.username) {
      setUser((prev) => ({ ...prev, isVip: true, vipExpiresAt: Date.now() + 365 * 24 * 60 * 60 * 1000 }));
    }
    setSavedAccounts((prev) =>
      prev.map((acc) => (acc.username === username ? { ...acc, isVip: true, vipExpiresAt: Date.now() + 365 * 24 * 60 * 60 * 1000 } : acc))
    );
    triggerToast(`Gave FREE VIP 👑 to @${username}!`);
  };

  const handleDeleteVideo = (videoId: string) => {
    setVideos((prev) => prev.filter((v) => v.id !== videoId));
    triggerToast('Video deleted by Super Admin');
  };

  const handleSendVideoToThread = (threadId: string, video: VideoItem) => {
    setThreads((prev) =>
      prev.map((th) => {
        if (th.id !== threadId) return th;
        return {
          ...th,
          lastMessage: `Shared a video: "${video.caption.slice(0, 32)}..."`,
          timeAgo: 'now',
          messages: [
            ...th.messages,
            {
              id: `m_${Date.now()}`,
              sender: 'me',
              text: `Check out @${video.creatorUsername}'s video: ${video.caption}`,
              time: 'Just now',
              videoId: video.id,
              videoTitle: video.caption,
              videoThumb: video.posterUrl || video.creatorAvatar,
            },
          ],
        };
      })
    );
    setVideos((prev) =>
      prev.map((v) => (v.id === video.id ? { ...v, shares: v.shares + 1 } : v))
    );
    postJsonSafe(`/api/videos/${encodeURIComponent(video.id)}/share`, {});
  };

  const handleSendMessage = (
    threadId: string,
    text: string,
    attachment?: Pick<
      DirectMessage,
      'imageUrl' | 'videoId' | 'videoTitle' | 'videoThumb' | 'voiceDurationSec' | 'stickerLabel'
    >
  ) => {
    setThreads((prev) =>
      prev.map((th) => {
        if (th.id !== threadId) return th;
        return {
          ...th,
          lastMessage: text,
          timeAgo: 'now',
          unreadCount: 0,
          messages: [
            ...th.messages,
            { id: `m_${Date.now()}`, sender: 'me', text, time: 'Just now', ...attachment },
          ],
        };
      })
    );
  };

  const handleToggleFavoriteSound = (soundId: string) => {
    setFavoriteSoundIds((prev) => {
      const exists = prev.includes(soundId);
      const next = exists ? prev.filter((id) => id !== soundId) : [soundId, ...prev];
      triggerToast(exists ? 'Removed from favorite sounds' : 'Added to favorite sounds');
      return next;
    });
  };

  const handleAddCustomSound = (newSound: SoundTrack) => {
    setSounds((prev) => [newSound, ...prev]);
    postJsonSafe('/api/sounds', newSound);
    triggerToast(`Uploaded sound "${newSound.title}"`);
  };

  const handleUseSoundCount = (soundId: string) => {
    setSounds((prev) =>
      prev.map((s) => (s.id === soundId ? { ...s, usageCount: s.usageCount + 1 } : s))
    );
    postJsonSafe(`/api/sounds/${encodeURIComponent(soundId)}/use`, {});
  };

  const handleToggleMuteThread = (threadId: string) => {
    setThreads((prev) =>
      prev.map((th) => (th.id === threadId ? { ...th, isMuted: !th.isMuted } : th))
    );
  };

  const handleDeleteThread = (threadId: string) => {
    setThreads((prev) => prev.filter((th) => th.id !== threadId));
    triggerToast('Chat deleted');
  };

  const handleAcceptRequest = (threadId: string) => {
    setThreads((prev) =>
      prev.map((th) => (th.id === threadId ? { ...th, isRequest: false, unreadCount: 0 } : th))
    );
    triggerToast('Message request accepted');
  };

  const handleBlockUser = (username: string) => {
    setSettings((prev) =>
      prev.blockedUsernames.includes(username)
        ? prev
        : { ...prev, blockedUsernames: [...prev.blockedUsernames, username] }
    );
    triggerToast(`Blocked @${username}`);
  };

  const openOrCreateChatWithCreator = (creator: CreatorSummary) => {
    const existing = threads.find((th) => th.participantUsername === creator.username);
    if (existing) {
      setActiveThreadId(existing.id);
    } else {
      const newTh: MessageThread = {
        id: `msg_${creator.id}`,
        participantName: creator.displayName,
        participantUsername: creator.username,
        participantAvatar: creator.avatar,
        lastMessage: 'Say hi to ' + creator.displayName,
        timeAgo: 'now',
        unreadCount: 0,
        rightAction: 'wave',
        messages: [],
      };
      setThreads((prev) => [newTh, ...prev]);
      setActiveThreadId(newTh.id);
    }
    setActiveCreatorId(null);
    setBottomTab('inbox');
  };

  const openFullscreenVideo = (vid: VideoItem, list: VideoItem[]) => {
    setVideos((prev) => prev.map((v) => (v.id === vid.id ? { ...v, views: v.views + 1 } : v)));
    postJsonSafe(`/api/videos/${encodeURIComponent(vid.id)}/view`, {});
    setFullscreenList(list);
    setFullscreenStartId(vid.id);
  };

  const handleEndLive = (videoId: string) => {
    setVideos((prev) =>
      prev.map((v) =>
        v.id === videoId ? { ...v, isLive: false, createdAt: 'Ended just now' } : v
      )
    );
    triggerToast('LIVE stream ended and saved to your Profile');
  };

  const handlePublishVideo = (newVideo: VideoItem) => {
    setVideos((prev) => [newVideo, ...prev]);
    if (!newVideo.isPrivate) {
      postJsonSafe('/api/videos', newVideo);
      if (newVideo.soundId) {
        setSounds((prev) =>
          prev.map((s) => (s.id === newVideo.soundId ? { ...s, usageCount: s.usageCount + 1 } : s))
        );
      }
    }
    setShowCreate(false);
    setCreateInitialSound(null);
    setBottomTab('home');
    setFeedTab(newVideo.isLive ? 'LIVE' : 'For You');
    triggerToast(newVideo.isLive ? 'You are LIVE on SHANDE UP!' : 'Posted permanently to For You feed!');
  };

  const handleUpdateUser = (updates: Partial<UserProfile>) => {
    setUser((prev) => {
      const merged = { ...prev, ...updates };
      setSavedAccounts((accs) =>
        accs.some((a) => a.id === merged.id)
          ? accs.map((a) => (a.id === merged.id ? merged : a))
          : [merged, ...accs]
      );
      return merged;
    });
    setVideos((prev) =>
      prev.map((v) =>
        v.creatorId === user.id
          ? {
              ...v,
              creatorName: updates.displayName ?? v.creatorName,
              creatorUsername: updates.username ?? v.creatorUsername,
              creatorAvatar: updates.avatar ?? v.creatorAvatar,
            }
          : v
      )
    );
    triggerToast('Profile updated');
  };

  const handleSwitchAccount = (account: UserProfile) => {
    setUser(account);
    setShowSettings(false);
    setBottomTab('profile');
    triggerToast(`Switched to @${account.username}`);
  };

  const handleClearCache = () => {
    setSettings((prev) => ({ ...prev, cacheSizeMb: 0 }));
  };

  const handleClearDownloads = async () => {
    await clearMediaBlobs();
    setVideos((prev) => prev.map((v) => ({ ...v, isOfflineAvailable: false })));
    setSettings((prev) => ({ ...prev, downloadsSizeMb: 0 }));
  };

  const handleLogOut = () => {
    setShowSettings(false);
    setIsLoggedIn(false);
  };

  const handleDeleteAccount = async () => {
    await clearMediaBlobs();
    localStorage.clear();
    setUser(INITIAL_USER_PROFILE);
    setSettings(INITIAL_SETTINGS);
    setVideos(INITIAL_VIDEOS);
    setCreators(INITIAL_CREATORS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setThreads(INITIAL_MESSAGES);
    setShowSettings(false);
    setIsLoggedIn(false);
  };

  // If logged out, show TikTok Login / Sign Up screen
  if (!isLoggedIn) {
    return (
      <AuthModal
        isOpen={true}
        canClose={false}
        onClose={() => {}}
        onSuccess={(profile) => {
          setUser(profile);
          setIsLoggedIn(true);
          setBottomTab('home');
          triggerToast(`Welcome to SHANDE UP, ${profile.displayName}!`);
        }}
      />
    );
  }

  const commentVideo = videos.find((v) => v.id === commentVideoId) || null;
  const shareVideo = videos.find((v) => v.id === shareVideoId) || null;
  const soundVideo = videos.find((v) => v.id === soundVideoId) || null;

  const activeCreator: CreatorSummary | null = (() => {
    if (!activeCreatorId) return null;
    const found = creators.find((c) => c.id === activeCreatorId);
    const creatorVids = videos.filter((v) => v.creatorId === activeCreatorId);
    const hasVipVideo = creatorVids.some((v) => v.creatorIsVip);
    if (found) {
      return { ...found, isVip: Boolean(found.isVip || hasVipVideo) };
    }
    if (creatorVids.length === 0) return null;
    const first = creatorVids[0];
    return {
      id: first.creatorId,
      displayName: first.creatorName,
      username: first.creatorUsername,
      avatar: first.creatorAvatar,
      bio: `Creator on SHANDE UP · @${first.creatorUsername}`,
      followers: first.creatorFollowers,
      following: 24,
      likes: creatorVids.reduce((acc, v) => acc + v.likes, 0),
      isFollowing: first.isFollowingCreator,
      isVip: hasVipVideo,
    };
  })();

  const isTargetCreatorVip = Boolean(
    activeCreator &&
      (activeCreator.isVip ||
        videos.some((v) => v.creatorId === activeCreator.id && v.creatorIsVip))
  );
  const isOwner = isOwnerUser(user);
  const shouldLockCreatorProfile = isTargetCreatorVip && !isVipActive && !isOwner;

  const isHomeDarkBar = bottomTab === 'home';

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-white dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] flex flex-col">
      {/* Main Active Screen */}
      <main className="relative flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {bottomTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0.92 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0.92 }}
              transition={{ duration: 0.14 }}
              className="w-full h-full"
            >
              <HomeFeed
                videos={videos}
                sounds={sounds}
                activeTab={feedTab}
                onChangeTab={setFeedTab}
                isOffline={isOffline}
                muted={muted}
                lang={settings.language}
                currentUserId={user.id}
                isVip={isVipActive}
                onOpenVip={() => setShowVipModal(true)}
                onToggleMute={() => setMuted((m) => !m)}
                onOpenSearch={() => {
                  setSearchQueryInit('');
                  setShowSearch(true);
                }}
                onToggleLike={handleToggleLike}
                onForceLike={handleForceLike}
                onToggleSave={handleToggleSave}
                onToggleFollow={handleToggleFollow}
                onOpenComments={(v) => setCommentVideoId(v.id)}
                onOpenShare={(v) => setShareVideoId(v.id)}
                onOpenSound={(v) => setSoundVideoId(v.id)}
                onOpenCreator={(cid) => {
                  if (cid === user.id) setBottomTab('profile');
                  else setActiveCreatorId(cid);
                }}
                onClickHashtag={(tag) => {
                  setSearchQueryInit(tag);
                  setShowSearch(true);
                }}
                onToggleOfflineSim={() =>
                  setSettings((prev) => ({ ...prev, simulateOffline: false }))
                }
                onEndLive={handleEndLive}
                blockedUsernames={settings.blockedUsernames}
                mutedUsernames={settings.mutedUsernames}
              />
            </motion.div>
          )}

          {bottomTab === 'friends' && (
            <motion.div
              key="friends"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="w-full h-full"
            >
              <FriendsView
                user={user}
                settings={settings}
                creators={creators}
                videos={videos}
                sounds={sounds}
                isOffline={isOffline}
                muted={muted}
                lang={settings.language}
                onUpdateSettings={(updates) =>
                  setSettings((prev) => ({ ...prev, ...updates }))
                }
                onToggleMute={() => setMuted((m) => !m)}
                onToggleFollow={handleToggleFollow}
                onToggleLike={handleToggleLike}
                onForceLike={handleForceLike}
                onToggleSave={handleToggleSave}
                onOpenComments={(v) => setCommentVideoId(v.id)}
                onOpenShare={(v) => setShareVideoId(v.id)}
                onOpenSound={(v) => setSoundVideoId(v.id)}
                onOpenCreator={(cid) => {
                  if (cid === user.id) setBottomTab('profile');
                  else setActiveCreatorId(cid);
                }}
                onClickHashtag={(tag) => {
                  setSearchQueryInit(tag);
                  setShowSearch(true);
                }}
                onOpenCreateStory={() => {
                  setCreateInitialSound(null);
                  setShowCreate(true);
                }}
                onOpenSearch={() => {
                  setSearchQueryInit('');
                  setShowSearch(true);
                }}
                onMessageCreator={openOrCreateChatWithCreator}
                onBlockUser={handleBlockUser}
                onNotifyToast={triggerToast}
              />
            </motion.div>
          )}

          {bottomTab === 'inbox' && (
            <motion.div
              key="inbox"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="w-full h-full"
            >
              <InboxView
                user={user}
                settings={settings}
                notifications={notifications}
                threads={threads}
                videos={videos}
                lang={settings.language}
                activeThreadId={activeThreadId}
                onUpdateSettings={(updates) =>
                  setSettings((prev) => ({ ...prev, ...updates }))
                }
                onSelectThread={(tid) => {
                  setActiveThreadId(tid);
                  if (tid) {
                    setThreads((prev) =>
                      prev.map((th) => (th.id === tid ? { ...th, unreadCount: 0 } : th))
                    );
                  }
                }}
                onSendMessage={handleSendMessage}
                onMarkAllRead={() =>
                  setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
                }
                onToggleFollowBack={(notifId, actorUsername) => {
                  setNotifications((prev) =>
                    prev.map((n) =>
                      n.id === notifId ? { ...n, isFollowingBack: !n.isFollowingBack, read: true } : n
                    )
                  );
                  const matchedCreator = creators.find((c) => c.username === actorUsername);
                  if (matchedCreator) {
                    handleToggleFollow(matchedCreator.id);
                  } else {
                    triggerToast(`Updated follow status for @${actorUsername}`);
                  }
                }}
                onPlayVideoById={(vidId) => {
                  const target = videos.find((v) => v.id === vidId);
                  if (target) {
                    openFullscreenVideo(target, videos);
                  }
                }}
                onToggleMuteThread={handleToggleMuteThread}
                onDeleteThread={handleDeleteThread}
                onAcceptRequest={handleAcceptRequest}
                onBlockUser={handleBlockUser}
                onOpenFriends={() => setBottomTab('friends')}
                onOpenCreateStory={() => {
                  setCreateInitialSound(null);
                  setShowCreate(true);
                }}
                onNotifyToast={triggerToast}
              />
            </motion.div>
          )}

          {bottomTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="w-full h-full"
            >
              <ProfileView
                user={user}
                videos={videos}
                lang={settings.language}
                isPrivateAccount={settings.privateAccount}
                unreadCount={unreadInboxCount}
                onOpenSettings={() => setShowSettings(true)}
                onOpenEditProfile={() => setShowEditProfile(true)}
                onOpenAuth={() => setShowAuthModal(true)}
                onOpenFriends={() => setBottomTab('friends')}
                onOpenInbox={() => setBottomTab('inbox')}
                onOpenCreateStory={() => {
                  setCreateInitialSound(null);
                  setShowCreate(true);
                }}
                onOpenVip={() => setShowVipModal(true)}
                onPlayVideo={openFullscreenVideo}
                onShareProfile={() => {
                  navigator.clipboard?.writeText(`${window.location.origin}/@${user.username}`).catch(() => {});
                  triggerToast('Profile link copied');
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Responsive Bottom Navigation Bar (5 TikTok buttons: Home, Friends, +, Inbox [9], Profile) */}
      <nav
        aria-label="Primary navigation"
        className={`relative z-30 shrink-0 border-t transition-colors ${
          isHomeDarkBar
            ? 'bg-black border-white/10 text-white'
            : 'bg-white dark:bg-[#0B0B0F] border-zinc-200 dark:border-zinc-800 text-[#161823] dark:text-[#F5F5F7]'
        }`}
      >
        <div className="max-w-3xl mx-auto grid grid-cols-5 items-center h-16 px-1">
          {/* Home */}
          <button
            type="button"
            onClick={() => setBottomTab('home')}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-opacity ${
              bottomTab === 'home' ? 'opacity-100 font-bold' : 'opacity-60 hover:opacity-90'
            }`}
          >
            <Home className={`w-6 h-6 ${bottomTab === 'home' ? 'fill-current' : ''}`} />
            <span className="text-[10px] tracking-tight">{t(settings.language, 'home')}</span>
          </button>

          {/* Friends */}
          <button
            type="button"
            onClick={() => setBottomTab('friends')}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-opacity ${
              bottomTab === 'friends' ? 'opacity-100 font-bold' : 'opacity-60 hover:opacity-90'
            }`}
          >
            <Users className={`w-6 h-6 ${bottomTab === 'friends' ? 'fill-current' : ''}`} />
            <span className="text-[10px] tracking-tight">{t(settings.language, 'friends')}</span>
          </button>

          {/* + (Post) Button */}
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              setCreateInitialSound(null);
              setShowCreate(true);
            }}
            aria-label="Create post"
            className="flex items-center justify-center min-h-[44px] active:scale-95 transition-transform"
          >
            <div className="relative w-11 h-7 flex items-center justify-center">
              <span className="absolute left-0 w-9 h-7 rounded-lg bg-[#25F4EE]" />
              <span className="absolute right-0 w-9 h-7 rounded-lg bg-[#FE2C55]" />
              <span
                className={`relative w-9 h-7 rounded-lg flex items-center justify-center ${
                  isHomeDarkBar ? 'bg-white text-black' : 'bg-[#161823] dark:bg-white text-white dark:text-black'
                }`}
              >
                <Plus className="w-5 h-5 stroke-[2.6]" />
              </span>
            </div>
          </button>

          {/* Inbox with Red Badge 9 */}
          <button
            type="button"
            onClick={() => {
              setActiveThreadId(null);
              setBottomTab('inbox');
            }}
            className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-opacity ${
              bottomTab === 'inbox' ? 'opacity-100 font-bold' : 'opacity-60 hover:opacity-90'
            }`}
          >
            <div className="relative">
              <MessageSquare className={`w-6 h-6 ${bottomTab === 'inbox' ? 'fill-current' : ''}`} />
              {unreadInboxCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FE2C55] text-white text-[10px] font-bold flex items-center justify-center tabular-nums shadow">
                  {unreadInboxCount > 99 ? '99+' : unreadInboxCount}
                </span>
              )}
            </div>
            <span className="text-[10px] tracking-tight">{t(settings.language, 'inbox')}</span>
          </button>

          {/* Profile */}
          <button
            type="button"
            onClick={() => setBottomTab('profile')}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-opacity ${
              bottomTab === 'profile' ? 'opacity-100 font-bold' : 'opacity-60 hover:opacity-90'
            }`}
          >
            <User className={`w-6 h-6 ${bottomTab === 'profile' ? 'fill-current' : ''}`} />
            <span className="text-[10px] tracking-tight">{t(settings.language, 'profile')}</span>
          </button>
        </div>
        <div className="flex justify-center pb-1.5 pt-0.5 pointer-events-none">
          <div
            className={`w-32 h-1 rounded-full ${
              isHomeDarkBar ? 'bg-white/90' : 'bg-zinc-900/25 dark:bg-white/80'
            }`}
          />
        </div>
      </nav>

      {/* Fullscreen Video Modal (for Profile / Search / Friends / Inbox tiles) */}
      <FullscreenVideoModal
        videos={fullscreenList.map((fv) => videos.find((v) => v.id === fv.id) || fv)}
        sounds={sounds}
        startVideoId={fullscreenStartId}
        isOffline={isOffline}
        muted={muted}
        lang={settings.language}
        currentUserId={user.id}
        isVip={isVipActive}
        onClose={() => setFullscreenStartId(null)}
        onToggleMute={() => setMuted((m) => !m)}
        onToggleLike={handleToggleLike}
        onForceLike={handleForceLike}
        onToggleSave={handleToggleSave}
        onToggleFollow={handleToggleFollow}
        onOpenComments={(v) => setCommentVideoId(v.id)}
        onOpenShare={(v) => setShareVideoId(v.id)}
        onOpenSound={(v) => setSoundVideoId(v.id)}
        onOpenCreator={(cid) => {
          setFullscreenStartId(null);
          if (cid === user.id) setBottomTab('profile');
          else setActiveCreatorId(cid);
        }}
        onClickHashtag={(tag) => {
          setFullscreenStartId(null);
          setSearchQueryInit(tag);
          setShowSearch(true);
        }}
      />

      {/* Interactive Sheets & Fullscreen Views */}
      <CommentSheet
        video={commentVideo}
        creators={creators}
        currentUsername={user.username}
        isVip={isVipActive}
        lang={settings.language}
        onClose={() => setCommentVideoId(null)}
        onOpenVip={() => setShowVipModal(true)}
        onAddComment={handleAddComment}
        onAddReply={handleAddReply}
        onToggleCommentLike={handleToggleCommentLike}
        onPinComment={handlePinComment}
        onDeleteComment={handleDeleteComment}
        onReportComment={handleReportComment}
        onClickHashtag={(tag) => {
          setCommentVideoId(null);
          setSearchQueryInit(tag);
          setShowSearch(true);
        }}
      />

      <ShareSheet
        video={shareVideo}
        threads={threads}
        lang={settings.language}
        allowDownload={settings.downloadVideos}
        isVip={isVipActive}
        onOpenVip={() => setShowVipModal(true)}
        onDownloadNoWatermark={handleDownloadNoWatermark}
        onClose={() => setShareVideoId(null)}
        onToggleRepost={handleToggleRepost}
        onSaveOffline={handleSaveOffline}
        onSendToThread={handleSendVideoToThread}
        onIncrementShare={(vid) => {
          setVideos((prev) =>
            prev.map((v) => (v.id === vid ? { ...v, shares: v.shares + 1 } : v))
          );
          postJsonSafe(`/api/videos/${encodeURIComponent(vid)}/share`, {});
        }}
      />

      <SoundSheet
        video={soundVideo}
        videos={videos}
        sounds={sounds}
        favoriteSoundIds={favoriteSoundIds}
        onToggleFavoriteSound={handleToggleFavoriteSound}
        onPlayVideo={openFullscreenVideo}
        onClose={() => setSoundVideoId(null)}
        onUseSound={(snd) => {
          handleUseSoundCount(snd.id);
          setCreateInitialSound(snd);
          setShowCreate(true);
        }}
      />

      {shouldLockCreatorProfile && activeCreator ? (
        <div
          className="fixed inset-0 z-[65] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setActiveCreatorId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-[#0D0D14] text-white rounded-3xl p-6 text-center space-y-5 border border-amber-400/40 shadow-2xl"
          >
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 text-black flex items-center justify-center mx-auto text-2xl shadow-lg">
              🔒
            </div>

            <div className="space-y-2">
              <h3 className="font-display font-extrabold text-xl text-amber-300">
                Account ya VIP 🔒
              </h3>
              <p className="text-xs text-zinc-200 leading-relaxed">
                Ili kuingia hapa lazima uwe VIP.<br />
                Lipa 2000 Wiki / 5000 Mwezi
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setActiveCreatorId(null);
                  setShowVipModal(true);
                }}
                className="w-full h-12 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 hover:brightness-105 text-black font-display font-extrabold text-sm shadow-lg shadow-amber-500/30"
              >
                [ LIPA SASA ]
              </button>
              <button
                type="button"
                onClick={() => setActiveCreatorId(null)}
                className="w-full h-10 rounded-2xl bg-white/10 hover:bg-white/25 text-white font-display font-bold text-xs"
              >
                Ghairi
              </button>
            </div>
          </div>
        </div>
      ) : (
        <CreatorProfileModal
          creator={activeCreator}
          videos={videos}
          onClose={() => setActiveCreatorId(null)}
          onToggleFollow={handleToggleFollow}
          onMessageCreator={openOrCreateChatWithCreator}
          onPlayVideo={(vid, list) => {
            setActiveCreatorId(null);
            openFullscreenVideo(vid, list);
          }}
        />
      )}

      {showSearch && (
        <SearchView
          initialQuery={searchQueryInit}
          videos={videos}
          creators={creators}
          sounds={sounds}
          lang={settings.language}
          onClose={() => setShowSearch(false)}
          onPlayVideo={openFullscreenVideo}
          onToggleFollow={handleToggleFollow}
          onUseSound={(snd) => {
            handleUseSoundCount(snd.id);
            setCreateInitialSound(snd);
            setShowCreate(true);
          }}
        />
      )}

      {showCreate && (
        <CreateStudio
          user={user}
          sounds={sounds}
          initialSound={createInitialSound}
          favoriteSoundIds={favoriteSoundIds}
          settings={settings}
          onUpdateSettings={(updates) =>
            setSettings((prev) => ({ ...prev, ...updates }))
          }
          onToggleFavoriteSound={handleToggleFavoriteSound}
          onAddCustomSound={handleAddCustomSound}
          onUseSoundCount={handleUseSoundCount}
          onOpenVip={() => setShowVipModal(true)}
          onClose={() => {
            setShowCreate(false);
            setCreateInitialSound(null);
          }}
          onPublish={handlePublishVideo}
        />
      )}

      {showSettings && (
        <SettingsView
          user={user}
          savedAccounts={savedAccounts}
          settings={settings}
          onClose={() => setShowSettings(false)}
          onUpdateSettings={(updates) =>
            setSettings((prev) => ({ ...prev, ...updates }))
          }
          onUpdateUser={handleUpdateUser}
          onOpenEditProfile={() => setShowEditProfile(true)}
          onSwitchAccount={handleSwitchAccount}
          onOpenAddAccount={() => setShowAuthModal(true)}
          onClearCache={handleClearCache}
          onClearDownloads={handleClearDownloads}
          onLogOut={handleLogOut}
          onDeleteAccount={handleDeleteAccount}
        />
      )}

      <EditProfileModal
        isOpen={showEditProfile}
        user={user}
        onClose={() => setShowEditProfile(false)}
        onSave={handleUpdateUser}
      />

      <AuthModal
        isOpen={showAuthModal}
        canClose={true}
        onClose={() => setShowAuthModal(false)}
        onSuccess={(profile) => {
          const nextProfile = { ...profile, avatar: profile.avatar || ASSET_IMAGES.massAvatar };
          setUser(nextProfile);
          setSavedAccounts((accs) =>
            accs.some((a) => a.id === nextProfile.id)
              ? accs.map((a) => (a.id === nextProfile.id ? nextProfile : a))
              : [nextProfile, ...accs]
          );
          setIsLoggedIn(true);
          setShowAuthModal(false);
          setBottomTab('home');
          triggerToast(`Signed in as ${profile.displayName}`);
        }}
      />

      <VipModal
        isOpen={showVipModal}
        user={user}
        pendingPayments={pendingPayments}
        onClose={() => setShowVipModal(false)}
        onSubmitPendingPayment={handleSubmitPendingPayment}
        onActivateDirectVip={(plan, method) => handleActivateVip(plan, method)}
        onOpenAdminPanel={() => setShowAdminModal(true)}
      />

      <AdminPanelModal
        isOpen={showAdminModal}
        pendingPayments={pendingPayments}
        usersList={savedAccounts.length > 0 ? savedAccounts : [user]}
        videosList={videos}
        blockedUsernames={settings.blockedUsernames || []}
        onClose={() => setShowAdminModal(false)}
        onApprovePayment={handleApprovePayment}
        onRejectPayment={handleRejectPayment}
        onToggleBanUser={handleToggleBanUser}
        onGiveFreeVipUser={handleGiveFreeVip}
        onDeleteVideo={handleDeleteVideo}
      />

      {/* Global Toast */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[70] px-4 py-2 rounded-full bg-black/85 text-white text-xs font-semibold shadow-xl pointer-events-none">
          {toast}
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
