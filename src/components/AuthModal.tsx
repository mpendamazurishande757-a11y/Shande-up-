import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail, Phone, ShieldCheck, X } from 'lucide-react';
import { UserProfile } from '../types';
import { ASSET_IMAGES } from '../data/seedData';
import { ShandeUpIcon } from './ShandeUpIcon';

interface AuthModalProps {
  isOpen: boolean;
  canClose: boolean;
  onClose: () => void;
  onSuccess: (profile: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  canClose,
  onClose,
  onSuccess,
}) => {
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [method, setMethod] = useState<'phone' | 'email' | 'google'>('phone');
  const [phone, setPhone] = useState('+263 77 444 0192');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('mass DN');
  const [username, setUsername] = useState('mass.jr444');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const completeAuth = (provider: 'phone' | 'email' | 'google', contact: string) => {
    const cleanHandle = username.trim().replace(/^@/, '') || 'mass.jr444';
    const userId =
      cleanHandle === 'mass.jr444'
        ? 'user_mass_dn'
        : `user_${cleanHandle.toLowerCase().replace(/[^a-z0-9_]/g, '_')}`;
    const profile: UserProfile = {
      id: userId,
      displayName: displayName.trim() || 'mass DN',
      username: cleanHandle,
      avatar: ASSET_IMAGES.massAvatar,
      bio: '',
      followingCount: 89,
      followerCount: 122,
      likeCount: 267,
      authProvider: provider,
      contactValue: contact,
    };
    onSuccess(profile);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (method === 'phone') {
      if (phone.trim().length < 6) {
        setError('Enter a valid phone number.');
        return;
      }
      completeAuth('phone', phone.trim());
    } else if (method === 'email') {
      if (!email.includes('@')) {
        setError('Enter a valid email address.');
        return;
      }
      if (password.length < 4) {
        setError('Password must be at least 4 characters.');
        return;
      }
      completeAuth('email', email.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white dark:bg-[#0B0B0F] text-[#161823] dark:text-[#F5F5F7] flex flex-col overflow-y-auto">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-zinc-100 dark:border-zinc-900">
        <div className="flex items-center gap-2.5">
          <ShandeUpIcon size={32} />
          <div className="font-display font-extrabold text-lg tracking-tight">SHANDE UP</div>
        </div>
        {canClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2.5">
            <div className="flex justify-center">
              <ShandeUpIcon size={76} />
            </div>
            <h1 className="text-2xl font-display font-extrabold">
              {mode === 'signup' ? 'Sign up for SHANDE UP' : 'Log in to SHANDE UP'}
            </h1>
            <p className="text-sm text-[#52545E] dark:text-zinc-400">
              Create your account, follow creators, and save offline videos.
            </p>
          </div>

          {/* Method Tabs: Phone | Email | Google */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900">
            {[
              { id: 'phone' as const, label: 'Phone', icon: Phone },
              { id: 'email' as const, label: 'Email', icon: Mail },
              { id: 'google' as const, label: 'Google', icon: ShieldCheck },
            ].map((m) => {
              const Icon = m.icon;
              const active = method === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMethod(m.id);
                    setError('');
                  }}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    active
                      ? 'bg-white dark:bg-zinc-800 text-[#161823] dark:text-white shadow-sm'
                      : 'text-[#52545E] dark:text-zinc-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* Google Quick Auth Card */}
          {method === 'google' ? (
            <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#F8F8F8] dark:bg-zinc-900/70 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center font-display font-extrabold text-lg text-[#FE2C55]">
                  G
                </div>
                <div>
                  <p className="text-sm font-bold">Continue with Google</p>
                  <p className="text-xs text-[#52545E] dark:text-zinc-400">
                    Syncs your profile and saved login
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400">
                  Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm focus:outline-none"
                />
                <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => completeAuth('google', `${username}@gmail.com`)}
                className="w-full h-12 rounded-xl bg-[#161823] dark:bg-white text-white dark:text-[#161823] font-display font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90"
              >
                <span>Continue with Google</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'signup' && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="mass DN"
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
                      placeholder="mass.jr444"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {method === 'phone' ? (
                <div>
                  <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-1">
                    Phone number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+263 77 444 0192"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-1">
                      Email address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#52545E] dark:text-zinc-400 mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F1F2] dark:bg-zinc-900 text-sm focus:outline-none"
                    />
                  </div>
                </>
              )}

              {error && <p className="text-xs font-semibold text-[#FE2C55]">{error}</p>}

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-[#FE2C55] hover:bg-[#e52349] text-white font-display font-bold text-sm shadow-lg shadow-[#FE2C55]/25 transition-all"
              >
                {mode === 'signup' ? 'Sign up & Go to Home' : 'Log in & Go to Home'}
              </button>
            </form>
          )}

          {/* Quick 1-Tap Saved Account Login */}
          <button
            type="button"
            onClick={() => completeAuth('phone', '+263 77 444 0192')}
            className="w-full py-3 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-[#F8F8F8] dark:hover:bg-zinc-900 flex items-center justify-between text-xs font-semibold"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Quick continue as mass DN (@mass.jr444)</span>
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-center text-xs text-[#52545E] dark:text-zinc-400">
            {mode === 'signup' ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={() => setMode((m) => (m === 'signup' ? 'login' : 'signup'))}
              className="text-[#FE2C55] font-bold hover:underline"
            >
              {mode === 'signup' ? 'Log in' : 'Sign up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
