import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Lock,
  ShieldAlert,
  Smartphone,
  X,
} from 'lucide-react';
import { UserProfile, VipPaymentMethod, VipPlanId, VideoItem, isOwnerUser } from '../types';

export interface PendingVipPayment {
  id: string;
  username: string;
  displayName: string;
  planId: VipPlanId;
  planName: string;
  amountTzs: number;
  transactionId: string;
  date: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

interface VipModalProps {
  isOpen: boolean;
  user: UserProfile;
  pendingPayments: PendingVipPayment[];
  onClose: () => void;
  onSubmitPendingPayment: (payment: Omit<PendingVipPayment, 'id' | 'date' | 'status'>) => void;
  onActivateDirectVip: (plan: VipPlanId, method: VipPaymentMethod) => void;
  onOpenAdminPanel?: () => void;
}

interface VipPlanDef {
  id: VipPlanId;
  name: string;
  priceTzs: number;
  priceLabel: string;
  durationLabel: string;
  durationDays: number;
  badge?: string;
  desc: string;
}

const VIP_PLANS: VipPlanDef[] = [
  {
    id: 'weekly',
    name: 'Weekly',
    priceTzs: 2000,
    priceLabel: '2,000 TZS',
    durationLabel: '7 Days',
    durationDays: 7,
    desc: 'Flexible 7-day VIP access',
  },
  {
    id: 'monthly',
    name: 'Monthly',
    priceTzs: 5000,
    priceLabel: '5,000 TZS',
    durationLabel: '30 Days',
    durationDays: 30,
    badge: 'BEST VALUE',
    desc: 'Full month · Best value in Tanzania',
  },
  {
    id: 'yearly',
    name: 'Yearly',
    priceTzs: 40000,
    priceLabel: '40,000 TZS',
    durationLabel: '365 Days',
    durationDays: 365,
    badge: 'SAVE 33%',
    desc: '12 full months of VIP privileges',
  },
];

const OWNER_MPESA_NUMBER = '0712835123';
const OWNER_NAME = 'Jonisia mvimba';

type VipFlowStep = 'plans' | 'lipa_page' | 'pending_submitted' | 'success';

export const VipModal: React.FC<VipModalProps> = ({
  isOpen,
  user,
  pendingPayments,
  onClose,
  onSubmitPendingPayment,
  onActivateDirectVip,
  onOpenAdminPanel,
}) => {
  const [step, setStep] = useState<VipFlowStep>('plans');
  const [selectedPlan, setSelectedPlan] = useState<VipPlanId>(user.vipPlan || 'monthly');
  const [transactionId, setTransactionId] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const owner = isOwnerUser(user);

  const isCurrentlyVip = Boolean(
    user.isVip && (!user.vipExpiresAt || user.vipExpiresAt > Date.now())
  );
  const activePlanObj = VIP_PLANS.find((p) => p.id === selectedPlan) || VIP_PLANS[1];
  const remainingDays = user.vipExpiresAt
    ? Math.max(1, Math.ceil((user.vipExpiresAt - Date.now()) / (24 * 60 * 60 * 1000)))
    : activePlanObj.durationDays;
  const expiryDateStr = user.vipExpiresAt
    ? new Date(user.vipExpiresAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  const userExistingPending = pendingPayments.find(
    (p) => p.username === user.username && p.status === 'PENDING'
  );

  const handleOpenLipaPage = (planId: VipPlanId) => {
    setSelectedPlan(planId);
    setErrorMsg(null);
    setTransactionId('');
    setStep('lipa_page');
  };

  const handleNimelipaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTx = transactionId.trim().toUpperCase();
    if (cleanTx.length < 5) {
      setErrorMsg('Tafadhali weka M-Pesa Transaction ID halali (mfano: 9AB1C2D3E4).');
      return;
    }
    onSubmitPendingPayment({
      username: user.username,
      displayName: user.displayName,
      planId: activePlanObj.id,
      planName: `${activePlanObj.name} (${activePlanObj.durationLabel})`,
      amountTzs: activePlanObj.priceTzs,
      transactionId: cleanTx,
    });
    setStep('success');
  };

  return (
    <div
      className="fixed inset-0 z-[65] bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#0D0D14] text-white rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col overflow-hidden border border-amber-500/35 shadow-2xl"
      >
        {/* Header */}
        <header className="px-4 py-3.5 flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-amber-500/15 shrink-0">
          <div className="flex items-center gap-2">
            {step === 'lipa_page' ? (
              <button
                type="button"
                onClick={() => setStep('plans')}
                aria-label="Back to plans"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <span className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 text-black flex items-center justify-center shadow-lg">
                <Crown className="w-4 h-4 fill-black" />
              </span>
            )}
            <div>
              <h2 className="font-display font-extrabold text-base tracking-tight flex items-center gap-1.5">
                <span>
                  {step === 'lipa_page'
                    ? 'Lipa kwa M-Pesa'
                    : step === 'pending_submitted'
                    ? 'Inasubiri Uthibitisho'
                    : step === 'success'
                    ? 'VIP Imewaka'
                    : 'SHANDE UP VIP Tanzania'}
                </span>
                <span className="text-sm">👑</span>
              </h2>
              <p className="text-[11px] text-amber-300/90 font-medium">
                {step === 'lipa_page'
                  ? `${activePlanObj.name} · ${activePlanObj.priceLabel}`
                  : 'Tanzania Owner Number Payment'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close VIP"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* STEP 1: PLANS & BENEFITS */}
        {step === 'plans' && owner ? (
          <div className="flex-1 overflow-y-auto p-5 space-y-5 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 text-black flex items-center justify-center mx-auto shadow-xl shadow-amber-500/20">
              <Crown className="w-10 h-10 fill-black" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display font-extrabold text-2xl text-amber-300">
                Owner Account · VIP Free Forever 👑
              </h3>
              <p className="text-xs text-zinc-300 max-w-sm mx-auto leading-relaxed">
                Wewe ni mmiliki (Owner) wa SHANDE UP! Akaunti yako ina VIP ya milele bure kabisa bila kulipa ada yoyote, haina mwisho wa muda (Never Expires).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-amber-400/30 text-left space-y-2.5 text-xs">
              <p className="font-bold text-amber-300">Sifa Zako za Owner VIP:</p>
              <ul className="space-y-1.5 text-zinc-200">
                <li className="flex items-center gap-2">✓ Gold Crown 👑 kwenye profile na comments</li>
                <li className="flex items-center gap-2">✓ No Ads kabisa</li>
                <li className="flex items-center gap-2">✓ Pakua video bila Watermark HD</li>
                <li className="flex items-center gap-2">✓ VIP Stickers & Effects zote zimefunguliwa</li>
                <li className="flex items-center gap-2">✓ Upload video za dakika 10</li>
                <li className="flex items-center gap-2">✓ Ona nani kaangalia profile yako (Profile Views)</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAdminPanel?.();
              }}
              className="w-full h-12 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 hover:brightness-105 text-black font-display font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/30"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Fungua Admin Panel ({pendingPayments.filter((p) => p.status === 'PENDING').length} Pending VIPs)</span>
            </button>
          </div>
        ) : step === 'plans' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {!isCurrentlyVip && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-red-500/20 via-amber-500/15 to-red-500/20 border border-amber-400/50 text-center space-y-2 shadow-lg">
                <div className="w-12 h-12 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 flex items-center justify-center mx-auto text-xl">
                  🔒
                </div>
                <div className="space-y-1">
                  <h3 className="font-display font-extrabold text-base text-amber-300">
                    VIP Imefungwa 🔒
                  </h3>
                  <p className="text-xs text-zinc-200 leading-relaxed">
                    Hiki ni cha VIP tu.<br />
                    Lipa ili kufungua:<br />
                    <span className="font-bold text-white">Weekly 2000 · Monthly 5000 · Yearly 40000 TZS</span>
                  </p>
                </div>
                <div className="pt-1">
                  <span className="inline-block px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-300 to-amber-500 text-black font-display font-extrabold text-xs shadow">
                    [ LIPA SASA ]
                  </span>
                </div>
              </div>
            )}

            {isCurrentlyVip && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-400/20 to-yellow-600/20 border border-amber-400/50 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 text-black flex items-center justify-center shrink-0">
                    <Crown className="w-5 h-5 fill-black" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display font-extrabold text-sm text-amber-300">
                      VIP Active · {(user.vipPlan || 'monthly').toUpperCase()} PLAN
                    </p>
                    <p className="text-xs text-white/80 flex items-center gap-1 truncate">
                      <Clock className="w-3 h-3 text-amber-300 shrink-0" />
                      <span>
                        {remainingDays} days left
                        {expiryDateStr ? ` · Expires ${expiryDateStr}` : ''}
                      </span>
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold shrink-0">
                  ACTIVE 👑
                </span>
              </div>
            )}

            {userExistingPending && (
              <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-xs space-y-1">
                <p className="font-bold text-amber-300">⏳ Malipo yako yanayosubiri (PENDING):</p>
                <p className="text-white">
                  Plan: {userExistingPending.planName} ({userExistingPending.amountTzs} TZS) · TxID:{' '}
                  <span className="font-mono text-amber-300">{userExistingPending.transactionId}</span>
                </p>
                <p className="text-zinc-300">Subiri mwenye mtandao athibitishe, VIP itawaka muda si mrefu!</p>
              </div>
            )}

            {/* 3 PLANS */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Chagua Plan ya VIP
              </h3>
              <div className="space-y-3">
                {VIP_PLANS.map((plan) => {
                  const isMonthly = plan.id === 'monthly';
                  return (
                    <div
                      key={plan.id}
                      className={`rounded-2xl p-4 border transition-all space-y-3 ${
                        isMonthly
                          ? 'border-amber-400 bg-gradient-to-br from-amber-400/20 via-amber-500/10 to-transparent shadow-lg shadow-amber-500/10'
                          : 'border-white/15 bg-white/5 hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-display font-extrabold text-base">{plan.name}</span>
                            {plan.badge && (
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wider ${
                                  plan.badge === 'BEST VALUE'
                                    ? 'bg-amber-400 text-black'
                                    : 'bg-[#FE2C55] text-white'
                                }`}
                              >
                                {plan.badge}
                              </span>
                            )}
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="font-display font-extrabold text-xl text-amber-300 tabular-nums">
                              {plan.priceLabel}
                            </span>
                            <span className="text-xs text-zinc-400">· {plan.durationLabel}</span>
                          </div>
                          <p className="text-xs text-zinc-400">{plan.desc}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleOpenLipaPage(plan.id)}
                          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-300 to-amber-500 hover:brightness-105 text-black font-display font-extrabold text-xs shrink-0 shadow-md active:scale-95 transition-transform"
                        >
                          Subscribe
                        </button>
                      </div>

                      <div className="pt-2 border-t border-white/10 grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-zinc-200">
                        {[
                          'No Ads',
                          'Gold Crown 👑',
                          'No Watermark HD',
                          'VIP Stickers & FX',
                          '10m Videos',
                          'Profile Views + FYP First',
                        ].map((perk) => (
                          <span key={perk} className="flex items-center gap-1 truncate">
                            <Check className="w-3 h-3 text-amber-400 shrink-0" />
                            <span className="truncate">{perk}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: LIPA KWA M-PESA KWENDA 0712835123 */}
        {step === 'lipa_page' && (
          <form onSubmit={handleNimelipaSubmit} className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-400/20 to-amber-600/10 border border-amber-400/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-display font-extrabold text-base text-amber-300">
                  Lipa kwa M-Pesa
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-400 text-black font-extrabold text-xs">
                  {activePlanObj.priceLabel}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-black/60 border border-amber-400/30 font-mono text-sm space-y-1">
                <p className="text-amber-300 font-bold">Namba ya M-Pesa: {OWNER_MPESA_NUMBER}</p>
                <p className="text-white">Jina: [{OWNER_NAME}]</p>
              </div>
            </div>

            {/* Instructions */}
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs">
              <p className="font-bold text-amber-300">Maelekezo ya Kulipa:</p>
              <ol className="list-decimal list-inside space-y-1 text-zinc-200 leading-relaxed">
                <li>Nenda M-Pesa (Vodacom / Tigo / Airtel / Halotel)</li>
                <li>Tuma Pesa</li>
                <li>Weka namba hii <span className="font-bold text-amber-300">{OWNER_MPESA_NUMBER}</span></li>
                <li>Weka kiasi <span className="font-bold text-amber-300">{activePlanObj.priceTzs}</span> TZS</li>
                <li>Utapokea SMS ya uthibitisho yenye Transaction ID</li>
              </ol>
            </div>

            {/* Enter Transaction ID input */}
            <div className="space-y-2 bg-white/5 border border-white/10 rounded-2xl p-3.5">
              <label className="block text-xs font-bold text-zinc-200 mb-1">
                Weka M-Pesa Transaction ID (Kutoka kwenye SMS)
              </label>
              <input
                type="text"
                required
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="mfano: 9AB1C2D3E4"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-white/25 text-sm text-white placeholder:text-zinc-500 font-mono uppercase focus:outline-none focus:border-amber-400"
              />
              <p className="text-[10px] text-zinc-400">
                Baada ya kutuma pesa, andika namba ya kumbukumbu ya muamala hapa juu.
              </p>
              {errorMsg && <p className="text-xs font-semibold text-[#FE2C55]">{errorMsg}</p>}
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 hover:brightness-105 text-black font-display font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 active:scale-[0.99] transition-all"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Nimelipa · Tuma Ombi</span>
            </button>
          </form>
        )}

        {/* STEP 3: SUCCESS SCREEN (INSTANT ACTIVATION) */}
        {step === 'success' && (
          <div className="p-6 py-10 flex flex-col items-center text-center space-y-5">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 text-black flex items-center justify-center shadow-xl shadow-amber-500/20">
              <Crown className="w-10 h-10 fill-black" />
            </div>

            <div className="space-y-2">
              <h3 className="font-display font-extrabold text-2xl text-amber-300">
                Karibu VIP 👑!
              </h3>
              <p className="text-xs text-zinc-200 max-w-xs mx-auto leading-relaxed">
                VIP imewaka mara moja! Sasa unaweza kutumia sifa zote za VIP bila kikomo. Gold Crown imeonekana kwenye profile yako.
              </p>
            </div>

            <div className="w-full max-w-xs p-3 rounded-xl bg-white/5 border border-amber-400/30 text-xs font-mono space-y-1 text-left">
              <p className="text-zinc-400">Username: @{user.username}</p>
              <p className="text-zinc-400">Plan: {activePlanObj.name}</p>
              <p className="text-amber-300 font-bold">TxID: {transactionId.toUpperCase()}</p>
              <p className="text-emerald-400 font-bold">Status: ACTIVE 👑 (Instant)</p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full max-w-xs h-12 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 hover:brightness-105 text-black font-display font-extrabold text-sm shadow-lg shadow-amber-500/30"
            >
              Anza Kutumia VIP 👑
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------- OWNER ADMIN PANEL MODAL -------------------- */
interface AdminPanelModalProps {
  isOpen: boolean;
  pendingPayments: PendingVipPayment[];
  usersList: UserProfile[];
  videosList: VideoItem[];
  blockedUsernames: string[];
  onClose: () => void;
  onApprovePayment: (paymentId: string) => void;
  onRejectPayment: (paymentId: string) => void;
  onToggleBanUser: (username: string) => void;
  onGiveFreeVipUser: (username: string) => void;
  onDeleteVideo: (videoId: string) => void;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  pendingPayments,
  usersList,
  videosList,
  blockedUsernames,
  onClose,
  onApprovePayment,
  onRejectPayment,
  onToggleBanUser,
  onGiveFreeVipUser,
  onDeleteVideo,
}) => {
  const [tab, setTab] = useState<'payments' | 'users' | 'videos'>('payments');
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#14141B] text-white rounded-3xl max-h-[85vh] flex flex-col overflow-hidden border border-amber-500/40 shadow-2xl"
      >
        <header className="px-4 py-3.5 flex items-center justify-between border-b border-white/10 bg-amber-500/15">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-amber-400 text-black flex items-center justify-center font-bold">
              <ShieldAlert className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-display font-extrabold text-base">Owner Super Admin Panel 👑</h2>
              <p className="text-[11px] text-amber-300">Full Control · Users, Payments & Videos</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin panel"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Tabs */}
        <div className="grid grid-cols-3 border-b border-white/10 bg-black/40 text-xs font-bold text-center shrink-0">
          <button
            type="button"
            onClick={() => setTab('payments')}
            className={`py-2.5 transition-colors ${tab === 'payments' ? 'bg-amber-500/20 text-amber-300 border-b-2 border-amber-400' : 'text-zinc-400 hover:text-white'}`}
          >
            Payments ({pendingPayments.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('users')}
            className={`py-2.5 transition-colors ${tab === 'users' ? 'bg-amber-500/20 text-amber-300 border-b-2 border-amber-400' : 'text-zinc-400 hover:text-white'}`}
          >
            Users ({usersList.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('videos')}
            className={`py-2.5 transition-colors ${tab === 'videos' ? 'bg-amber-500/20 text-amber-300 border-b-2 border-amber-400' : 'text-zinc-400 hover:text-white'}`}
          >
            Videos ({videosList.length})
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {tab === 'payments' && (
            pendingPayments.length === 0 ? (
              <div className="py-16 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-amber-400 mx-auto" />
                <p className="font-display font-bold text-base">Hakuna malipo bado</p>
                <p className="text-xs text-zinc-400">Malipo ya M-Pesa yataonekana hapa.</p>
              </div>
            ) : (
              pendingPayments.map((p) => (
                <div key={p.id} className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-300">@{p.username} ({p.displayName})</span>
                    <span className={`px-2 py-0.5 rounded font-extrabold text-[10px] ${
                      p.status === 'APPROVED' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
                    }`}>
                      {p.status} 👑
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-black/50 font-mono text-zinc-300 space-y-0.5">
                    <p>Plan: <span className="text-white">{p.planName}</span> ({p.amountTzs} TZS)</p>
                    <p>TxID: <span className="text-amber-300 font-bold">{p.transactionId}</span></p>
                    <p>Date: {p.date}</p>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-zinc-400">Fake TxID? Revoke VIP:</span>
                    <div className="flex items-center gap-2">
                      {p.status !== 'APPROVED' && (
                        <button type="button" onClick={() => onApprovePayment(p.id)} className="px-3 py-1 rounded-xl bg-emerald-500 text-white font-bold">
                          Restore VIP
                        </button>
                      )}
                      <button type="button" onClick={() => onRejectPayment(p.id)} className="px-3 py-1 rounded-xl bg-red-500/20 text-red-300 font-bold">
                        Remove VIP
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )
          )}

          {tab === 'users' && (
            usersList.map((u) => {
              const isBanned = blockedUsernames.includes(u.username);
              const isVip = u.isVip;
              return (
                <div key={u.id} className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={u.avatar} alt={u.displayName} className="w-10 h-10 rounded-full object-cover shrink-0" />
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate flex items-center gap-1">
                        <span>{u.displayName}</span>
                        {isVip && <span>👑</span>}
                      </p>
                      <p className="text-zinc-400 truncate">@{u.username} · {u.phoneNumber || u.email || 'Phone user'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onGiveFreeVipUser(u.username)}
                      className={`px-3 py-1.5 rounded-xl font-bold ${isVip ? 'bg-amber-400/20 text-amber-300' : 'bg-amber-400 text-black hover:brightness-105'}`}
                    >
                      {isVip ? 'VIP Active 👑' : 'Give VIP Free 👑'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleBanUser(u.username)}
                      className={`px-3 py-1.5 rounded-xl font-bold ${isBanned ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'}`}
                    >
                      {isBanned ? 'Unban' : 'Ban'}
                    </button>
                  </div>
                </div>
              );
            })
          )}

          {tab === 'videos' && (
            videosList.map((v) => (
              <div key={v.id} className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-16 rounded-lg bg-zinc-800 overflow-hidden shrink-0">
                    <img src={v.posterUrl || v.videoUrl || ''} alt={v.caption} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <p className="font-bold text-white truncate">@{v.creatorUsername}</p>
                    <p className="text-zinc-300 truncate">{v.caption || 'No caption'}</p>
                    <p className="text-[10px] text-zinc-500">{v.likes} likes · {v.views} views</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteVideo(v.id)}
                  className="px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 font-bold shrink-0"
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
