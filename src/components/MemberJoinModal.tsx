import { CheckCircle2, Loader2, Mail, ShieldCheck, Sparkles, UserPlus, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { t, type Locale } from '../utils/i18n';
import {
  detectAccountProvider,
  formatProviderLabel,
  type MemberAccountProvider,
  type MemberJoinRecord,
  type MemberWelcomePublicInfo,
} from '../utils/memberWelcomeEngine';
import { getAccentPalette, type AccentColorId } from '../utils/sections';

interface MemberJoinModalProps {
  isOpen: boolean;
  locale: Locale;
  accentColor: AccentColorId;
  onClose: () => void;
  onJoined: (member: MemberJoinRecord) => void;
  onTapSound: () => void;
}

export function MemberJoinModal({
  isOpen,
  locale,
  accentColor,
  onClose,
  onJoined,
  onTapSound,
}: MemberJoinModalProps) {
  const palette = getAccentPalette(accentColor);
  const [preferredProvider, setPreferredProvider] = useState<MemberAccountProvider>('gmail');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [welcomeInfo, setWelcomeInfo] = useState<MemberWelcomePublicInfo | null>(null);
  const [joinedMember, setJoinedMember] = useState<MemberJoinRecord | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/members/welcome-info')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: MemberWelcomePublicInfo | null) => {
        if (data?.siteName) setWelcomeInfo(data);
      })
      .catch(() => {});

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const detectedProvider = detectAccountProvider(email, preferredProvider);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    onTapSound();
    setErrorMsg('');
    if (fullName.trim().length < 2 || !email.includes('@')) {
      setErrorMsg(
        t(
          {
            uz: 'Ismingiz (kamida 2 ta harf) va to‘g‘ri Gmail yoki Apple Account manzilini kiriting.',
            en: 'Enter your name and a valid Gmail or Apple Account email.',
            ru: 'Введите имя и корректный адрес Gmail или Apple Account.',
          },
          locale,
        ),
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/members/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          preferredProvider,
        }),
      });
      const json = (await res.json()) as {
        member?: MemberJoinRecord;
        error?: string;
      };
      if (!res.ok || !json.member) {
        setErrorMsg(json.error || 'Ro‘yxatdan o‘tishda xatolik yuz berdi');
        return;
      }
      setJoinedMember(json.member);
      onJoined(json.member);
    } catch {
      setErrorMsg('Server bilan aloqa xatoligi. Qayta urinib ko‘ring.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setJoinedMember(null);
    setErrorMsg('');
    onClose();
  };

  const emailPlaceholder =
    preferredProvider === 'apple'
      ? 'name@icloud.com'
      : preferredProvider === 'gmail'
        ? 'name@gmail.com'
        : 'name@example.com';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
      data-testid="member-join-modal"
    >
      <div className="w-full max-w-lg rounded-[28px] bg-white/92 dark:bg-slate-900/92 border border-white/60 dark:border-white/16 shadow-2xl p-5 sm:p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className={`inline-flex items-center justify-center w-9 h-9 rounded-2xl ${palette.softBgClass}`}>
              <UserPlus className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {t(
                  {
                    uz: 'Saytga qo‘shilish (Gmail / Apple)',
                    en: 'Join Site (Gmail / Apple Account)',
                    ru: 'Присоединиться (Gmail / Apple)',
                  },
                  locale,
                )}
              </h2>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                {t(
                  {
                    uz: 'Qo‘shilishingiz bilan emailingizga sayt nomidan Xush kelibsiz xati yuboriladi',
                    en: 'Receive an automated Welcome & Site Overview email upon joining',
                    ru: 'Сразу после входа получите приветственное письмо о сайте',
                  },
                  locale,
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            data-testid="member-join-close-btn"
            aria-label="Yopish"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-900/8 dark:bg-white/12 text-slate-700 dark:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!joinedMember ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            {/* Account Provider Selector */}
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: 'gmail', label: 'Gmail Account', sub: '@gmail.com' },
                { id: 'apple', label: 'Apple Account', sub: '@icloud.com' },
                { id: 'email', label: 'Boshqa Email', sub: 'Har qanday' },
              ] as const).map((item) => {
                const active = preferredProvider === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onTapSound();
                      setPreferredProvider(item.id);
                    }}
                    data-testid={`join-provider-${item.id}`}
                    className={`rounded-2xl p-2.5 text-left border transition-colors cursor-pointer ${
                      active
                        ? `${palette.softBgClass} border-sky-400/50 text-slate-900 dark:text-white`
                        : 'bg-slate-900/4 dark:bg-white/5 border-slate-900/10 dark:border-white/12 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <p className="text-xs font-bold leading-tight">{item.label}</p>
                    <p className="text-[10px] opacity-75 mt-0.5">{item.sub}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3">
              <label className="flex flex-col gap-1 text-xs font-medium text-slate-800 dark:text-slate-200">
                <span>{t({ uz: 'Ismingiz', en: 'Your Name', ru: 'Ваше имя' }, locale)}</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  data-testid="join-fullname-input"
                  placeholder="Azizbek Karimov"
                  className="min-h-[42px] rounded-2xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/16 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-medium text-slate-800 dark:text-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <span>
                    {t(
                      {
                        uz: 'Gmail yoki Apple (iCloud) manzilingiz',
                        en: 'Gmail or Apple (iCloud) Email',
                        ru: 'Ваш Gmail или Apple (iCloud)',
                      },
                      locale,
                    )}
                  </span>
                  <span
                    data-testid="join-detected-provider"
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${palette.softBgClass} ${palette.textAccentClass}`}
                  >
                    {formatProviderLabel(detectedProvider)}
                  </span>
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid="join-email-input"
                  placeholder={emailPlaceholder}
                  className="min-h-[42px] rounded-2xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/16 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
                />
              </label>
            </div>

            {welcomeInfo && (
              <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 border border-slate-900/8 dark:border-white/10 p-3 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2.5">
                <Sparkles className={`w-4 h-4 shrink-0 mt-0.5 ${palette.textAccentClass}`} aria-hidden="true" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {welcomeInfo.siteName}
                  </p>
                  <p className="mt-1 leading-relaxed text-[11px] opacity-90">
                    {welcomeInfo.aboutSiteBody}
                  </p>
                </div>
              </div>
            )}

            {errorMsg && (
              <p data-testid="join-error-msg" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              data-testid="join-submit-btn"
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-60 ${palette.solidBgClass} ${palette.solidHoverClass}`}
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Mail className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {t(
                  {
                    uz: 'Qo‘shilish va Xush kelibsiz xatini olish',
                    en: 'Join & Send Welcome Email',
                    ru: 'Присоединиться и получить письмо',
                  },
                  locale,
                )}
              </span>
            </button>
          </form>
        ) : (
          <div data-testid="join-success-view" className="flex flex-col gap-3.5">
            <div className="rounded-2xl bg-emerald-500/12 border border-emerald-500/25 p-3.5 flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs">
                <p className="font-bold text-slate-900 dark:text-white">
                  Xush kelibsiz, {joinedMember.fullName}! ({joinedMember.id})
                </p>
                <p className="mt-0.5 text-slate-700 dark:text-slate-200">
                  {formatProviderLabel(joinedMember.provider)} · {joinedMember.email}
                </p>
                <p
                  className={`mt-1 text-[11px] font-semibold ${
                    joinedMember.deliveryStatus === 'sent'
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {joinedMember.deliveryStatus === 'sent'
                    ? joinedMember.deliveryNote
                    : 'A’zolik faollashtirildi. Haqiqiy Gmail/Apple pochtaga avtomatik yuborish uchun server SMTP/Resend kaliti tasdiqlanishi kerak.'}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 border border-slate-900/10 dark:border-white/12 p-3.5 flex flex-col gap-1.5 text-xs">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                <ShieldCheck className={`w-3.5 h-3.5 ${palette.textAccentClass}`} aria-hidden="true" />
                <span>Sayt nomidan yuborilgan Xush kelibsiz xati</span>
              </div>
              <p className="font-semibold text-slate-900 dark:text-white">
                {joinedMember.welcomeSubject}
              </p>
              <pre className="mt-1 whitespace-pre-wrap font-sans text-[11px] leading-relaxed text-slate-700 dark:text-slate-200 max-h-48 overflow-y-auto">
                {joinedMember.welcomeBodyText}
              </pre>
            </div>

            <button
              type="button"
              onClick={resetAndClose}
              data-testid="join-done-btn"
              className={`min-h-[42px] px-5 rounded-full text-sm font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              {t({ uz: 'Platformaga o‘tish', en: 'Continue to Platform', ru: 'Перейти к сайту' }, locale)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
