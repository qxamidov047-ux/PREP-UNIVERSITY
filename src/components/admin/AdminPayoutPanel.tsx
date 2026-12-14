import {
  Check,
  CreditCard,
  ExternalLink,
  Globe,
  Inbox,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  buildMailtoReplyHref,
  countUnreadInboxMessages,
  type ContactInboxMessage,
  type ContactMessageStatus,
  type OwnerContactConfig,
} from '../../utils/contactEngine';
import { UI_COPY, t, type Locale } from '../../utils/i18n';
import {
  DEFAULT_WELCOME_TEMPLATE,
  formatProviderLabel,
  summarizeWelcomeDeliveries,
  type MemberJoinRecord,
  type WelcomeEmailChannel,
  type WelcomeTemplateConfig,
} from '../../utils/memberWelcomeEngine';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';
import { DEFAULT_SEO_CONFIG, type SeoConfig } from '../../utils/seoEngine';
import {
  computeOrderRevenueStats,
  formatCardNumberGroups,
  formatUpgradeAmount,
  type OwnerPayoutConfig,
  type UpgradeOrderRecord,
} from '../../utils/upgradeEngine';

interface AdminPayoutPanelProps {
  locale: Locale;
  accentColor: AccentColorId;
}

interface AdminAuthStatus {
  envOverrideActive: boolean;
  hasClaimedAdmin: boolean;
  requiresSetup: boolean;
}

export function AdminPayoutPanel({ locale, accentColor }: AdminPayoutPanelProps) {
  const palette = getAccentPalette(accentColor);
  const copy = UI_COPY.adminPayout;

  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [adminToken, setAdminToken] = useState<string>(''); // In-memory only (never localStorage)
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);
  const [adminTab, setAdminTab] = useState<'payouts' | 'inbox' | 'members' | 'seo'>('payouts');

  // Card Payout & Upgrade Orders State
  const [orders, setOrders] = useState<UpgradeOrderRecord[]>([]);
  const [cardHolderName, setCardHolderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardNetwork, setCardNetwork] = useState<OwnerPayoutConfig['cardNetwork']>('UzCard');
  const [bankName, setBankName] = useState('');
  const [paymentLinkUrl, setPaymentLinkUrl] = useState('');
  const [payoutSavedMsg, setPayoutSavedMsg] = useState('');
  const [payoutErrMsg, setPayoutErrMsg] = useState('');

  // Contact Inbox List
  const [messages, setMessages] = useState<ContactInboxMessage[]>([]);
  const [receiverEmail, setReceiverEmail] = useState('qxamidov047@gmail.com');
  const [telegramUsername, setTelegramUsername] = useState('');
  const [whatsappOrPhone, setWhatsappOrPhone] = useState('');
  const [contactSavedMsg, setContactSavedMsg] = useState('');
  const [contactErrMsg, setContactErrMsg] = useState('');

  // Members & Automated Welcome Email State
  const [members, setMembers] = useState<MemberJoinRecord[]>([]);
  const [welcomeTpl, setWelcomeTpl] = useState<WelcomeTemplateConfig>(DEFAULT_WELCOME_TEMPLATE);
  const [autoEmailConfigured, setAutoEmailConfigured] = useState(false);
  const [activeEmailChannel, setActiveEmailChannel] = useState<WelcomeEmailChannel>('none');
  const [welcomeSavedMsg, setWelcomeSavedMsg] = useState('');
  const [welcomeErrMsg, setWelcomeErrMsg] = useState('');
  const [resendingMemberId, setResendingMemberId] = useState<string | null>(null);

  // SEO & Search Engine Submission State
  const [seoConfig, setSeoConfig] = useState<SeoConfig>(DEFAULT_SEO_CONFIG);
  const [seoBaseUrl, setSeoBaseUrl] = useState('');
  const [seoSitemapUrl, setSeoSitemapUrl] = useState('');
  const [seoRobotsUrl, setSeoRobotsUrl] = useState('');
  const [seoIndexNowUrl, setSeoIndexNowUrl] = useState('');
  const [seoSavedMsg, setSeoSavedMsg] = useState('');
  const [seoErrMsg, setSeoErrMsg] = useState('');
  const [isPingingIndexNow, setIsPingingIndexNow] = useState(false);
  const [indexNowFeedback, setIndexNowFeedback] = useState('');
  const [isLoadingData, setIsLoadingData] = useState(false);

  const loadStatusAndConfig = useCallback(async () => {
    try {
      const statusRes = await fetch('/api/admin/status');
      if (statusRes.ok) {
        setAuthStatus((await statusRes.json()) as AdminAuthStatus);
      }
    } catch {
      // ignore
    }
  }, []);

  const loadProtectedData = useCallback(async (token: string) => {
    if (!token) return;
    setIsLoadingData(true);
    try {
      const [ordersRes, messagesRes, membersRes, seoRes] = await Promise.all([
        fetch('/api/admin/orders', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/messages', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/members', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/seo-config', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (
        ordersRes.status === 401 ||
        messagesRes.status === 401 ||
        membersRes.status === 401 ||
        seoRes.status === 401
      ) {
        setAdminToken('');
        return;
      }
      if (ordersRes.ok) {
        const data = (await ordersRes.json()) as {
          orders?: UpgradeOrderRecord[];
          payoutConfig?: OwnerPayoutConfig;
        };
        setOrders(data.orders || []);
        if (data.payoutConfig) {
          setCardHolderName(data.payoutConfig.cardHolderName || '');
          setCardNumber(data.payoutConfig.cardNumber || '');
          setCardNetwork(data.payoutConfig.cardNetwork || 'UzCard');
          setBankName(data.payoutConfig.bankName || '');
          setPaymentLinkUrl(data.payoutConfig.paymentLinkUrl || '');
        }
      }
      if (messagesRes.ok) {
        const data = (await messagesRes.json()) as {
          messages: ContactInboxMessage[];
          contactConfig?: OwnerContactConfig;
        };
        setMessages(data.messages || []);
        if (data.contactConfig) {
          setReceiverEmail(data.contactConfig.receiverEmail || 'qxamidov047@gmail.com');
          setTelegramUsername(data.contactConfig.telegramUsername || '');
          setWhatsappOrPhone(data.contactConfig.whatsappOrPhone || '');
        }
      }
      if (membersRes.ok) {
        const data = (await membersRes.json()) as {
          members: MemberJoinRecord[];
          welcomeTemplate?: WelcomeTemplateConfig;
          autoEmailConfigured?: boolean;
          activeChannel?: WelcomeEmailChannel;
        };
        setMembers(data.members || []);
        if (data.welcomeTemplate) {
          setWelcomeTpl(data.welcomeTemplate);
        }
        setAutoEmailConfigured(Boolean(data.autoEmailConfigured));
        setActiveEmailChannel(data.activeChannel || 'none');
      }
      if (seoRes.ok) {
        const data = (await seoRes.json()) as {
          seoConfig?: SeoConfig;
          baseUrl?: string;
          sitemapUrl?: string;
          robotsUrl?: string;
          indexNowKeyUrl?: string;
        };
        if (data.seoConfig) {
          setSeoConfig(data.seoConfig);
        }
        setSeoBaseUrl(data.baseUrl || '');
        setSeoSitemapUrl(data.sitemapUrl || '');
        setSeoRobotsUrl(data.robotsUrl || '');
        setSeoIndexNowUrl(data.indexNowKeyUrl || '');
      }
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    void loadStatusAndConfig();
  }, [loadStatusAndConfig]);

  useEffect(() => {
    if (adminToken) {
      void loadProtectedData(adminToken);
    }
  }, [adminToken, loadProtectedData]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmittingAuth) return;
    setIsSubmittingAuth(true);
    setAuthError('');
    try {
      let resolvedStatus = authStatus;
      if (!resolvedStatus) {
        const statusRes = await fetch('/api/admin/status');
        if (statusRes.ok) {
          resolvedStatus = (await statusRes.json()) as AdminAuthStatus;
          setAuthStatus(resolvedStatus);
        }
      }
      const endpoint = resolvedStatus?.requiresSetup ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        setAuthError(json.error || 'Kirishda xatolik');
        return;
      }
      setAdminToken(json.token);
      setPasswordInput('');
      void loadStatusAndConfig();
    } catch {
      setAuthError('Server bilan aloqa xatoligi');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleSavePayoutConfig = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setPayoutErrMsg('');
    setPayoutSavedMsg('');
    try {
      const res = await fetch('/api/admin/payout-config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          cardHolderName,
          cardNumber,
          cardNetwork,
          bankName,
          paymentLinkUrl,
          acceptManualCardTransfer: true,
          acceptCardLink: Boolean(paymentLinkUrl.trim()),
        }),
      });
      const json = (await res.json()) as { payoutConfig?: OwnerPayoutConfig; error?: string };
      if (!res.ok || !json.payoutConfig) {
        setPayoutErrMsg(json.error || 'Karta ma’lumotlarini saqlashda xatolik');
        return;
      }
      setCardNumber(json.payoutConfig.cardNumber);
      setPayoutSavedMsg('Karta ma’lumotlari saqlandi va Upgrade bo‘limiga ulandi');
    } catch {
      setPayoutErrMsg('Server bilan aloqa xatoligi');
    }
  };

  const handleOrderDecision = async (orderId: string, decision: 'approved' | 'rejected') => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/decision`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ decision }),
    });
    if (res.ok) {
      void loadProtectedData(adminToken);
    }
  };

  const handleSaveContactConfig = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setContactErrMsg('');
    setContactSavedMsg('');
    try {
      const res = await fetch('/api/admin/contact-config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          receiverEmail,
          telegramUsername,
          whatsappOrPhone,
        }),
      });
      const json = (await res.json()) as { contactConfig?: OwnerContactConfig; error?: string };
      if (!res.ok || !json.contactConfig) {
        setContactErrMsg(json.error || 'Saqlashda xatolik');
        return;
      }
      setReceiverEmail(json.contactConfig.receiverEmail);
      setTelegramUsername(json.contactConfig.telegramUsername);
      setWhatsappOrPhone(json.contactConfig.whatsappOrPhone);
      setContactSavedMsg(
        t({ uz: 'Aloqa ma’lumotlari saqlandi', en: 'Contact info saved', ru: 'Контакты сохранены' }, locale),
      );
    } catch {
      setContactErrMsg('Server xatoligi');
    }
  };

  const handleMessageStatus = async (msgId: string, status: ContactMessageStatus) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/messages/${encodeURIComponent(msgId)}/status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      void loadProtectedData(adminToken);
    }
  };

  const handleDeleteMessage = async (msgId: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/messages/${encodeURIComponent(msgId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      void loadProtectedData(adminToken);
    }
  };

  const handleSaveWelcomeTemplate = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setWelcomeErrMsg('');
    setWelcomeSavedMsg('');
    try {
      const res = await fetch('/api/admin/welcome-template', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(welcomeTpl),
      });
      const json = (await res.json()) as { welcomeTemplate?: WelcomeTemplateConfig; error?: string };
      if (!res.ok || !json.welcomeTemplate) {
        setWelcomeErrMsg(json.error || 'Shablonni saqlashda xatolik');
        return;
      }
      setWelcomeTpl(json.welcomeTemplate);
      setWelcomeSavedMsg('Xush kelibsiz xati shabloni saqlandi');
    } catch {
      setWelcomeErrMsg('Server xatoligi');
    }
  };

  const handleResendWelcome = async (memberId: string) => {
    if (!adminToken) return;
    setResendingMemberId(memberId);
    try {
      const res = await fetch(`/api/admin/members/${encodeURIComponent(memberId)}/resend`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        await loadProtectedData(adminToken);
      }
    } finally {
      setResendingMemberId(null);
    }
  };

  const handleDeleteMember = async (memberId: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/members/${encodeURIComponent(memberId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      void loadProtectedData(adminToken);
    }
  };

  const handleSaveSeoConfig = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSeoErrMsg('');
    setSeoSavedMsg('');
    try {
      const res = await fetch('/api/admin/seo-config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(seoConfig),
      });
      const json = (await res.json()) as { seoConfig?: SeoConfig; error?: string };
      if (!res.ok || !json.seoConfig) {
        setSeoErrMsg(json.error || 'SEO sozlamalarini saqlashda xatolik');
        return;
      }
      setSeoConfig(json.seoConfig);
      setSeoSavedMsg('SEO va qidiruv tasdiqlash kodlari saqlandi');
    } catch {
      setSeoErrMsg('Server bilan aloqa xatoligi');
    }
  };

  const handlePingIndexNow = async () => {
    if (!adminToken || isPingingIndexNow) return;
    setIsPingingIndexNow(true);
    setIndexNowFeedback('');
    try {
      const res = await fetch('/api/admin/seo-indexnow', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = (await res.json()) as {
        ok?: boolean;
        localMode?: boolean;
        message?: string;
        submittedUrls?: string[];
        results?: Array<{ engine: string; status: number; ok: boolean }>;
      };
      if (json.localMode && json.message) {
        setIndexNowFeedback(`${json.message} (${json.submittedUrls?.length ?? 0} ta sahifa tayyor)`);
      } else if (Array.isArray(json.results)) {
        const summary = json.results
          .map((r) => `${r.engine}: ${r.ok ? 'OK' : `Status ${r.status}`}`)
          .join(' · ');
        setIndexNowFeedback(`IndexNow yuborildi (${json.submittedUrls?.length ?? 0} URL): ${summary}`);
      } else {
        setIndexNowFeedback('IndexNow tekshiruvi bajarildi.');
      }
    } catch {
      setIndexNowFeedback('IndexNow so‘rovida xatolik yuz berdi');
    } finally {
      setIsPingingIndexNow(false);
    }
  };

  const orderStats = computeOrderRevenueStats(orders);
  const unreadMessages = countUnreadInboxMessages(messages);
  const memberStats = summarizeWelcomeDeliveries(members);

  return (
    <div
      data-testid="admin-payout-panel"
      className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/14 p-4 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {t(copy.title, locale)}
          </h2>
        </div>
        {adminToken && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAdminTab('payouts')}
              data-testid="admin-subtab-payouts"
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                adminTab === 'payouts'
                  ? palette.solidBgClass
                  : 'bg-slate-900/8 dark:bg-white/12 text-slate-700 dark:text-slate-200'
              }`}
            >
              <CreditCard className="w-3 h-3" />
              <span>Karta & Upgrade ({orderStats.pendingCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('inbox')}
              data-testid="admin-subtab-inbox"
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                adminTab === 'inbox'
                  ? palette.solidBgClass
                  : 'bg-slate-900/8 dark:bg-white/12 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Inbox className="w-3 h-3" />
              <span>Kelgan xabarlar ({unreadMessages})</span>
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('members')}
              data-testid="admin-subtab-members"
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                adminTab === 'members'
                  ? palette.solidBgClass
                  : 'bg-slate-900/8 dark:bg-white/12 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Users className="w-3 h-3" />
              <span>A’zolar ({memberStats.totalCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('seo')}
              data-testid="admin-subtab-seo"
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                adminTab === 'seo'
                  ? palette.solidBgClass
                  : 'bg-slate-900/8 dark:bg-white/12 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Globe className="w-3 h-3" />
              <span>SEO & Qidiruv</span>
            </button>
            <button
              type="button"
              onClick={() => loadProtectedData(adminToken)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 ${isLoadingData ? 'animate-spin' : ''}`} />
              <span>Yangilash</span>
            </button>
          </div>
        )}
      </div>

      {!adminToken ? (
        <form onSubmit={handleAuthSubmit} className="flex flex-col gap-2.5 max-w-md">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-white">
            {authStatus?.requiresSetup ? (
              <KeyRound className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            ) : (
              <Lock className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            )}
            <span>
              {authStatus?.requiresSetup ? t(copy.claimTitle, locale) : t(copy.loginTitle, locale)}
            </span>
          </div>

          {authStatus?.requiresSetup && (
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              {t(copy.claimDesc, locale)}
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="password"
              required
              minLength={authStatus?.requiresSetup ? 6 : 1}
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder={t(copy.passwordPlaceholder, locale)}
              data-testid="admin-payout-password-input"
              className="flex-1 min-w-0 min-h-[38px] px-3.5 rounded-full bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
            />
            <button
              type="submit"
              disabled={isSubmittingAuth}
              data-testid="admin-payout-unlock-btn"
              className={`min-h-[38px] w-full sm:w-auto shrink-0 whitespace-nowrap px-4 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-60 ${palette.solidBgClass}`}
            >
              {t(copy.unlockAdminBtn, locale)}
            </button>
          </div>
          {authError && (
            <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{authError}</p>
          )}
        </form>
      ) : adminTab === 'payouts' ? (
        /* Owner Receiving Card Configuration & Upgrade Order Approvals */
        <div className="flex flex-col gap-4" data-testid="admin-payouts-tab">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-3">
              <p className="text-[11px] text-slate-600 dark:text-slate-300">Kutilayotgan chek</p>
              <p className="mt-0.5 text-sm font-bold text-amber-600 dark:text-amber-300 tabular-nums">
                {orderStats.pendingCount}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-3">
              <p className="text-[11px] text-slate-600 dark:text-slate-300">Tasdiqlangan</p>
              <p className="mt-0.5 text-sm font-bold text-emerald-600 dark:text-emerald-300 tabular-nums">
                {orderStats.approvedCount}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-3">
              <p className="text-[11px] text-slate-600 dark:text-slate-300">Jami UZS tushum</p>
              <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                {formatUpgradeAmount(orderStats.approvedUzs, 'UZS')}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-3">
              <p className="text-[11px] text-slate-600 dark:text-slate-300">Jami USD tushum</p>
              <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                {formatUpgradeAmount(orderStats.approvedUsd, 'USD')}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSavePayoutConfig}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-slate-900/4 dark:bg-white/5 p-3.5"
          >
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Karta egasi ismi (F.I.O)</span>
              <input
                type="text"
                required
                value={cardHolderName}
                onChange={(e) => setCardHolderName(e.target.value)}
                placeholder="AZIZBEK KARIMOV"
                data-testid="admin-card-holder-input"
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Karta raqami (16 raqam, Luhn)</span>
              <input
                type="text"
                required
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumberGroups(e.target.value))}
                placeholder="8600 0000 0000 0007"
                data-testid="admin-card-number-input"
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs font-mono text-slate-900 dark:text-white"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Karta turi</span>
              <select
                value={cardNetwork}
                onChange={(e) => setCardNetwork(e.target.value as OwnerPayoutConfig['cardNetwork'])}
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              >
                <option value="UzCard">UzCard</option>
                <option value="Humo">Humo</option>
                <option value="Visa / Mastercard">Visa / Mastercard</option>
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Bank nomi</span>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="Kapitalbank / Ipak Yo‘li"
                data-testid="admin-bank-name-input"
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </label>

            <label className="sm:col-span-2 flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Payme / Click / Bank to‘lov havolasi (https://...)</span>
              <input
                type="url"
                value={paymentLinkUrl}
                onChange={(e) => setPaymentLinkUrl(e.target.value)}
                placeholder="https://payme.uz/fallback/..."
                data-testid="admin-payment-link-input"
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </label>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs">
                {payoutErrMsg && (
                  <span className="text-rose-600 dark:text-rose-400 font-medium">{payoutErrMsg}</span>
                )}
                {payoutSavedMsg && (
                  <span
                    data-testid="admin-payout-saved-msg"
                    className="text-emerald-600 dark:text-emerald-300 font-semibold"
                  >
                    {payoutSavedMsg}
                  </span>
                )}
              </div>
              <button
                type="submit"
                data-testid="admin-save-card-btn"
                className={`min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
              >
                Karta ma’lumotlarini saqlash
              </button>
            </div>
          </form>

          {/* Upgrade Orders List */}
          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Upgrade buyurtmalar va cheklar ({orders.length})
            </h3>
            {orders.length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">Hozircha buyurtmalar yo‘q.</p>
            ) : (
              <div data-testid="admin-orders-list" className="flex flex-col gap-2.5 max-h-72 overflow-y-auto pr-1">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    data-testid={`admin-order-row-${ord.id}`}
                    className="rounded-xl bg-white/80 dark:bg-slate-950/55 border border-slate-900/10 dark:border-white/14 p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                        <span>{ord.id}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase ${palette.softBgClass} ${palette.textAccentClass}`}>
                          {ord.tierId} · {ord.billingCycle}
                        </span>
                        <span className="text-emerald-600 dark:text-emerald-300">
                          {formatUpgradeAmount(ord.amount, ord.currency)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-700 dark:text-slate-300">
                        {ord.buyerName} ({ord.buyerContact}) · Chek: {ord.receiptNote}
                        {ord.senderLast4 ? ` · **** ${ord.senderLast4}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          ord.status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                            : ord.status === 'rejected'
                              ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                              : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {ord.status}
                      </span>
                      {ord.status !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => handleOrderDecision(ord.id, 'approved')}
                          data-testid={`admin-approve-order-${ord.id}`}
                          className="inline-flex items-center gap-1 min-h-[28px] px-3 rounded-full text-[11px] font-semibold bg-emerald-600 text-white cursor-pointer"
                        >
                          <Check className="w-3 h-3" />
                          <span>Tasdiqlash</span>
                        </button>
                      )}
                      {ord.status !== 'rejected' && (
                        <button
                          type="button"
                          onClick={() => handleOrderDecision(ord.id, 'rejected')}
                          data-testid={`admin-reject-order-${ord.id}`}
                          className="inline-flex items-center gap-1 min-h-[28px] px-2.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-300 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                          <span>Rad</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : adminTab === 'inbox' ? (
        /* Contact Settings & Visitor Messages Inbox */
        <div className="flex flex-col gap-4">
          <form
            onSubmit={handleSaveContactConfig}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl bg-slate-900/4 dark:bg-white/5 p-3.5"
          >
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Qabul qiluvchi Email</span>
              <input
                type="email"
                required
                value={receiverEmail}
                onChange={(e) => setReceiverEmail(e.target.value)}
                data-testid="admin-contact-email-input"
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Telegram (@username)</span>
              <input
                type="text"
                value={telegramUsername}
                onChange={(e) => setTelegramUsername(e.target.value)}
                placeholder="@username"
                data-testid="admin-contact-telegram-input"
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Telefon / WhatsApp</span>
              <input
                type="text"
                value={whatsappOrPhone}
                onChange={(e) => setWhatsappOrPhone(e.target.value)}
                placeholder="+998 90..."
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </label>

            <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs">
                {contactErrMsg && <span className="text-rose-600 dark:text-rose-400 font-medium">{contactErrMsg}</span>}
                {contactSavedMsg && <span data-testid="admin-contact-saved-msg" className="text-emerald-600 dark:text-emerald-300 font-semibold">{contactSavedMsg}</span>}
              </div>
              <button
                type="submit"
                data-testid="admin-save-contact-btn"
                className={`min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
              >
                Aloqa sozlamasini saqlash
              </button>
            </div>
          </form>

          {/* Messages List */}
          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Odamlar yozgan xabarlar ({messages.length})
            </h3>
            {messages.length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">Hozircha xabar kelmagan.</p>
            ) : (
              <div data-testid="admin-inbox-list" className="flex flex-col gap-2.5 max-h-72 overflow-y-auto pr-1">
                {messages.map((msg) => {
                  const replyHref = buildMailtoReplyHref(
                    msg.email,
                    `Re: ${msg.subject}`,
                    `\n\n--- ${msg.name} xabari ---\n${msg.message}`,
                  );
                  return (
                    <div
                      key={msg.id}
                      data-testid={`admin-msg-row-${msg.id}`}
                      className="rounded-xl bg-white/80 dark:bg-slate-950/55 border border-slate-900/10 dark:border-white/14 p-3 flex flex-col gap-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                          <span>{msg.name}</span>
                          <span className="text-slate-500 dark:text-slate-400 font-normal">
                            ({msg.email}{msg.contactHandle ? ` · ${msg.contactHandle}` : ''})
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              msg.status === 'unread'
                                ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                                : msg.status === 'replied'
                                  ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-slate-500/20 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {msg.status}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {msg.id}
                        </span>
                      </div>

                      <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                        {msg.subject}
                      </p>
                      <p className="text-xs text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap">
                        {msg.message}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {replyHref && (
                          <a
                            href={replyHref}
                            onClick={() => handleMessageStatus(msg.id, 'replied')}
                            className={`inline-flex items-center gap-1 min-h-[28px] px-3 rounded-full text-[11px] font-semibold ${palette.solidBgClass}`}
                          >
                            <Mail className="w-3 h-3" />
                            <span>Emailda javob yozish</span>
                          </a>
                        )}
                        {msg.status === 'unread' && (
                          <button
                            type="button"
                            onClick={() => handleMessageStatus(msg.id, 'read')}
                            data-testid={`admin-mark-read-${msg.id}`}
                            className="inline-flex items-center gap-1 min-h-[28px] px-3 rounded-full text-[11px] font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
                          >
                            <Check className="w-3 h-3" />
                            <span>O‘qildi</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="inline-flex items-center gap-1 min-h-[28px] px-2.5 rounded-full text-[11px] font-semibold bg-rose-500/12 text-rose-700 dark:text-rose-300 cursor-pointer ml-auto"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>O‘chirish</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : adminTab === 'members' ? (
        /* Members Onboarding & Automated Gmail/Apple Welcome Email Panel */
        <div className="flex flex-col gap-4" data-testid="admin-members-panel">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-3">
              <p className="text-[11px] text-slate-600 dark:text-slate-300">Jami a’zolar</p>
              <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                {memberStats.totalCount}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-3">
              <p className="text-[11px] text-slate-600 dark:text-slate-300">Gmail Account</p>
              <p className="mt-0.5 text-sm font-bold text-sky-600 dark:text-sky-300 tabular-nums">
                {memberStats.gmailCount}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-3">
              <p className="text-[11px] text-slate-600 dark:text-slate-300">Apple (iCloud)</p>
              <p className="mt-0.5 text-sm font-bold text-indigo-600 dark:text-indigo-300 tabular-nums">
                {memberStats.appleCount}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-3">
              <p className="text-[11px] text-slate-600 dark:text-slate-300">Avto pochta</p>
              <p className="mt-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-300">
                {autoEmailConfigured
                  ? `Faol (${activeEmailChannel.toUpperCase()})`
                  : 'SMTP/Resend kutilmoqda'}
              </p>
            </div>
          </div>

          {/* Welcome Email Template Settings */}
          <form
            onSubmit={handleSaveWelcomeTemplate}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-slate-900/4 dark:bg-white/5 p-3.5"
          >
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Sayt nomi</span>
              <input
                type="text"
                required
                value={welcomeTpl.siteName}
                onChange={(e) => setWelcomeTpl((p) => ({ ...p, siteName: e.target.value }))}
                data-testid="admin-welcome-sitename-input"
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Reply-To Email (Ega pochtasi)</span>
              <input
                type="email"
                required
                value={welcomeTpl.senderEmail}
                onChange={(e) => setWelcomeTpl((p) => ({ ...p, senderEmail: e.target.value }))}
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </label>

            <label className="sm:col-span-2 flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Xush kelibsiz sarlavhasi</span>
              <input
                type="text"
                required
                value={welcomeTpl.headline}
                onChange={(e) => setWelcomeTpl((p) => ({ ...p, headline: e.target.value }))}
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </label>

            <label className="sm:col-span-2 flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Sayt haqida avtomatik ma’lumot matni</span>
              <textarea
                rows={3}
                required
                value={welcomeTpl.aboutSiteBody}
                onChange={(e) => setWelcomeTpl((p) => ({ ...p, aboutSiteBody: e.target.value }))}
                data-testid="admin-welcome-body-input"
                className="rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 p-3 text-xs text-slate-900 dark:text-white resize-none"
              />
            </label>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs">
                {welcomeErrMsg && (
                  <span className="text-rose-600 dark:text-rose-400 font-medium">{welcomeErrMsg}</span>
                )}
                {welcomeSavedMsg && (
                  <span data-testid="admin-welcome-saved-msg" className="text-emerald-600 dark:text-emerald-300 font-semibold">
                    {welcomeSavedMsg}
                  </span>
                )}
              </div>
              <button
                type="submit"
                data-testid="admin-save-welcome-btn"
                className={`min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
              >
                Xush kelibsiz matnini saqlash
              </button>
            </div>
          </form>

          {/* Joined Members & Automated Welcome Delivery Log */}
          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Qo‘shilgan foydalanuvchilar ({members.length})
            </h3>
            {members.length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">Hozircha qo‘shilgan a’zolar yo‘q.</p>
            ) : (
              <div data-testid="admin-members-list" className="flex flex-col gap-2.5 max-h-72 overflow-y-auto pr-1">
                {members.map((m) => (
                  <div
                    key={m.id}
                    data-testid={`admin-member-row-${m.id}`}
                    className="rounded-xl bg-white/80 dark:bg-slate-950/55 border border-slate-900/10 dark:border-white/14 p-3 flex flex-col gap-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                        <span>{m.fullName}</span>
                        <span className="text-slate-500 dark:text-slate-400 font-normal">
                          ({m.email})
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${palette.softBgClass} ${palette.textAccentClass}`}>
                          {formatProviderLabel(m.provider)}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            m.deliveryStatus === 'sent'
                              ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                              : m.deliveryStatus === 'failed'
                                ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                                : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {m.deliveryStatus === 'sent' ? 'Yuborildi' : 'Navbatda'}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {m.id}
                      </span>
                    </div>

                    <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                      {m.welcomeSubject}
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">{m.deliveryNote}</p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        disabled={resendingMemberId === m.id}
                        onClick={() => handleResendWelcome(m.id)}
                        data-testid={`admin-resend-welcome-${m.id}`}
                        className={`inline-flex items-center gap-1 min-h-[28px] px-3 rounded-full text-[11px] font-semibold cursor-pointer disabled:opacity-60 ${palette.solidBgClass}`}
                      >
                        <Send className="w-3 h-3" />
                        <span>
                          {resendingMemberId === m.id ? 'Yuborilmoqda...' : 'Xatni qayta yuborish'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMember(m.id)}
                        className="inline-flex items-center gap-1 min-h-[28px] px-2.5 rounded-full text-[11px] font-semibold bg-rose-500/12 text-rose-700 dark:text-rose-300 cursor-pointer ml-auto"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>O‘chirish</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* SEO & Google / Yandex / Bing Webmaster Management Panel */
        <div className="flex flex-col gap-4" data-testid="admin-seo-panel">
          <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-3.5 flex flex-col gap-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <Search className={`w-4 h-4 ${palette.textAccentClass}`} />
                <span>Google & Yandex Qidiruv Tizimlariga Qo‘yish</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="https://search.google.com/search-console"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 dark:bg-slate-950/60 border border-slate-900/10 dark:border-white/15 font-semibold text-slate-800 dark:text-white hover:underline"
                >
                  <span>Google Search Console</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="https://webmaster.yandex.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 dark:bg-slate-950/60 border border-slate-900/10 dark:border-white/15 font-semibold text-slate-800 dark:text-white hover:underline"
                >
                  <span>Yandex Webmaster</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-700 dark:text-slate-200">
              <div>
                <span className="font-semibold">Asosiy manzil:</span>{' '}
                <code className="px-1.5 py-0.5 rounded bg-slate-900/10 dark:bg-white/10">
                  {seoBaseUrl || '/'}
                </code>
              </div>
              <div>
                <span className="font-semibold">Sitemap URL:</span>{' '}
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-medium"
                >
                  {seoSitemapUrl || '/sitemap.xml'}
                </a>
              </div>
              <div>
                <span className="font-semibold">Robots.txt:</span>{' '}
                <a
                  href="/robots.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-medium"
                >
                  {seoRobotsUrl || '/robots.txt'}
                </a>
              </div>
              <div>
                <span className="font-semibold">IndexNow kalit fayl:</span>{' '}
                <a
                  href={seoIndexNowUrl || `/${seoConfig.indexNowKey}.txt`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-medium break-all"
                >
                  /{seoConfig.indexNowKey}.txt
                </a>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSaveSeoConfig}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-slate-900/4 dark:bg-white/5 p-3.5"
          >
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Sayt nomi (og:site_name)</span>
              <input
                type="text"
                required
                value={seoConfig.siteName}
                onChange={(e) => setSeoConfig((p) => ({ ...p, siteName: e.target.value }))}
                data-testid="admin-seo-sitename-input"
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Asosiy SEO sarlavha (&lt;title&gt;)</span>
              <input
                type="text"
                required
                value={seoConfig.defaultTitle}
                onChange={(e) => setSeoConfig((p) => ({ ...p, defaultTitle: e.target.value }))}
                data-testid="admin-seo-title-input"
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </label>

            <label className="sm:col-span-2 flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Qidiruv tavsifi (Meta Description)</span>
              <textarea
                rows={2}
                required
                value={seoConfig.defaultDescription}
                onChange={(e) =>
                  setSeoConfig((p) => ({ ...p, defaultDescription: e.target.value }))
                }
                data-testid="admin-seo-desc-input"
                className="rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 p-3 text-xs text-slate-900 dark:text-white resize-none"
              />
            </label>

            <label className="sm:col-span-2 flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Kalit so‘zlar (Keywords)</span>
              <input
                type="text"
                value={seoConfig.keywords}
                onChange={(e) => setSeoConfig((p) => ({ ...p, keywords: e.target.value }))}
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Google Verification kodi (google-site-verification)</span>
              <input
                type="text"
                placeholder="Kod yoki <meta> tegini qo‘ying"
                value={seoConfig.googleVerificationCode}
                onChange={(e) =>
                  setSeoConfig((p) => ({ ...p, googleVerificationCode: e.target.value }))
                }
                data-testid="admin-seo-google-input"
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Yandex Verification kodi (yandex-verification)</span>
              <input
                type="text"
                placeholder="Yandex Webmaster kodini qo‘ying"
                value={seoConfig.yandexVerificationCode}
                onChange={(e) =>
                  setSeoConfig((p) => ({ ...p, yandexVerificationCode: e.target.value }))
                }
                data-testid="admin-seo-yandex-input"
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </label>

            <label className="sm:col-span-2 flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Bing / Microsoft Webmaster kodi (msvalidate.01)</span>
              <input
                type="text"
                placeholder="Bing tasdiqlash kodi (ixtiyoriy)"
                value={seoConfig.bingVerificationCode}
                onChange={(e) =>
                  setSeoConfig((p) => ({ ...p, bingVerificationCode: e.target.value }))
                }
                data-testid="admin-seo-bing-input"
                className="min-h-[38px] px-3.5 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </label>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="text-xs">
                {seoErrMsg && (
                  <span className="text-rose-600 dark:text-rose-400 font-medium">{seoErrMsg}</span>
                )}
                {seoSavedMsg && (
                  <span
                    data-testid="admin-seo-saved-msg"
                    className="text-emerald-600 dark:text-emerald-300 font-semibold"
                  >
                    {seoSavedMsg}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isPingingIndexNow}
                  onClick={handlePingIndexNow}
                  data-testid="admin-seo-indexnow-btn"
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold bg-slate-900/10 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {isPingingIndexNow
                      ? 'Yuborilmoqda...'
                      : 'Yandex & Bing ga IndexNow yuborish'}
                  </span>
                </button>
                <button
                  type="submit"
                  data-testid="admin-save-seo-btn"
                  className={`min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                >
                  SEO sozlamalarini saqlash
                </button>
              </div>
            </div>

            {indexNowFeedback && (
              <div
                data-testid="admin-seo-indexnow-msg"
                className="sm:col-span-2 rounded-xl bg-sky-500/10 border border-sky-400/30 px-3 py-2 text-[11px] font-medium text-sky-700 dark:text-sky-200"
              >
                {indexNowFeedback}
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
