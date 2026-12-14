import {
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  Globe2,
  HelpCircle,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  STUDY_LANGUAGE_TRACKS,
  type StudyLanguageCode,
} from '../../utils/communityExperienceEngine';
import {
  buildMailtoReplyHref,
  buildTelegramUserUrl,
  type ContactInboxMessage,
  type ContactPublicConfigResponse,
} from '../../utils/contactEngine';
import {
  CONTACT_FAQS,
  CONTACT_INQUIRIES_STORAGE_KEY,
  CONTACT_TOPIC_TRACKS,
  INITIAL_CONTACT_INQUIRIES,
  buildContactChannels,
  cycleInquiryStatus,
  resolveContactDirection,
  type ContactTopicTrack,
  type StoredContactInquiry,
} from '../../utils/contactHubEngine';
import { UI_COPY, t, type Locale } from '../../utils/i18n';
import { formatStatusTime, getAccentPalette, type AccentColorId } from '../../utils/sections';
import {
  validateContactForm,
  type ContactSubmission,
  type ContactValidationResult,
} from '../../utils/sectionsContent';

interface ContactSectionProps {
  locale: Locale;
  accentColor: AccentColorId;
  onEarnXp?: (amount: number, reason: string) => void;
}

function loadStoredInquiries(): StoredContactInquiry[] {
  try {
    const raw = localStorage.getItem(CONTACT_INQUIRIES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as StoredContactInquiry[];
    }
  } catch {
    // ignore storage errors
  }
  return [...INITIAL_CONTACT_INQUIRIES];
}

export function ContactSection({ locale, accentColor, onEarnXp }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contactHandle, setContactHandle] = useState('');
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState<ContactTopicTrack>('IELTS / CDI');
  const [languageCode, setLanguageCode] = useState<StudyLanguageCode>('UZ');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactValidationResult['errors']>({});
  const [submitError, setSubmitError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState<{
    id: string;
    receiverEmail: string;
    xpAwarded: boolean;
  } | null>(null);
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [inquiries, setInquiries] = useState<StoredContactInquiry[]>(loadStoredInquiries);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>(CONTACT_FAQS[0].id);

  const [contactConfig, setContactConfig] = useState<ContactPublicConfigResponse>({
    receiverEmail: 'qxamidov047@gmail.com',
    telegramUsername: '',
    whatsappOrPhone: '',
    emailForwardingEnabled: false,
    telegramForwardingEnabled: false,
  });

  const palette = getAccentPalette(accentColor);
  const formDir = resolveContactDirection(languageCode, message);

  useEffect(() => {
    fetch('/api/contact/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ContactPublicConfigResponse | null) => {
        if (data?.receiverEmail) {
          setContactConfig(data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CONTACT_INQUIRIES_STORAGE_KEY, JSON.stringify(inquiries));
    } catch {
      // ignore storage errors
    }
  }, [inquiries]);

  const handleCopyText = (id: string, value: string) => {
    try {
      void navigator.clipboard?.writeText(value)?.catch(() => {});
    } catch {
      // fallback silently
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === id ? null : cur));
    }, 1800);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const validation = validateContactForm({ name, email, message });
    if (!validation.valid) {
      setErrors(validation.errors);
      setSubmittedNotice(null);
      return;
    }

    setErrors({});
    setIsSending(true);
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedHandle = contactHandle.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    let resolvedId = `INQ-${Date.now().toString().slice(-4)}`;
    let resolvedReceiver = contactConfig.receiverEmail;

    try {
      const res = await fetch('/api/contact/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          contactHandle: trimmedHandle,
          subject: trimmedSubject || `[${topic}]`,
          message: trimmedMessage,
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          message?: ContactInboxMessage;
          receiverEmail?: string;
        };
        if (json.message?.id) {
          resolvedId = json.message.id;
        }
        if (json.receiverEmail) {
          resolvedReceiver = json.receiverEmail;
        }
      }
    } catch {
      // Offline / static fallback still persists inquiry locally
    } finally {
      const timeLabel = formatStatusTime(new Date());
      const nowStamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
      const newInquiry: StoredContactInquiry = {
        id: resolvedId,
        name: trimmedName,
        contactHandle: trimmedHandle || trimmedEmail,
        topic,
        languageCode,
        message: trimmedSubject ? `${trimmedSubject} — ${trimmedMessage}` : trimmedMessage,
        status: 'New',
        createdAt: nowStamp,
      };

      setSubmissions((prev) => [
        {
          id: resolvedId,
          name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
          timeLabel,
        },
        ...prev,
      ]);
      setInquiries((prev) => [newInquiry, ...prev].slice(0, 30));
      onEarnXp?.(25, `Contact inquiry (${topic})`);
      setName('');
      setEmail('');
      setContactHandle('');
      setSubject('');
      setMessage('');
      setSubmittedNotice({
        id: resolvedId,
        receiverEmail: resolvedReceiver,
        xpAwarded: true,
      });
      setIsSending(false);
    }
  };

  const handleCycleStatus = (id: string) => {
    setInquiries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: cycleInquiryStatus(item.status) } : item)),
    );
  };

  const handleClearResolved = () => {
    setInquiries((prev) => prev.filter((item) => item.status !== 'Resolved'));
  };

  const mailtoHref = buildMailtoReplyHref(
    contactConfig.receiverEmail,
    subject || `[${topic}] Hamkorlik / Murojaat`,
    message,
  );
  const telegramHref = buildTelegramUserUrl(contactConfig.telegramUsername);
  const channels = buildContactChannels({
    email: contactConfig.receiverEmail,
    telegramUsername: contactConfig.telegramUsername,
    phone: contactConfig.whatsappOrPhone,
  });

  const channelIcon = (id: string) => {
    if (id === 'email') return Mail;
    if (id === 'telegram') return MessageCircle;
    if (id === 'support') return Phone;
    return MapPin;
  };

  const statusBadgeClass = (status: StoredContactInquiry['status']) => {
    if (status === 'Resolved') {
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-400/30';
    }
    if (status === 'In Review') {
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/30';
    }
    return 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-400/30';
  };

  return (
    <div data-testid="section-contact-content" className="animate-glass-in flex flex-col gap-6">
      {/* Top 4 Glassmorphic Support & Channel Cards */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {t(UI_COPY.sectionsContent.contactTitle, locale)}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              {t(
                {
                  uz: '7 tilda tezkor murojaat, jonli kanallar, savol-javob va murojaatlar jurnali.',
                  en: 'Multilingual support channels across 7 languages, inquiry log, and quick FAQ.',
                  ru: 'Многоязычная поддержка на 7 языках, журнал обращений и быстрые ответы.',
                },
                locale,
              )}
            </p>
          </div>
          <span
            data-testid="contact-owner-email"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/70 dark:bg-white/10 text-slate-800 dark:text-slate-100 border border-white/60 dark:border-white/15"
          >
            <Mail className={`w-3.5 h-3.5 ${palette.textAccentClass}`} aria-hidden="true" />
            <span>{contactConfig.receiverEmail}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {channels.map((ch) => {
            const Icon = channelIcon(ch.id);
            const isCopied = copiedId === `channel-${ch.id}`;
            return (
              <div
                key={ch.id}
                data-testid={`contact-channel-${ch.id}`}
                className="rounded-[20px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/14 p-3.5 flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${palette.softBgClass}`}>
                      <Icon className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{ch.label}</p>
                      <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300 truncate">
                        {ch.availability}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid={`contact-copy-${ch.id}`}
                    onClick={() => handleCopyText(`channel-${ch.id}`, ch.value)}
                    className="inline-flex items-center gap-1 min-h-[28px] px-2.5 rounded-full text-[11px] font-semibold bg-slate-900/8 hover:bg-slate-900/14 dark:bg-white/12 dark:hover:bg-white/20 text-slate-800 dark:text-slate-100 cursor-pointer shrink-0"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-500" aria-hidden="true" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate" title={ch.value}>
                  {ch.value}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2">{ch.hint}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Split: Left Quick Links + Inquiry Log / Right RTL-aware Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {mailtoHref && (
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold bg-white/75 dark:bg-white/10 text-slate-800 dark:text-slate-100 border border-white/60 dark:border-white/15 hover:bg-white dark:hover:bg-white/18"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {t({ uz: 'Email / Gmail orqali yozish', en: 'Open in Email App', ru: 'Написать на Email' }, locale)}
                </span>
              </a>
            )}
            {telegramHref && (
              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-400/25"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Telegram</span>
              </a>
            )}
          </div>

          {/* Persistent Submitted Inquiries Log */}
          <div
            data-testid="contact-inquiries-log"
            className="rounded-[22px] bg-white/58 dark:bg-white/8 border border-white/65 dark:border-white/14 p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Murojaatlar jurnali ({inquiries.length})
                </h2>
              </div>
              {inquiries.some((i) => i.status === 'Resolved') && (
                <button
                  type="button"
                  onClick={handleClearResolved}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                  <span>Hal qilinganlarni tozalash</span>
                </button>
              )}
            </div>

            {inquiries.length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-slate-300 py-3">
                Hozircha saqlangan murojaatlar yo‘q.
              </p>
            ) : (
              <ul className="flex flex-col gap-2 max-h-[360px] overflow-y-auto pr-1">
                {inquiries.map((inq) => {
                  const inqDir = resolveContactDirection(inq.languageCode, inq.message);
                  const langTrack =
                    STUDY_LANGUAGE_TRACKS.find((l) => l.code === inq.languageCode) ?? STUDY_LANGUAGE_TRACKS[0];
                  const isCopied = copiedId === `inq-${inq.id}`;
                  return (
                    <li
                      key={inq.id}
                      dir={inqDir}
                      data-testid={`contact-inquiry-card-${inq.id}`}
                      className="rounded-2xl bg-white/70 dark:bg-slate-950/40 border border-white/60 dark:border-white/12 p-3 flex flex-col gap-1.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span aria-hidden="true">{langTrack.flag}</span>
                          <span className="font-bold text-slate-900 dark:text-white truncate">{inq.name}</span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            ({inq.contactHandle})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCycleStatus(inq.id)}
                          data-testid={`contact-status-btn-${inq.id}`}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border cursor-pointer shrink-0 ${statusBadgeClass(inq.status)}`}
                          title="Holatni almashtirish"
                        >
                          {inq.status}
                        </button>
                      </div>

                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{inq.message}</p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-medium">
                          {inq.topic} · {inq.id} · {inq.createdAt}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyText(`inq-${inq.id}`, `${inq.name} (${inq.topic}): ${inq.message}`)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:underline cursor-pointer"
                        >
                          {isCopied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                          <span>{isCopied ? 'Copied!' : 'Copy'}</span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {submissions.length > 0 && (
            <div
              data-testid="contact-sent-list"
              className="rounded-2xl bg-white/50 dark:bg-white/6 border border-white/60 dark:border-white/12 p-3 flex flex-col gap-2"
            >
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t(UI_COPY.sectionsContent.recentMessages, locale)}
              </p>
              <ul className="flex flex-col gap-1.5">
                {submissions.slice(0, 3).map((item) => (
                  <li key={item.id} className="text-xs text-slate-800 dark:text-slate-200">
                    <span className="font-semibold">{item.name}</span> ·{' '}
                    <span className="text-slate-500 dark:text-slate-400">{item.timeLabel}</span> —{' '}
                    <span className="line-clamp-1">{item.message}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right: 7-Language / RTL Interactive Contact Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          dir={formDir}
          data-testid="contact-form"
          className="lg:col-span-7 rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/14 p-5 flex flex-col gap-4"
        >
          {/* Preferred Language Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-900/10 dark:border-white/10">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
              <Globe2 className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
              <span>Murojaat tili ({languageCode})</span>
              {formDir === 'rtl' && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">
                  RTL Active
                </span>
              )}
            </span>
            <div className="flex flex-wrap gap-1">
              {STUDY_LANGUAGE_TRACKS.map((lang) => {
                const active = languageCode === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    data-testid={`contact-lang-${lang.code}`}
                    onClick={() => setLanguageCode(lang.code)}
                    className={`min-h-[30px] px-2.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                      active
                        ? palette.solidBgClass
                        : 'bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100 hover:bg-slate-900/14 dark:hover:bg-white/18'
                    }`}
                  >
                    {lang.flag} {lang.code}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-200">
              <span>{t(UI_COPY.sectionsContent.nameLabel, locale)}</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                data-testid="contact-name-input"
                placeholder={languageCode === 'SA' ? 'الاسم الكامل' : 'Ali Valiyev'}
                className="min-h-[42px] rounded-2xl bg-white/75 dark:bg-slate-950/45 border border-slate-900/12 dark:border-white/16 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
              />
              {errors.name && (
                <span data-testid="contact-error-name" className="text-[11px] text-rose-500 dark:text-rose-400">
                  {t(UI_COPY.sectionsContent.errors.name, locale)}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-200">
              <span>{t(UI_COPY.sectionsContent.emailLabel, locale)}</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="contact-email-input"
                placeholder="name@example.com"
                className="min-h-[42px] rounded-2xl bg-white/75 dark:bg-slate-950/45 border border-slate-900/12 dark:border-white/16 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
              />
              {errors.email && (
                <span data-testid="contact-error-email" className="text-[11px] text-rose-500 dark:text-rose-400">
                  {t(UI_COPY.sectionsContent.errors.email, locale)}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-200">
              <span>
                {t(
                  { uz: 'Telegram yoki Telefon (ixtiyoriy)', en: 'Telegram / Phone (optional)', ru: 'Telegram / Телефон' },
                  locale,
                )}
              </span>
              <input
                type="text"
                value={contactHandle}
                onChange={(e) => setContactHandle(e.target.value)}
                data-testid="contact-handle-input"
                placeholder="@username / +99890..."
                className="min-h-[42px] rounded-2xl bg-white/75 dark:bg-slate-950/45 border border-slate-900/12 dark:border-white/16 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-200">
              <span>Yo‘nalish / Mavzu bo‘limi</span>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value as ContactTopicTrack)}
                data-testid="contact-topic-select"
                className="min-h-[42px] rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-400"
              >
                {CONTACT_TOPIC_TRACKS.map((track) => (
                  <option key={track} value={track} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                    {track}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-200">
            <span>{t({ uz: 'Sarlavha (ixtiyoriy)', en: 'Subject (optional)', ru: 'Тема (необязательно)' }, locale)}</span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              data-testid="contact-subject-input"
              placeholder={
                languageCode === 'SA'
                  ? 'استفسار حول الاختبارات أو الشراكة'
                  : t({ uz: 'Loyiha / Taklif / Savol', en: 'Project / Question', ru: 'Проект / Вопрос' }, locale)
              }
              className="min-h-[42px] rounded-2xl bg-white/75 dark:bg-slate-950/45 border border-slate-900/12 dark:border-white/16 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-200">
            <span>{t(UI_COPY.sectionsContent.messageLabel, locale)}</span>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              data-testid="contact-message-input"
              placeholder={
                languageCode === 'SA'
                  ? 'اكتب رسالتك هنا بالتفصيل...'
                  : t(
                      { uz: 'Xabaringizni batafsil yozing...', en: 'Write your message here...', ru: 'Напишите ваше сообщение...' },
                      locale,
                    )
              }
              className="rounded-2xl bg-white/75 dark:bg-slate-950/45 border border-slate-900/12 dark:border-white/16 p-3.5 text-sm text-slate-900 dark:text-white resize-none focus:outline-none focus:border-sky-400"
            />
            {errors.message && (
              <span data-testid="contact-error-message" className="text-[11px] text-rose-500 dark:text-rose-400">
                {t(UI_COPY.sectionsContent.errors.message, locale)}
              </span>
            )}
          </label>

          {submitError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{submitError}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {submittedNotice ? (
              <span
                data-testid="contact-success-banner"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {submittedNotice.id} ·{' '}
                  {t(
                    {
                      uz: `Murojaat qabul qilindi (+25 XP) · ${submittedNotice.receiverEmail}`,
                      en: `Inquiry received (+25 XP) · ${submittedNotice.receiverEmail}`,
                      ru: `Обращение принято (+25 XP) · ${submittedNotice.receiverEmail}`,
                    },
                    locale,
                  )}
                </span>
              </span>
            ) : (
              <span className="text-[11px] text-slate-600 dark:text-slate-300">
                Murojaat yuborilganda +25 XP+ qo‘shiladi
              </span>
            )}

            <button
              type="submit"
              disabled={isSending}
              data-testid="contact-submit-btn"
              className={`inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full text-sm font-semibold transition-transform active:scale-95 cursor-pointer disabled:opacity-60 ${palette.solidBgClass} ${palette.solidHoverClass}`}
            >
              {isSending ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{t(UI_COPY.sectionsContent.sendBtn, locale)}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Compact Interactive FAQ Accordion */}
      <section
        data-testid="contact-faq-section"
        className="rounded-[22px] bg-white/58 dark:bg-white/8 border border-white/65 dark:border-white/14 p-4 sm:p-5 flex flex-col gap-3"
      >
        <div className="flex items-center gap-2">
          <HelpCircle className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
          <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
            Tez-tez so‘raladigan savollar (FAQ)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {CONTACT_FAQS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className="rounded-2xl bg-white/65 dark:bg-slate-950/35 border border-white/60 dark:border-white/12 overflow-hidden"
              >
                <button
                  type="button"
                  data-testid={`contact-faq-toggle-${faq.id}`}
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left text-xs font-semibold text-slate-900 dark:text-slate-100 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${palette.softBgClass} ${palette.textAccentClass}`}>
                      {faq.category}
                    </span>
                    <span>{faq.question}</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="px-4 pb-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300 border-t border-slate-900/5 dark:border-white/10 pt-2">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
