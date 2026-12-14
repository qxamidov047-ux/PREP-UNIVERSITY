import {
  Check,
  Clock,
  Copy,
  CreditCard,
  Crown,
  ExternalLink,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { UI_COPY, t, type Locale } from '../../utils/i18n';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';
import {
  PAID_UPGRADE_TIERS,
  UPGRADE_COMPARISON_ROWS,
  formatUpgradeAmount,
  getUpgradePrice,
  getUpgradeTier,
  type BillingCycle,
  type OwnerPayoutConfig,
  type PaidUpgradeTierId,
  type PaymentMethodId,
  type UpgradeCurrency,
  type UpgradeOrderRecord,
  type UpgradeTierId,
} from '../../utils/upgradeEngine';

interface UpgradeSectionViewProps {
  locale: Locale;
  accentColor: AccentColorId;
  activeTier: UpgradeTierId;
  onActivateTier: (tier: UpgradeTierId) => void;
  onOpenAdminPanel: () => void;
}

export function UpgradeSectionView({
  locale,
  accentColor,
  activeTier,
  onActivateTier,
  onOpenAdminPanel,
}: UpgradeSectionViewProps) {
  const palette = getAccentPalette(accentColor);
  const copy = UI_COPY.upgrade;

  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [currency, setCurrency] = useState<UpgradeCurrency>('UZS');
  const [selectedTier, setSelectedTier] = useState<PaidUpgradeTierId>('pro');

  const [payoutConfig, setPayoutConfig] = useState<OwnerPayoutConfig | null>(null);
  const [copiedCard, setCopiedCard] = useState(false);

  // Order Submission Form
  const [buyerName, setBuyerName] = useState('');
  const [buyerContact, setBuyerContact] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('card_transfer');
  const [receiptNote, setReceiptNote] = useState('');
  const [senderLast4, setSenderLast4] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [createdOrder, setCreatedOrder] = useState<UpgradeOrderRecord | null>(null);

  // Order Lookup
  const [lookupId, setLookupId] = useState('');
  const [lookupResult, setLookupResult] = useState<UpgradeOrderRecord | null>(null);
  const [lookupError, setLookupError] = useState('');

  useEffect(() => {
    fetch('/api/upgrade/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: OwnerPayoutConfig | null) => {
        if (data) setPayoutConfig(data);
      })
      .catch(() => {});
  }, []);

  const currentTierObj = getUpgradeTier(selectedTier);
  const pricing = getUpgradePrice(selectedTier, billingCycle, currency);

  const handleCopyCard = async () => {
    if (!payoutConfig?.cardNumber) return;
    try {
      await navigator.clipboard.writeText(payoutConfig.cardNumber);
      setCopiedCard(true);
      window.setTimeout(() => setCopiedCard(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/upgrade/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tierId: selectedTier,
          billingCycle,
          currency,
          buyerName: buyerName.trim(),
          buyerContact: buyerContact.trim(),
          paymentMethod,
          receiptNote: receiptNote.trim(),
          senderLast4: senderLast4.trim(),
        }),
      });
      const json = (await res.json()) as { order?: UpgradeOrderRecord; error?: string };
      if (!res.ok || !json.order) {
        setSubmitError(json.error || 'Buyurtma yuborishda xatolik yuz berdi');
        return;
      }
      setCreatedOrder(json.order);
      setLookupId(json.order.id);
      setLookupResult(json.order);
      setReceiptNote('');
    } catch {
      setSubmitError('Serverga ulanib bo‘lmadi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStripeCheckout = async () => {
    if (submitting) return;
    setSubmitError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/upgrade/stripe-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tierId: selectedTier,
          billingCycle,
          currency,
          buyerName: buyerName.trim(),
          buyerContact: buyerContact.trim(),
        }),
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setSubmitError(json.error || 'Stripe sessiyasini ochib bo‘lmadi');
        return;
      }
      window.location.assign(json.url);
    } catch {
      setSubmitError('Stripe bilan bog‘lanishda xatolik');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookupOrder = async (e: FormEvent) => {
    e.preventDefault();
    const cleanId = lookupId.trim().toUpperCase();
    if (!cleanId) return;
    setLookupError('');
    try {
      const res = await fetch(`/api/upgrade/orders/${encodeURIComponent(cleanId)}`);
      if (!res.ok) {
        setLookupResult(null);
        setLookupError(
          t({ uz: 'Buyurtma topilmadi', en: 'Order not found', ru: 'Заказ не найден' }, locale),
        );
        return;
      }
      const json = (await res.json()) as { order: UpgradeOrderRecord };
      setLookupResult(json.order);
      if (json.order.status === 'approved') {
        onActivateTier(json.order.tierId);
      }
    } catch {
      setLookupError('Qidirishda xatolik yuz berdi');
    }
  };

  return (
    <div data-testid="section-upgrade-content" className="animate-glass-in flex flex-col gap-5">
      {/* Header + Billing/Currency Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Crown className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              {t(copy.title, locale)}
            </h1>
            <span
              data-testid="active-tier-pill"
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase whitespace-nowrap shrink-0 ${palette.softBgClass} ${palette.textAccentClass}`}
            >
              {activeTier === 'free' ? 'Free (1x)' : `${activeTier.toUpperCase()} (${getUpgradeTier(activeTier).xpMultiplier})`}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            {t(copy.subtitle, locale)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Billing Cycle */}
          <div className="inline-flex p-1 rounded-full bg-slate-900/8 dark:bg-white/10">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              data-testid="upgrade-billing-monthly"
              className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                billingCycle === 'monthly'
                  ? palette.solidBgClass
                  : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              {t(copy.monthlyBtn, locale)}
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('annual')}
              data-testid="upgrade-billing-annual"
              className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                billingCycle === 'annual'
                  ? palette.solidBgClass
                  : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              {t(copy.annualBtn, locale)} (-25%)
            </button>
          </div>

          {/* Currency */}
          <div className="inline-flex p-1 rounded-full bg-slate-900/8 dark:bg-white/10">
            {(['UZS', 'USD'] as const).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => setCurrency(cur)}
                data-testid={`upgrade-currency-${cur}`}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                  currency === cur ? palette.solidBgClass : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                {cur}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3 Paid Upgrade Tier Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {PAID_UPGRADE_TIERS.map((tier) => {
          const tierPrice = getUpgradePrice(tier.id, billingCycle, currency);
          const isSelected = selectedTier === tier.id;
          const isActivePlan = activeTier === tier.id;

          return (
            <div
              key={tier.id}
              data-testid={`upgrade-tier-card-${tier.id}`}
              className={`relative rounded-[24px] p-4 sm:p-5 flex flex-col justify-between gap-4 border transition-all ${
                isSelected
                  ? 'bg-white/85 dark:bg-slate-950/75 border-sky-400 shadow-lg'
                  : 'bg-white/55 dark:bg-white/7 border-white/60 dark:border-white/14'
              }`}
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br ${tier.accentGradient} text-white`}
                    >
                      <Zap className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        {tier.name}
                      </h2>
                      <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        XP: {tier.xpMultiplier}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      tier.popular
                        ? 'bg-violet-500 text-white'
                        : 'bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white'
                    }`}
                  >
                    {t(tier.badge, locale)}
                  </span>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {t(tier.tagline, locale)}
                </p>

                <div className="flex items-baseline gap-1.5 py-1">
                  <span className={`text-2xl sm:text-3xl font-extrabold tabular-nums ${palette.textAccentClass}`}>
                    {formatUpgradeAmount(tierPrice.monthlyRate, currency)}
                  </span>
                  <span className="text-xs text-slate-600 dark:text-slate-400">/ oy</span>
                </div>
                {billingCycle === 'annual' && (
                  <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-300 -mt-2">
                    Yillik to‘lov: {formatUpgradeAmount(tierPrice.totalDue, currency)} (-25% tejash)
                  </p>
                )}

                <div className="border-t border-slate-900/8 dark:border-white/10 pt-2.5 flex flex-col gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t(copy.whatBoosts, locale)}:
                  </p>
                  {tier.boosts.map((boost, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-800 dark:text-slate-200">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{t(boost, locale)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTier(tier.id)}
                data-testid={`select-tier-btn-${tier.id}`}
                className={`w-full min-h-[40px] rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  isSelected
                    ? palette.solidBgClass
                    : 'bg-slate-900/10 dark:bg-white/12 text-slate-900 dark:text-white hover:bg-slate-900/16'
                }`}
              >
                {isActivePlan
                  ? t(copy.activeTierBadge, locale)
                  : isSelected
                    ? t(copy.selectedTierBtn, locale)
                    : `${tier.name} ni tanlash`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Comparison Matrix */}
      <div className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/14 p-4 overflow-x-auto">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Sparkles className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
          <span>{t(copy.comparisonTitle, locale)}</span>
        </h3>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-900/10 dark:border-white/12 text-slate-600 dark:text-slate-300">
              <th className="py-2 pr-3 font-semibold">Imkoniyat</th>
              <th className="py-2 px-3 font-semibold">Free</th>
              <th className="py-2 px-3 font-semibold">Plus</th>
              <th className="py-2 px-3 font-semibold">Pro</th>
              <th className="py-2 pl-3 font-semibold">Ultra</th>
            </tr>
          </thead>
          <tbody>
            {UPGRADE_COMPARISON_ROWS.map((row) => (
              <tr
                key={row.id}
                className="border-b last:border-b-0 border-slate-900/6 dark:border-white/8 text-slate-800 dark:text-slate-200"
              >
                <td className="py-2 pr-3 font-medium">{t(row.feature, locale)}</td>
                <td className="py-2 px-3 opacity-80">{row.free}</td>
                <td className="py-2 px-3 font-semibold">{row.plus}</td>
                <td className="py-2 px-3 font-semibold text-violet-600 dark:text-violet-300">
                  {row.pro}
                </td>
                <td className="py-2 pl-3 font-bold text-amber-600 dark:text-amber-300">
                  {row.ultra}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Checkout & Receiving Card Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Owner Receiving Card + Payment Link */}
        <div className="rounded-[22px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/15 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CreditCard className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t(copy.receivingCardTitle, locale)}
              </h3>
            </div>
            <button
              type="button"
              onClick={onOpenAdminPanel}
              data-testid="upgrade-goto-admin-btn"
              className="text-[11px] font-semibold underline text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              Ega: karta sozlash →
            </button>
          </div>

          {payoutConfig?.cardNumber ? (
            <div
              data-testid="owner-receiving-card-box"
              className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 text-white p-4 border border-white/15 flex flex-col gap-3 shadow-md"
            >
              <div className="flex items-center justify-between text-xs text-white/70">
                <span>{payoutConfig.bankName || 'UzCard / Humo'}</span>
                <span className="font-bold text-sky-300">{payoutConfig.cardNetwork}</span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <p
                  data-testid="owner-card-number-display"
                  className="text-base sm:text-lg font-mono font-bold tracking-wider tabular-nums"
                >
                  {payoutConfig.cardNumber}
                </p>
                <button
                  type="button"
                  onClick={handleCopyCard}
                  data-testid="copy-owner-card-btn"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/14 hover:bg-white/22 text-[11px] font-semibold cursor-pointer"
                >
                  {copiedCard ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCard ? 'Nusxalandi' : 'Nusxalash'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between text-xs text-white/80">
                <span>{payoutConfig.cardHolderName}</span>
                <span className="font-semibold text-emerald-300">
                  {formatUpgradeAmount(pricing.totalDue, currency)}
                </span>
              </div>
            </div>
          ) : (
            <div
              data-testid="no-receiving-card-warning"
              className="rounded-2xl bg-amber-500/12 border border-amber-400/30 p-3.5 text-xs text-amber-800 dark:text-amber-200 flex flex-col gap-2"
            >
              <p className="font-semibold">{t(copy.noCardConfigured, locale)}</p>
              <p className="opacity-85">
                Admin Panel → &quot;Karta &amp; Upgrade&quot; bo‘limida shaxsiy UzCard / Humo / Visa kartangizni kiriting.
              </p>
            </div>
          )}

          {payoutConfig?.paymentLinkUrl && (
            <a
              href={payoutConfig.paymentLinkUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="owner-payment-link-btn"
              className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-full text-xs font-semibold ${palette.solidBgClass}`}
            >
              <span>Payme / Click / Bank havola orqali o‘tkazish</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}

          {payoutConfig?.stripeConfigured && (
            <button
              type="button"
              onClick={handleStripeCheckout}
              disabled={submitting}
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-full text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Visa / Mastercard (Stripe Checkout)</span>
            </button>
          )}
        </div>

        {/* Right: Payment Verification & Receipt Submission */}
        <form
          onSubmit={handleSubmitOrder}
          className="rounded-[22px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/15 p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t(copy.submitPaymentTitle, locale)} ({currentTierObj.name})
            </h3>
            <span className={`text-xs font-bold ${palette.textAccentClass}`}>
              {formatUpgradeAmount(pricing.totalDue, currency)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              minLength={2}
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder={t(copy.buyerNamePlaceholder, locale)}
              data-testid="upgrade-buyer-name"
              className="min-h-[38px] rounded-full bg-white/80 dark:bg-slate-950/55 border border-slate-900/12 dark:border-white/15 px-3.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
            />
            <input
              type="text"
              required
              minLength={3}
              value={buyerContact}
              onChange={(e) => setBuyerContact(e.target.value)}
              placeholder={t(copy.buyerContactPlaceholder, locale)}
              data-testid="upgrade-buyer-contact"
              className="min-h-[38px] rounded-full bg-white/80 dark:bg-slate-950/55 border border-slate-900/12 dark:border-white/15 px-3.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodId)}
              className="min-h-[38px] rounded-full bg-white/80 dark:bg-slate-950/55 border border-slate-900/12 dark:border-white/15 px-3.5 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="card_transfer">Kartaga P2P o‘tkazma</option>
              <option value="card_link">Payme / Click / Bank havolasi</option>
            </select>
            <input
              type="text"
              maxLength={4}
              value={senderLast4}
              onChange={(e) => setSenderLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="Kartangiz oxirgi 4 raqami"
              data-testid="upgrade-sender-last4"
              className="min-h-[38px] rounded-full bg-white/80 dark:bg-slate-950/55 border border-slate-900/12 dark:border-white/15 px-3.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
            />
          </div>

          <input
            type="text"
            required
            minLength={3}
            value={receiptNote}
            onChange={(e) => setReceiptNote(e.target.value)}
            placeholder={t(copy.receiptPlaceholder, locale)}
            data-testid="upgrade-receipt-note"
            className="min-h-[38px] rounded-full bg-white/80 dark:bg-slate-950/55 border border-slate-900/12 dark:border-white/15 px-3.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
          />

          {submitError && (
            <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{submitError}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            data-testid="upgrade-submit-order-btn"
            className={`min-h-[40px] rounded-full text-xs font-semibold cursor-pointer disabled:opacity-60 ${palette.solidBgClass}`}
          >
            {submitting ? 'Yuborilmoqda...' : t(copy.submitOrderBtn, locale)}
          </button>

          {createdOrder && (
            <div
              data-testid="upgrade-order-created-banner"
              className="rounded-xl bg-emerald-500/12 border border-emerald-400/30 p-3 text-xs text-emerald-800 dark:text-emerald-200 flex items-start gap-2"
            >
              <Clock className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">
                  Buyurtma qabul qilindi: <span data-testid="created-order-id">{createdOrder.id}</span>
                </p>
                <p className="opacity-90 mt-0.5">
                  Admin chekni tasdiqlagach {currentTierObj.name} rejasi faollashadi.
                </p>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Order Status Lookup */}
      <form
        onSubmit={handleLookupOrder}
        className="rounded-[20px] bg-white/50 dark:bg-white/6 border border-white/55 dark:border-white/12 p-3.5 flex flex-wrap items-center gap-2.5"
      >
        <Search className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" aria-hidden="true" />
        <input
          type="text"
          value={lookupId}
          onChange={(e) => setLookupId(e.target.value)}
          placeholder="Buyurtma ID bo‘yicha tekshirish (masalan: ORD-...)"
          data-testid="upgrade-lookup-input"
          className="flex-1 min-w-[180px] min-h-[36px] rounded-full bg-white/80 dark:bg-slate-950/55 border border-slate-900/12 dark:border-white/15 px-3.5 text-xs text-slate-900 dark:text-white focus:outline-none"
        />
        <button
          type="submit"
          data-testid="upgrade-lookup-btn"
          className="min-h-[36px] px-4 rounded-full text-xs font-semibold bg-slate-900/10 dark:bg-white/14 text-slate-900 dark:text-white cursor-pointer"
        >
          Holatni tekshirish
        </button>

        {lookupResult && (
          <span
            data-testid="upgrade-lookup-status"
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              lookupResult.status === 'approved'
                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                : lookupResult.status === 'rejected'
                  ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                  : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
            }`}
          >
            {lookupResult.id} · {lookupResult.tierId.toUpperCase()} ·{' '}
            {lookupResult.status === 'approved'
              ? 'Tasdiqlangan (Faol)'
              : lookupResult.status === 'rejected'
                ? 'Rad etilgan'
                : 'Tasdiqlash kutilmoqda'}
          </span>
        )}
        {lookupError && <span className="text-xs text-rose-500 font-medium">{lookupError}</span>}
      </form>
    </div>
  );
}
