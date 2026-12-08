import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  AtSign,
  Ban,
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Database,
  Download,
  Eye,
  FileText,
  Filter,
  Flag,
  FolderX,
  Globe,
  HardDrive,
  HelpCircle,
  Heart,
  Info,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  MessageSquare,
  MessageSquareWarning,
  Moon,
  Phone,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Repeat2,
  Scissors,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  User,
  UserCheck,
  UserPlus,
  Video,
  WifiOff,
} from 'lucide-react';
import { AppSettings, LanguageCode, PrivacyAudience, UserProfile } from '../types';
import { LANGUAGE_OPTIONS } from '../utils/i18n';
import { PWAInstallButton } from './PWAInstallButton';

const DRAFTS_STORAGE_KEY = 'shande_up_drafts_v1';
const REPORTS_STORAGE_KEY = 'shande_up_reports_v1';
const APP_VERSION = 'v36.4.0 (2026.12)';

interface SettingsViewProps {
  user: UserProfile;
  savedAccounts: UserProfile[];
  settings: AppSettings;
  onClose: () => void;
  onUpdateSettings: (updates: Partial<AppSettings>) => void;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
  onOpenEditProfile: () => void;
  onSwitchAccount: (account: UserProfile) => void;
  onOpenAddAccount: () => void;
  onClearCache: () => void;
  onClearDownloads: () => void;
  onLogOut: () => void;
  onDeleteAccount: () => void;
}

type SettingsSubView =
  | 'main'
  | 'account'
  | 'username'
  | 'phone'
  | 'email'
  | 'password'
  | 'switch_account'
  | 'privacy'
  | 'who_watch'
  | 'blocked'
  | 'security'
  | 'content_prefs'
  | 'notifications'
  | 'display'
  | 'language'
  | 'datasaver'
  | 'space'
  | 'report_problem'
  | 'help_center'
  | 'terms'
  | 'guidelines'
  | 'report_user';

const CONTENT_TOPIC_OPTIONS = [
  'Dance & Music',
  'STEM & Tech',
  'Travel & Nature',
  'Comedy',
  'Gaming',
  'Food & Cooking',
  'Fashion & Beauty',
  'Sports & Fitness',
];

const HELP_FAQS = [
  {
    q: 'Why is my video still visible after closing SHANDE UP?',
    a: 'All posted videos are stored permanently on the SHANDE UP feed and your Profile Videos tab so they never disappear across refreshes or restarts.',
  },
  {
    q: 'How do I add sounds or upload my own audio?',
    a: 'Tap + Create, tap Add sound at the top of the Camera, and pick Trending, For You, Favorite, or Upload sound to use your own audio file.',
  },
  {
    q: 'How do I control who can watch, comment, Duet, or Stitch?',
    a: 'Open Settings -> Privacy to choose Everyone, Friends, Only you, or No one for videos, comments, Duet, Stitch, and messages.',
  },
  {
    q: 'How do Drafts and Offline videos work?',
    a: 'Drafts are saved locally in Create -> Drafts. Videos marked for offline playback remain watchable even when Offline mode or Data saver is active.',
  },
  {
    q: 'How do I switch or recover my account?',
    a: 'Go to Settings -> Switch account to switch between saved profiles or sign in with your Phone, Email, or Google account.',
  },
];

const ToggleSwitch: React.FC<{
  checked: boolean;
  onToggle: () => void;
  ariaLabel?: string;
}> = ({ checked, onToggle, ariaLabel }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={onToggle}
    className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
      checked ? 'bg-[#FE2C55]' : 'bg-zinc-300 dark:bg-zinc-700'
    }`}
  >
    <span
      className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

const SwitchRow: React.FC<{
  icon?: React.ComponentType<{ className?: string }>;
  label: string;
  description?: string;
  checked: boolean;
  onToggle: () => void;
  statusLabel?: string;
}> = ({ icon: Icon, label, description, checked, onToggle, statusLabel }) => (
  <div className="flex items-center justify-between gap-4 py-3.5 px-4">
    <div className="flex items-center gap-3 min-w-0">
      {Icon && <Icon className="w-4 h-4 text-zinc-500 shrink-0" />}
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        {description && (
          <p className="text-xs text-[#52545E] dark:text-zinc-400 mt-0.5">{description}</p>
        )}
      </div>
    </div>
    <div className="flex items-center gap-2.5 shrink-0">
      {statusLabel && (
        <span className="text-xs text-[#52545E] dark:text-zinc-400 font-medium">
          {statusLabel}
        </span>
      )}
      <ToggleSwitch checked={checked} onToggle={onToggle} ariaLabel={label} />
    </div>
  </div>
);

const AudienceSelectorRow: React.FC<{
  icon?: React.ComponentType<{ className?: string }>;
  label: string;
  value: PrivacyAudience;
  onChange: (v: PrivacyAudience) => void;
}> = ({ icon: Icon, label, value, onChange }) => (
  <div className="py-3.5 px-4 space-y-2">
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2.5 text-sm font-medium">
        {Icon && <Icon className="w-4 h-4 text-zinc-500" />}
        <span>{label}</span>
      </span>
      <span className="text-xs font-semibold text-[#FE2C55]">
        {value === 'everyone' ? 'Everyone' : value === 'friends' ? 'Friends' : 'No one'}
      </span>
    </div>
    <div className="grid grid-cols-3 gap-1.5">
      {[
        { id: 'everyone' as const, label: 'Everyone' },
        { id: 'friends' as const, label: 'Friends' },
        { id: 'no_one' as const, label: 'No one' },
      ].map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            value === opt.id
              ? 'bg-[#161823] dark:bg-white text-white dark:text-[#161823]'
              : 'bg-[#F1F1F2] dark:bg-zinc-800 text-[#52545E] dark:text-zinc-300'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  </div>
);

function getDraftCount(): number {
  try {
    const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  savedAccounts,
  settings,
  onClose,
  onUpdateSettings,
  onUpdateUser,
  onOpenEditProfile,
  onSwitchAccount,
  onOpenAddAccount,
  onClearCache,
  onClearDownloads,
  onLogOut,
  onDeleteAccount,
}) => {
  const [subView, setSubView] = useState<SettingsSubView>('main');

  // Account edit states
  const [usernameInput, setUsernameInput] = useState(user.username);
  const [phoneInput, setPhoneInput] = useState(user.phoneNumber || user.contactValue || '');
  const [emailInput, setEmailInput] = useState(user.email || '');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwError, setPwError] = useState('');

  // Privacy & Content states
  const [newBlockHandle, setNewBlockHandle] = useState('');
  const [newKeyword, setNewKeyword] = useState('');

  // Safety & Support states
  const [reportCategory, setReportCategory] = useState('Video playback');
  const [reportText, setReportText] = useState('');
  const [pastReports, setPastReports] = useState<
    { id: string; category: string; text: string; createdAt: string }[]
  >(() => {
    try {
      const raw = localStorage.getItem(REPORTS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [reportUserHandle, setReportUserHandle] = useState('');
  const [reportUserReason, setReportUserReason] = useState('Spam or misleading');
  const [reportUserDetails, setReportUserDetails] = useState('');
  const [alsoBlockReported, setAlsoBlockReported] = useState(true);
  const [helpQuery, setHelpQuery] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Storage & About states
  const [draftCount, setDraftCount] = useState<number>(() => getDraftCount());
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setUsernameInput(user.username);
    setPhoneInput(user.phoneNumber || user.contactValue || '');
    setEmailInput(user.email || '');
  }, [user]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const handleClearDrafts = () => {
    try {
      localStorage.removeItem(DRAFTS_STORAGE_KEY);
    } catch {
      // ignore
    }
    setDraftCount(0);
    showToast('All drafts cleared');
  };

  const handleCheckUpdate = () => {
    if (checkingUpdate) return;
    setCheckingUpdate(true);
    window.setTimeout(() => {
      setCheckingUpdate(false);
      onUpdateSettings({ lastUpdateCheck: 'Latest version · Checked just now' });
      showToast(`SHANDE UP ${APP_VERSION} is up to date`);
    }, 600);
  };

  const renderToast = () =>
    toast ? (
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] px-4 py-2 rounded-full bg-black/90 text-white text-xs font-semibold shadow-xl">
        {toast}
      </div>
    ) : null;

  const renderHeader = (title: string, onBack: () => void) => (
    <header className="sticky top-0 z-20 bg-white/95 dark:bg-[#0B0B0F]/95 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 px-3 h-14 flex items-center justify-between">
      <button
        type="button"
        onClick={onBack}
        className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
        aria-label="Back"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>
      <h1 className="font-display font-bold text-base">{title}</h1>
      <div className="w-10" />
    </header>
  );

  const watchLabel =
    settings.whoCanWatchVideos === 'friends'
      ? 'Friends'
      : settings.whoCanWatchVideos === 'only_you'
      ? 'Only you'
      : 'Everyone';

  const audienceLabel = (v: PrivacyAudience) =>
    v === 'everyone' ? 'Everyone' : v === 'friends' ? 'Friends' : 'No one';

  // -------------------- MANAGE ACCOUNT --------------------
  if (subView === 'account') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto pb-12">
        {renderHeader('Manage account', () => setSubView('main'))}
        <div className="max-w-2xl mx-auto p-4 space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
            <button
              type="button"
              onClick={onOpenEditProfile}
              className="w-full p-4 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              <span className="text-sm font-medium">Profile</span>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                {user.displayName} <ChevronRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('username')}
              className="w-full p-4 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              <span className="text-sm font-medium">Username</span>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                @{user.username} <ChevronRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('phone')}
              className="w-full p-4 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              <span className="text-sm font-medium">Phone number</span>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                {user.phoneNumber || user.contactValue || 'Add phone'}
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('email')}
              className="w-full p-4 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              <span className="text-sm font-medium">Email</span>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                {user.email || 'Add email'} <ChevronRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('password')}
              className="w-full p-4 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              <span className="text-sm font-medium">Password</span>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                {settings.passwordUpdatedAt || 'Set'} <ChevronRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('security')}
              className="w-full p-4 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              <span className="text-sm font-medium">Security & 2-step verification</span>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                {settings.twoFactorAuth ? 'On' : 'Off'} <ChevronRight className="w-4 h-4" />
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="w-full p-4 rounded-2xl bg-white dark:bg-[#14141B] border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 font-semibold text-sm flex items-center justify-between"
          >
            <span>Delete account</span>
            <Trash2 className="w-4 h-4" />
          </button>

          {confirmDelete && (
            <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 space-y-3">
              <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                Delete @{user.username}? Your saved login and local profile will be reset.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="flex-1 py-2 rounded-xl bg-white dark:bg-zinc-900 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={onDeleteAccount}
                  className="flex-1 py-2 rounded-xl bg-red-600 text-white text-xs font-bold"
                >
                  Delete Account
                </button>
              </div>
            </div>
          )}
        </div>
        {renderToast()}
      </div>
    );
  }

  // -------------------- USERNAME --------------------
  if (subView === 'username') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto">
        {renderHeader('Username', () => setSubView('main'))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const clean = usernameInput.trim().replace(/^@/, '').replace(/\s+/g, '.');
            if (clean.length < 3) {
              showToast('Username must be at least 3 characters');
              return;
            }
            onUpdateUser({ username: clean });
            showToast(`Username updated to @${clean}`);
            setSubView('main');
          }}
          className="max-w-2xl mx-auto p-4 space-y-4"
        >
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 p-4 space-y-2">
            <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400">
              SHANDE UP Handle
            </label>
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900">
              <span className="text-sm font-bold text-zinc-500">@</span>
              <input
                type="text"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="username"
                className="flex-1 bg-transparent text-sm focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-zinc-500">
              Your profile link: shandeup.app/@{usernameInput.trim().replace(/^@/, '') || user.username}
            </p>
          </div>
          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#FE2C55] text-white font-display font-bold text-sm"
          >
            Save username
          </button>
        </form>
        {renderToast()}
      </div>
    );
  }

  // -------------------- PHONE NUMBER --------------------
  if (subView === 'phone') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto">
        {renderHeader('Phone number', () => setSubView('main'))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = phoneInput.trim();
            if (trimmed.length < 6) {
              showToast('Enter a valid phone number');
              return;
            }
            onUpdateUser({ phoneNumber: trimmed, contactValue: trimmed, authProvider: 'phone' });
            showToast('Phone number saved');
            setSubView('main');
          }}
          className="max-w-2xl mx-auto p-4 space-y-4"
        >
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 p-4 space-y-2">
            <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400">
              Phone number
            </label>
            <input
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="+263 77 444 0192"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
            />
            <p className="text-[11px] text-zinc-500">
              Used for sign-in verification and account recovery.
            </p>
          </div>
          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#FE2C55] text-white font-display font-bold text-sm"
          >
            Save phone number
          </button>
        </form>
        {renderToast()}
      </div>
    );
  }

  // -------------------- EMAIL --------------------
  if (subView === 'email') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto">
        {renderHeader('Email', () => setSubView('main'))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = emailInput.trim();
            if (!trimmed.includes('@')) {
              showToast('Enter a valid email address');
              return;
            }
            onUpdateUser({ email: trimmed, contactValue: trimmed });
            showToast('Email saved');
            setSubView('main');
          }}
          className="max-w-2xl mx-auto p-4 space-y-4"
        >
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 p-4 space-y-2">
            <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400">
              Email address
            </label>
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
            />
            <p className="text-[11px] text-zinc-500">
              Receive security alerts and password reset links.
            </p>
          </div>
          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#FE2C55] text-white font-display font-bold text-sm"
          >
            Save email
          </button>
        </form>
        {renderToast()}
      </div>
    );
  }

  // -------------------- PASSWORD --------------------
  if (subView === 'password') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto">
        {renderHeader('Password', () => setSubView('main'))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPwError('');
            if (newPw.length < 6) {
              setPwError('New password must be at least 6 characters.');
              return;
            }
            if (newPw !== confirmPw) {
              setPwError('Passwords do not match.');
              return;
            }
            setCurrentPw('');
            setNewPw('');
            setConfirmPw('');
            onUpdateSettings({ passwordUpdatedAt: 'Updated just now' });
            showToast('Password updated and saved');
            setSubView('main');
          }}
          className="max-w-2xl mx-auto p-4 space-y-4"
        >
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 p-4 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-1">
                Current password
              </label>
              <input
                type="password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                placeholder="Enter current password"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-1">
                New password
              </label>
              <input
                type="password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-1">
                Confirm new password
              </label>
              <input
                type="password"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
              />
            </div>
            {pwError && <p className="text-xs font-semibold text-[#FE2C55]">{pwError}</p>}
          </div>
          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#FE2C55] text-white font-display font-bold text-sm"
          >
            Update password
          </button>
        </form>
        {renderToast()}
      </div>
    );
  }

  // -------------------- SWITCH ACCOUNT --------------------
  if (subView === 'switch_account') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto pb-12">
        {renderHeader('Switch account', () => setSubView('main'))}
        <div className="max-w-2xl mx-auto p-4 space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            {savedAccounts.map((acc) => {
              const isActive = acc.id === user.id && acc.username === user.username;
              return (
                <button
                  key={`${acc.id}_${acc.username}`}
                  type="button"
                  onClick={() => {
                    if (!isActive) {
                      onSwitchAccount(acc);
                      showToast(`Switched to @${acc.username}`);
                      setSubView('main');
                    }
                  }}
                  className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={acc.avatar}
                      alt={acc.displayName}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover shrink-0 border border-zinc-200 dark:border-zinc-700"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{acc.displayName}</p>
                      <p className="text-xs text-[#52545E] dark:text-zinc-400 truncate">
                        @{acc.username}
                      </p>
                    </div>
                  </div>
                  {isActive ? (
                    <span className="flex items-center gap-1 text-xs font-bold text-[#FE2C55]">
                      <CheckCircle2 className="w-4 h-4" />
                      Active
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-zinc-500">Switch</span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAddAccount();
              }}
              className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <div className="w-11 h-11 rounded-full bg-[#F1F1F2] dark:bg-zinc-800 flex items-center justify-center">
                <Plus className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold">Add account</span>
            </button>
          </div>
        </div>
        {renderToast()}
      </div>
    );
  }

  // -------------------- WHO CAN WATCH YOUR VIDEOS --------------------
  if (subView === 'who_watch') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto">
        {renderHeader('Who can watch your videos', () => setSubView('main'))}
        <div className="max-w-2xl mx-auto p-4 space-y-3">
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            {[
              {
                id: 'everyone' as const,
                title: 'Everyone',
                desc: 'Anyone on SHANDE UP can watch your videos on For You and Profile.',
              },
              {
                id: 'friends' as const,
                title: 'Friends',
                desc: 'Only mutual followers you follow back can watch your new videos.',
              },
              {
                id: 'only_you' as const,
                title: 'Only you',
                desc: 'Videos stay private in your Profile Locked tab.',
              },
            ].map((opt) => {
              const selected = settings.whoCanWatchVideos === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ whoCanWatchVideos: opt.id });
                    showToast(`Default video audience: ${opt.title}`);
                  }}
                  className="w-full flex items-center justify-between gap-4 px-4 py-4 text-left hover:bg-zinc-50 dark:hover:bg-zinc-900"
                >
                  <div>
                    <p className="text-sm font-semibold">{opt.title}</p>
                    <p className="text-xs text-[#52545E] dark:text-zinc-400 mt-0.5">{opt.desc}</p>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      selected
                        ? 'border-[#FE2C55] bg-[#FE2C55]'
                        : 'border-zinc-300 dark:border-zinc-700'
                    }`}
                  >
                    {selected && <span className="w-2 h-2 rounded-full bg-white" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        {renderToast()}
      </div>
    );
  }

  // -------------------- PRIVACY --------------------
  if (subView === 'privacy') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto pb-12">
        {renderHeader('Privacy', () => setSubView('main'))}
        <div className="max-w-2xl mx-auto p-4 space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            <SwitchRow
              label="Private account"
              description="With a private account, only users you approve can follow you and watch your videos"
              checked={settings.privateAccount}
              onToggle={() => onUpdateSettings({ privateAccount: !settings.privateAccount })}
            />
            <SwitchRow
              label="Suggest account to others"
              description="Let SHANDE UP suggest your profile to contacts & mutual friends"
              checked={settings.suggestToOthers}
              onToggle={() => onUpdateSettings({ suggestToOthers: !settings.suggestToOthers })}
            />
          </div>

          <h2 className="text-xs font-semibold text-[#52545E] dark:text-zinc-400 px-2">
            Who can watch your videos
          </h2>
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 p-3 grid grid-cols-3 gap-2">
            {[
              { id: 'everyone' as const, label: 'Everyone' },
              { id: 'friends' as const, label: 'Friends' },
              { id: 'only_you' as const, label: 'Only you' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateSettings({ whoCanWatchVideos: opt.id })}
                className={`py-2 rounded-xl text-xs font-bold transition-colors ${
                  settings.whoCanWatchVideos === opt.id
                    ? 'bg-[#FE2C55] text-white'
                    : 'bg-[#F1F1F2] dark:bg-zinc-800 text-[#52545E] dark:text-zinc-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <h2 className="text-xs font-semibold text-[#52545E] dark:text-zinc-400 px-2">
            Interactions
          </h2>
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            <AudienceSelectorRow
              label="Who can comment"
              value={settings.whoCanComment}
              onChange={(val) =>
                onUpdateSettings({ whoCanComment: val, allowComments: val !== 'no_one' })
              }
            />
            <AudienceSelectorRow
              label="Who can Duet"
              value={settings.whoCanDuet}
              onChange={(val) => onUpdateSettings({ whoCanDuet: val })}
            />
            <AudienceSelectorRow
              label="Who can Stitch"
              value={settings.whoCanStitch}
              onChange={(val) => onUpdateSettings({ whoCanStitch: val })}
            />
            <AudienceSelectorRow
              label="Who can message you"
              value={settings.whoCanMessage}
              onChange={(val) => onUpdateSettings({ whoCanMessage: val })}
            />
            <button
              type="button"
              onClick={() => setSubView('blocked')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-2.5 text-sm font-medium">
                <Ban className="w-4 h-4 text-zinc-500" />
                <span>Blocked accounts</span>
              </span>
              <span className="flex items-center gap-1 text-xs text-zinc-400 tabular-nums">
                {settings.blockedUsernames.length}
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // -------------------- BLOCKED ACCOUNTS --------------------
  if (subView === 'blocked') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto">
        {renderHeader('Blocked accounts', () => setSubView('main'))}
        <div className="max-w-2xl mx-auto p-4 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = newBlockHandle.trim().replace(/^@/, '');
              if (!clean || settings.blockedUsernames.includes(clean)) return;
              onUpdateSettings({
                blockedUsernames: [...settings.blockedUsernames, clean],
              });
              setNewBlockHandle('');
              showToast(`Blocked @${clean}`);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={newBlockHandle}
              onChange={(e) => setNewBlockHandle(e.target.value)}
              placeholder="Block a @username..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 text-sm focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#161823] dark:bg-white text-white dark:text-[#161823] text-xs font-bold"
            >
              Block
            </button>
          </form>

          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            {settings.blockedUsernames.length === 0 ? (
              <p className="p-6 text-center text-sm text-[#52545E] dark:text-zinc-400">
                No blocked accounts.
              </p>
            ) : (
              settings.blockedUsernames.map((handle) => (
                <div key={handle} className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm font-medium">@{handle}</span>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateSettings({
                        blockedUsernames: settings.blockedUsernames.filter((u) => u !== handle),
                      });
                      showToast(`Unblocked @${handle}`);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#F1F1F2] dark:bg-zinc-800 text-xs font-semibold hover:bg-zinc-200 dark:hover:bg-zinc-700"
                  >
                    Unblock
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
        {renderToast()}
      </div>
    );
  }

  // -------------------- SECURITY --------------------
  if (subView === 'security') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto">
        {renderHeader('Security', () => setSubView('account'))}
        <div className="max-w-2xl mx-auto p-4 space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            <SwitchRow
              label="2-step verification"
              description="Protect your SHANDE UP account with an extra verification step"
              checked={settings.twoFactorAuth}
              onToggle={() => onUpdateSettings({ twoFactorAuth: !settings.twoFactorAuth })}
            />
            <SwitchRow
              label="Save login info"
              description="Keep your session signed in on this device"
              checked={settings.saveLoginInfo}
              onToggle={() => onUpdateSettings({ saveLoginInfo: !settings.saveLoginInfo })}
            />
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smartphone className="w-4 h-4 text-zinc-500" />
                <div>
                  <p className="text-sm font-medium">Current Device</p>
                  <p className="text-xs text-[#52545E] dark:text-zinc-400">
                    SHANDE UP Web / Mobile App · Active now
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Trusted
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -------------------- CONTENT PREFERENCES --------------------
  if (subView === 'content_prefs') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto pb-12">
        {renderHeader('Content preferences', () => setSubView('main'))}
        <div className="max-w-2xl mx-auto p-4 space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Topic Interests</h2>
              <span className="text-xs text-zinc-400">
                {settings.contentPreferences.length} selected
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {CONTENT_TOPIC_OPTIONS.map((topic) => {
                const selected = settings.contentPreferences.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => {
                      const next = selected
                        ? settings.contentPreferences.filter((t) => t !== topic)
                        : [...settings.contentPreferences, topic];
                      onUpdateSettings({ contentPreferences: next });
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      selected
                        ? 'bg-[#FE2C55] text-white'
                        : 'bg-[#F1F1F2] dark:bg-zinc-800 text-[#52545E] dark:text-zinc-300'
                    }`}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 p-4 space-y-3">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Filter className="w-4 h-4 text-zinc-500" />
              <span>Filter video keywords</span>
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const clean = newKeyword.trim().toLowerCase();
                if (!clean || settings.filteredKeywords.includes(clean)) return;
                onUpdateSettings({
                  filteredKeywords: [...settings.filteredKeywords, clean],
                });
                setNewKeyword('');
                showToast(`Filtered "${clean}"`);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
                placeholder="Add keyword or #hashtag to hide..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#161823] dark:bg-white text-white dark:text-[#161823] text-xs font-bold"
              >
                Add
              </button>
            </form>
            {settings.filteredKeywords.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {settings.filteredKeywords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        filteredKeywords: settings.filteredKeywords.filter((k) => k !== kw),
                      })
                    }
                    className="px-3 py-1 rounded-full bg-[#F1F1F2] dark:bg-zinc-800 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <span>{kw}</span>
                    <span className="text-zinc-400">×</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              onUpdateSettings({ personalization: true });
              showToast('For You feed preferences refreshed');
            }}
            className="w-full p-4 rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-900"
          >
            <div className="text-left">
              <p className="text-sm font-bold">Refresh your For You feed</p>
              <p className="text-xs text-[#52545E] dark:text-zinc-400">
                Reset recommendations while keeping your posted videos and follows
              </p>
            </div>
            <RefreshCw className="w-4 h-4 text-[#FE2C55]" />
          </button>
        </div>
        {renderToast()}
      </div>
    );
  }

  // -------------------- NOTIFICATIONS --------------------
  if (subView === 'notifications') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto">
        {renderHeader('Notifications', () => setSubView('main'))}
        <div className="max-w-2xl mx-auto p-4">
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            <SwitchRow
              label="Push notifications"
              description="Pause or resume all SHANDE UP alerts"
              checked={settings.pushNotifications}
              onToggle={() => onUpdateSettings({ pushNotifications: !settings.pushNotifications })}
            />
            <SwitchRow
              label="Likes"
              checked={settings.likeNotifications}
              onToggle={() => onUpdateSettings({ likeNotifications: !settings.likeNotifications })}
            />
            <SwitchRow
              label="Comments"
              checked={settings.commentNotifications}
              onToggle={() =>
                onUpdateSettings({ commentNotifications: !settings.commentNotifications })
              }
            />
            <SwitchRow
              label="New Followers"
              checked={settings.followerNotifications}
              onToggle={() =>
                onUpdateSettings({ followerNotifications: !settings.followerNotifications })
              }
            />
            <SwitchRow
              label="Messages"
              checked={settings.dmNotifications}
              onToggle={() => onUpdateSettings({ dmNotifications: !settings.dmNotifications })}
            />
            <SwitchRow
              label="Live"
              checked={settings.liveNotifications}
              onToggle={() => onUpdateSettings({ liveNotifications: !settings.liveNotifications })}
            />
          </div>
        </div>
      </div>
    );
  }

  // -------------------- DISPLAY (DARK MODE) --------------------
  if (subView === 'display') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto">
        {renderHeader('Dark Mode', () => setSubView('main'))}
        <div className="max-w-2xl mx-auto p-4 space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 p-4">
            <p className="text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-3">
              Appearance
            </p>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                type="button"
                onClick={() => onUpdateSettings({ darkMode: false })}
                className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                  !settings.darkMode
                    ? 'border-[#FE2C55] bg-[#FE2C55]/5'
                    : 'border-zinc-200 dark:border-zinc-800'
                }`}
              >
                <Sun className="w-6 h-6" />
                <span className="text-sm font-semibold">Light</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ darkMode: true })}
                className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                  settings.darkMode
                    ? 'border-[#FE2C55] bg-[#FE2C55]/10'
                    : 'border-zinc-200 dark:border-zinc-800'
                }`}
              >
                <Moon className="w-6 h-6" />
                <span className="text-sm font-semibold">Dark</span>
              </button>
            </div>
            <SwitchRow
              label="Dark Mode"
              checked={settings.darkMode}
              onToggle={() => onUpdateSettings({ darkMode: !settings.darkMode })}
            />
          </div>
        </div>
      </div>
    );
  }

  // -------------------- LANGUAGE --------------------
  if (subView === 'language') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto">
        {renderHeader('Language', () => setSubView('main'))}
        <div className="max-w-2xl mx-auto p-4">
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            {LANGUAGE_OPTIONS.map((opt) => {
              const selected = settings.language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ language: opt.code as LanguageCode });
                    showToast(`Language set to ${opt.native}`);
                  }}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-zinc-50 dark:hover:bg-zinc-900"
                >
                  <div>
                    <p className="text-sm font-semibold">{opt.native}</p>
                    <p className="text-xs text-[#52545E] dark:text-zinc-400">{opt.label}</p>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selected
                        ? 'border-[#FE2C55] bg-[#FE2C55]'
                        : 'border-zinc-300 dark:border-zinc-700'
                    }`}
                  >
                    {selected && <span className="w-2 h-2 rounded-full bg-white" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        {renderToast()}
      </div>
    );
  }

  // -------------------- DATA SAVER & OFFLINE --------------------
  if (subView === 'datasaver') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto">
        {renderHeader('Data saver', () => setSubView('main'))}
        <div className="max-w-2xl mx-auto p-4">
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            <SwitchRow
              label="Data saver"
              description="Reduce cellular data usage by playing lower-bandwidth streams"
              checked={settings.dataSaver}
              onToggle={() => onUpdateSettings({ dataSaver: !settings.dataSaver })}
            />
            <SwitchRow
              label="Poor Connection / Offline Mode"
              description='Test offline playback ("Poor connection, watch your offline videos")'
              checked={settings.simulateOffline}
              onToggle={() => onUpdateSettings({ simulateOffline: !settings.simulateOffline })}
            />
          </div>
        </div>
      </div>
    );
  }

  // -------------------- FREE UP SPACE --------------------
  if (subView === 'space') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto">
        {renderHeader('Free up space', () => setSubView('main'))}
        <div className="max-w-2xl mx-auto p-4 space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            <div className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">Cache</p>
                <p className="text-xs text-[#52545E] dark:text-zinc-400 tabular-nums">
                  {settings.cacheSizeMb.toFixed(1)} MB
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClearCache();
                  showToast('Cache cleared');
                }}
                className="px-4 py-2 rounded-lg bg-[#F1F1F2] dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-bold"
              >
                Clear
              </button>
            </div>

            <div className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">Drafts</p>
                <p className="text-xs text-[#52545E] dark:text-zinc-400 tabular-nums">
                  {draftCount} saved {draftCount === 1 ? 'draft' : 'drafts'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClearDrafts}
                className="px-4 py-2 rounded-lg bg-[#F1F1F2] dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-bold"
              >
                Clear
              </button>
            </div>

            <div className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">Offline Downloads</p>
                <p className="text-xs text-[#52545E] dark:text-zinc-400 tabular-nums">
                  {settings.downloadsSizeMb.toFixed(1)} MB
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClearDownloads();
                  showToast('Downloads cleared');
                }}
                className="px-4 py-2 rounded-lg bg-[#F1F1F2] dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-bold"
              >
                Clear
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onClearCache();
              handleClearDrafts();
              onClearDownloads();
              showToast('Storage space freed up');
            }}
            className="w-full h-11 rounded-xl bg-[#FE2C55] text-white font-display font-bold text-sm"
          >
            Free up all space
          </button>
        </div>
        {renderToast()}
      </div>
    );
  }

  // -------------------- REPORT A PROBLEM --------------------
  if (subView === 'report_problem') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto pb-12">
        {renderHeader('Report a problem', () => setSubView('main'))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const entry = {
              id: `rep_${Date.now()}`,
              category: reportCategory,
              text: reportText.trim(),
              createdAt: 'Just now',
            };
            const next = [entry, ...pastReports];
            setPastReports(next);
            try {
              localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(next));
            } catch {
              // ignore
            }
            setReportText('');
            showToast('Problem report submitted');
          }}
          className="max-w-2xl mx-auto p-4 space-y-4"
        >
          <select
            value={reportCategory}
            onChange={(e) => setReportCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 text-sm focus:outline-none"
          >
            <option>Video playback</option>
            <option>Camera & recording</option>
            <option>Sounds & audio</option>
            <option>Account & login</option>
            <option>Offline mode</option>
            <option>Privacy & safety</option>
          </select>
          <textarea
            rows={4}
            required
            value={reportText}
            onChange={(e) => setReportText(e.target.value)}
            placeholder="Describe the issue..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 text-sm focus:outline-none resize-none"
          />
          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#FE2C55] text-white font-display font-bold text-sm"
          >
            Submit report
          </button>

          {pastReports.length > 0 && (
            <div className="pt-4 space-y-2">
              <h2 className="text-xs font-semibold text-zinc-500 px-1">Recent Reports</h2>
              <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
                {pastReports.slice(0, 5).map((r) => (
                  <div key={r.id} className="p-3.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>{r.category}</span>
                      <span className="text-emerald-500">Sent · {r.createdAt}</span>
                    </div>
                    <p className="text-xs text-[#52545E] dark:text-zinc-400 mt-1">{r.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>
        {renderToast()}
      </div>
    );
  }

  // -------------------- HELP CENTER --------------------
  if (subView === 'help_center') {
    const filteredFaqs = HELP_FAQS.filter(
      (f) =>
        !helpQuery.trim() ||
        f.q.toLowerCase().includes(helpQuery.toLowerCase()) ||
        f.a.toLowerCase().includes(helpQuery.toLowerCase())
    );
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto pb-12">
        {renderHeader('Help Center', () => setSubView('main'))}
        <div className="max-w-2xl mx-auto p-4 space-y-4">
          <input
            type="text"
            value={helpQuery}
            onChange={(e) => setHelpQuery(e.target.value)}
            placeholder="Search help articles..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 text-sm focus:outline-none"
          />
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            {filteredFaqs.map((faq, idx) => {
              const open = openFaqIdx === idx;
              return (
                <button
                  key={faq.q}
                  type="button"
                  onClick={() => setOpenFaqIdx(open ? null : idx)}
                  className="w-full p-4 text-left space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-bold">{faq.q}</span>
                    <ChevronRight
                      className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${
                        open ? 'rotate-90' : ''
                      }`}
                    />
                  </div>
                  {open && (
                    <p className="text-xs text-[#52545E] dark:text-zinc-400 leading-relaxed pt-1">
                      {faq.a}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // -------------------- TERMS OF SERVICE --------------------
  if (subView === 'terms') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto pb-12">
        {renderHeader('Terms of Service', () => setSubView('main'))}
        <div className="max-w-2xl mx-auto p-4">
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 p-5 space-y-4 text-xs leading-relaxed text-[#52545E] dark:text-zinc-300">
            <h2 className="text-base font-display font-bold text-[#161823] dark:text-white">
              SHANDE UP Terms of Service
            </h2>
            <p>Effective Date: December 2026</p>
            <p>
              1. Your Content: You retain ownership of every video, sound, photo, and sticker composition you publish on SHANDE UP.
            </p>
            <p>
              2. Community Use: Respect creator copyrights, keep public interactions safe, and honor user privacy preferences (Everyone, Friends, Only you).
            </p>
            <p>
              3. Account Security: Keep your username, phone number, email, and password up to date. You may switch or log out of accounts at any time.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // -------------------- COMMUNITY GUIDELINES --------------------
  if (subView === 'guidelines') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto pb-12">
        {renderHeader('Community Guidelines', () => setSubView('main'))}
        <div className="max-w-2xl mx-auto p-4">
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 p-5 space-y-3 text-xs leading-relaxed text-[#52545E] dark:text-zinc-300">
            <h2 className="text-base font-display font-bold text-[#161823] dark:text-white">
              SHANDE UP Community Guidelines
            </h2>
            <p>
              • Creativity & Respect: Celebrate authentic music, dance, STEM, travel, and daily stories without harassment, hate speech, or impersonation.
            </p>
            <p>
              • Safety First: Do not upload dangerous challenges, spam, or deceptive links.
            </p>
            <p>
              • Moderation Tools: Use Privacy controls, Blocked accounts, and Report user whenever someone violates these guidelines.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // -------------------- REPORT USER --------------------
  if (subView === 'report_user') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto pb-12">
        {renderHeader('Report user', () => setSubView('main'))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const clean = reportUserHandle.trim().replace(/^@/, '');
            if (!clean) {
              showToast('Enter a @username to report');
              return;
            }
            const nextReported = Array.from(new Set([...(settings.reportedUsers || []), clean]));
            const nextBlocked =
              alsoBlockReported && !settings.blockedUsernames.includes(clean)
                ? [...settings.blockedUsernames, clean]
                : settings.blockedUsernames;
            onUpdateSettings({
              reportedUsers: nextReported,
              blockedUsernames: nextBlocked,
            });
            setReportUserHandle('');
            setReportUserDetails('');
            showToast(
              alsoBlockReported ? `Reported & blocked @${clean}` : `Reported @${clean}`
            );
            setSubView('main');
          }}
          className="max-w-2xl mx-auto p-4 space-y-4"
        >
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200 dark:border-zinc-800 p-4 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-1">
                Username to report
              </label>
              <input
                type="text"
                required
                value={reportUserHandle}
                onChange={(e) => setReportUserHandle(e.target.value)}
                placeholder="@username"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-1">
                Reason
              </label>
              <select
                value={reportUserReason}
                onChange={(e) => setReportUserReason(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
              >
                <option>Spam or misleading</option>
                <option>Harassment or bullying</option>
                <option>Impersonation</option>
                <option>Inappropriate content</option>
                <option>Intellectual property</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-1">
                Details (optional)
              </label>
              <textarea
                rows={3}
                value={reportUserDetails}
                onChange={(e) => setReportUserDetails(e.target.value)}
                placeholder="Tell us what happened..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none resize-none"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-sm font-medium">Also block this user</span>
              <ToggleSwitch
                checked={alsoBlockReported}
                onToggle={() => setAlsoBlockReported((v) => !v)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#FE2C55] text-white font-display font-bold text-sm"
          >
            Submit user report
          </button>
        </form>
        {renderToast()}
      </div>
    );
  }

  // -------------------- MAIN SETTINGS SCREEN (ALL 8 TIKTOK SECTIONS) --------------------
  return (
    <div className="fixed inset-0 z-50 bg-[#F8F8F8] dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] overflow-y-auto pb-16">
      {/* 1. TOP BAR: Back arrow, Settings title */}
      {renderHeader('Settings', onClose)}

      <div className="max-w-2xl mx-auto p-4 space-y-5">
        {/* 2. ACCOUNT SECTION */}
        <section>
          <h2 className="text-xs font-semibold text-[#52545E] dark:text-zinc-400 px-2 mb-1.5 uppercase tracking-wider">
            Account
          </h2>
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200/80 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            <button
              type="button"
              onClick={() => setSubView('account')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <User className="w-4 h-4 text-zinc-500" />
                <span>Manage account</span>
              </span>
              <ChevronRight className="w-4 h-4 text-zinc-400" />
            </button>

            <button
              type="button"
              onClick={onOpenEditProfile}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <UserCheck className="w-4 h-4 text-zinc-500" />
                <span>Profile</span>
              </span>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                {user.displayName}
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('username')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <AtSign className="w-4 h-4 text-zinc-500" />
                <span>Username</span>
              </span>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                @{user.username}
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('phone')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <Phone className="w-4 h-4 text-zinc-500" />
                <span>Phone number</span>
              </span>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                {user.phoneNumber || user.contactValue || 'Add'}
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('email')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <Mail className="w-4 h-4 text-zinc-500" />
                <span>Email</span>
              </span>
              <span className="flex items-center gap-1 text-xs text-zinc-400 max-w-[160px] truncate">
                <span className="truncate">{user.email || 'Add email'}</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('password')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <KeyRound className="w-4 h-4 text-zinc-500" />
                <span>Password</span>
              </span>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                {settings.passwordUpdatedAt || 'Change'}
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('switch_account')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <ArrowLeftRight className="w-4 h-4 text-zinc-500" />
                <span>Switch account</span>
              </span>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                @{user.username}
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left text-[#FE2C55]"
            >
              <span className="flex items-center gap-3 text-sm font-semibold">
                <LogOut className="w-4 h-4" />
                <span>Log out</span>
              </span>
              <span className="text-xs text-zinc-400">@{user.username}</span>
            </button>
          </div>
        </section>

        {/* 3. PRIVACY SECTION */}
        <section>
          <h2 className="text-xs font-semibold text-[#52545E] dark:text-zinc-400 px-2 mb-1.5 uppercase tracking-wider">
            Privacy
          </h2>
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200/80 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            <button
              type="button"
              onClick={() => setSubView('privacy')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <Lock className="w-4 h-4 text-zinc-500" />
                <span>Privacy</span>
              </span>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                {settings.privateAccount ? 'Private account' : 'Public account'}
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('who_watch')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <Eye className="w-4 h-4 text-zinc-500" />
                <span>Who can watch your videos</span>
              </span>
              <span className="flex items-center gap-1 text-xs text-[#FE2C55] font-semibold">
                {watchLabel}
                <ChevronRight className="w-4 h-4 text-zinc-400" />
              </span>
            </button>

            <AudienceSelectorRow
              icon={MessageCircle}
              label="Who can comment"
              value={settings.whoCanComment}
              onChange={(val) =>
                onUpdateSettings({ whoCanComment: val, allowComments: val !== 'no_one' })
              }
            />

            <AudienceSelectorRow
              icon={Repeat2}
              label="Who can Duet"
              value={settings.whoCanDuet}
              onChange={(val) => onUpdateSettings({ whoCanDuet: val })}
            />

            <AudienceSelectorRow
              icon={Scissors}
              label="Who can Stitch"
              value={settings.whoCanStitch}
              onChange={(val) => onUpdateSettings({ whoCanStitch: val })}
            />

            <AudienceSelectorRow
              icon={MessageSquare}
              label="Who can message you"
              value={settings.whoCanMessage}
              onChange={(val) => onUpdateSettings({ whoCanMessage: val })}
            />

            <button
              type="button"
              onClick={() => setSubView('blocked')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <Ban className="w-4 h-4 text-zinc-500" />
                <span>Blocked accounts</span>
              </span>
              <span className="flex items-center gap-1 text-xs text-zinc-400 tabular-nums">
                {settings.blockedUsernames.length}
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>

            <SwitchRow
              icon={UserPlus}
              label="Suggest account to others"
              checked={settings.suggestToOthers}
              statusLabel={settings.suggestToOthers ? 'On' : 'Off'}
              onToggle={() => onUpdateSettings({ suggestToOthers: !settings.suggestToOthers })}
            />
          </div>
        </section>

        {/* 4. CONTENT SECTION */}
        <section>
          <h2 className="text-xs font-semibold text-[#52545E] dark:text-zinc-400 px-2 mb-1.5 uppercase tracking-wider">
            Content
          </h2>
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200/80 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            <button
              type="button"
              onClick={() => setSubView('content_prefs')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <Sparkles className="w-4 h-4 text-zinc-500" />
                <span>Content preferences</span>
              </span>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                {settings.contentPreferences.length} topics
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('language')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <Globe className="w-4 h-4 text-zinc-500" />
                <span>Language</span>
              </span>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                {LANGUAGE_OPTIONS.find((l) => l.code === settings.language)?.native}
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>

            <SwitchRow
              icon={Moon}
              label="Dark Mode"
              checked={settings.darkMode}
              statusLabel={settings.darkMode ? 'On' : 'Off'}
              onToggle={() => onUpdateSettings({ darkMode: !settings.darkMode })}
            />

            <SwitchRow
              icon={Video}
              label="Video quality HD"
              description="Play & upload crisp 1080p HD videos"
              checked={settings.videoQualityHd}
              statusLabel={settings.videoQualityHd ? 'HD' : 'Standard'}
              onToggle={() => onUpdateSettings({ videoQualityHd: !settings.videoQualityHd })}
            />

            <SwitchRow
              icon={Database}
              label="Data saver"
              checked={settings.dataSaver}
              statusLabel={settings.dataSaver ? 'On' : 'Off'}
              onToggle={() => onUpdateSettings({ dataSaver: !settings.dataSaver })}
            />

            <SwitchRow
              icon={Download}
              label="Download videos"
              description="Allow saving your videos for offline viewing"
              checked={settings.downloadVideos}
              statusLabel={settings.downloadVideos ? 'Allow' : 'Off'}
              onToggle={() => onUpdateSettings({ downloadVideos: !settings.downloadVideos })}
            />

            <SwitchRow
              icon={Play}
              label="Autoplay"
              description="Automatically play videos when scrolling feed"
              checked={settings.autoplay}
              statusLabel={settings.autoplay ? 'On' : 'Off'}
              onToggle={() => onUpdateSettings({ autoplay: !settings.autoplay })}
            />

            <SwitchRow
              icon={WifiOff}
              label="Offline mode (Poor connection)"
              checked={settings.simulateOffline}
              statusLabel={settings.simulateOffline ? 'On' : 'Off'}
              onToggle={() => onUpdateSettings({ simulateOffline: !settings.simulateOffline })}
            />
          </div>
        </section>

        {/* 5. NOTIFICATIONS SECTION */}
        <section>
          <h2 className="text-xs font-semibold text-[#52545E] dark:text-zinc-400 px-2 mb-1.5 uppercase tracking-wider">
            Notifications
          </h2>
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200/80 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            <SwitchRow
              icon={Bell}
              label="Push notifications"
              checked={settings.pushNotifications}
              statusLabel={settings.pushNotifications ? 'On' : 'Off'}
              onToggle={() => onUpdateSettings({ pushNotifications: !settings.pushNotifications })}
            />
            <SwitchRow
              icon={Heart}
              label="Likes"
              checked={settings.likeNotifications}
              onToggle={() => onUpdateSettings({ likeNotifications: !settings.likeNotifications })}
            />
            <SwitchRow
              icon={MessageCircle}
              label="Comments"
              checked={settings.commentNotifications}
              onToggle={() =>
                onUpdateSettings({ commentNotifications: !settings.commentNotifications })
              }
            />
            <SwitchRow
              icon={UserPlus}
              label="New Followers"
              checked={settings.followerNotifications}
              onToggle={() =>
                onUpdateSettings({ followerNotifications: !settings.followerNotifications })
              }
            />
            <SwitchRow
              icon={MessageSquare}
              label="Messages"
              checked={settings.dmNotifications}
              onToggle={() => onUpdateSettings({ dmNotifications: !settings.dmNotifications })}
            />
            <SwitchRow
              icon={Radio}
              label="Live"
              checked={settings.liveNotifications}
              onToggle={() => onUpdateSettings({ liveNotifications: !settings.liveNotifications })}
            />
          </div>
        </section>

        {/* 6. SAFETY SECTION */}
        <section>
          <h2 className="text-xs font-semibold text-[#52545E] dark:text-zinc-400 px-2 mb-1.5 uppercase tracking-wider">
            Safety
          </h2>
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200/80 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            <button
              type="button"
              onClick={() => setSubView('report_problem')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <MessageSquareWarning className="w-4 h-4 text-zinc-500" />
                <span>Report a problem</span>
              </span>
              <ChevronRight className="w-4 h-4 text-zinc-400" />
            </button>

            <button
              type="button"
              onClick={() => setSubView('help_center')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <HelpCircle className="w-4 h-4 text-zinc-500" />
                <span>Help Center</span>
              </span>
              <ChevronRight className="w-4 h-4 text-zinc-400" />
            </button>

            <button
              type="button"
              onClick={() => setSubView('terms')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <FileText className="w-4 h-4 text-zinc-500" />
                <span>Terms</span>
              </span>
              <ChevronRight className="w-4 h-4 text-zinc-400" />
            </button>

            <button
              type="button"
              onClick={() => setSubView('guidelines')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <BookOpen className="w-4 h-4 text-zinc-500" />
                <span>Community Guidelines</span>
              </span>
              <ChevronRight className="w-4 h-4 text-zinc-400" />
            </button>

            <button
              type="button"
              onClick={() => setSubView('report_user')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <Flag className="w-4 h-4 text-zinc-500" />
                <span>Report user</span>
              </span>
              <ChevronRight className="w-4 h-4 text-zinc-400" />
            </button>
          </div>
        </section>

        {/* 7. STORAGE SECTION */}
        <section>
          <h2 className="text-xs font-semibold text-[#52545E] dark:text-zinc-400 px-2 mb-1.5 uppercase tracking-wider">
            Storage
          </h2>
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200/80 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            <div className="flex items-center justify-between px-4 py-3.5">
              <span className="flex items-center gap-3 text-sm font-medium">
                <Trash2 className="w-4 h-4 text-zinc-500" />
                <span>Clear Cache</span>
              </span>
              <div className="flex items-center gap-2.5">
                <span className="text-xs text-zinc-400 tabular-nums">
                  {settings.cacheSizeMb.toFixed(1)} MB
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearCache();
                    showToast('Cache cleared');
                  }}
                  className="px-3 py-1 rounded-lg bg-[#F1F1F2] dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-bold"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between px-4 py-3.5">
              <span className="flex items-center gap-3 text-sm font-medium">
                <FolderX className="w-4 h-4 text-zinc-500" />
                <span>Clear Drafts</span>
              </span>
              <div className="flex items-center gap-2.5">
                <span className="text-xs text-zinc-400 tabular-nums">{draftCount} drafts</span>
                <button
                  type="button"
                  onClick={handleClearDrafts}
                  className="px-3 py-1 rounded-lg bg-[#F1F1F2] dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-bold"
                >
                  Clear
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSubView('space')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <HardDrive className="w-4 h-4 text-zinc-500" />
                <span>Free up space</span>
              </span>
              <span className="flex items-center gap-1 text-xs text-zinc-400 tabular-nums">
                {(settings.cacheSizeMb + settings.downloadsSizeMb).toFixed(1)} MB
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>
          </div>
        </section>

        {/* 8. ABOUT SECTION */}
        <section>
          <h2 className="text-xs font-semibold text-[#52545E] dark:text-zinc-400 px-2 mb-1.5 uppercase tracking-wider">
            About
          </h2>
          <div className="rounded-2xl bg-white dark:bg-[#14141B] border border-zinc-200/80 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
            <div className="flex items-center justify-between px-4 py-3.5">
              <span className="flex items-center gap-3 text-sm font-medium">
                <Info className="w-4 h-4 text-zinc-500" />
                <span>App version</span>
              </span>
              <span className="text-xs font-semibold text-zinc-500">{APP_VERSION}</span>
            </div>

            <button
              type="button"
              onClick={handleCheckUpdate}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <RefreshCw
                  className={`w-4 h-4 text-zinc-500 ${checkingUpdate ? 'animate-spin text-[#FE2C55]' : ''}`}
                />
                <span>Check for update</span>
              </span>
              <span className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                {checkingUpdate ? (
                  'Checking...'
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    {settings.lastUpdateCheck || 'Up to date'}
                  </>
                )}
              </span>
            </button>

            <PWAInstallButton variant="row" />
          </div>
        </section>
      </div>

      {/* Confirm Log Out Modal */}
      {confirmLogout && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setConfirmLogout(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs bg-white dark:bg-[#14141B] rounded-2xl p-5 space-y-4 text-center shadow-2xl border border-zinc-200 dark:border-zinc-800"
          >
            <h3 className="font-display font-bold text-base">Log out of @{user.username}?</h3>
            <p className="text-xs text-[#52545E] dark:text-zinc-400">
              Your videos, settings, and drafts will stay saved.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmLogout(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-800 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmLogout(false);
                  onLogOut();
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#FE2C55] text-white text-xs font-bold"
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      )}

      {renderToast()}
    </div>
  );
};
