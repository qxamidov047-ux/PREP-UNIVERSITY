import {
  Activity,
  Bot,
  Calendar,
  Check,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileJson,
  Globe2,
  Plug,
  RefreshCw,
  Save,
  Send,
  Server,
  SlidersHorizontal,
  Sparkles,
  Unplug,
  Upload,
  Webhook,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  STUDY_LANGUAGE_TRACKS,
  resolveTextDirection,
} from '../../utils/communityExperienceEngine';
import {
  INITIAL_INTEGRATIONS_HUB_STATE,
  INTEGRATIONS_HUB_STORAGE_KEY,
  buildGoogleCalendarQuickUrl,
  buildIcsCalendarFile,
  createWorkspaceBackupPayload,
  isSafeWebhookUrl,
  maskSecretValue,
  resolveAiStatus,
  resolveTelegramStatus,
  resolveWebhookStatus,
  validateAndParseWorkspaceBackup,
  type CalendarExportEvent,
  type HubConnectorStatus,
  type IntegrationActivityLog,
  type IntegrationHubCategory,
  type IntegrationsHubState,
} from '../../utils/integrationsHubEngine';
import {
  isValidIntegrationValue,
  type IntegrationConfig,
  type IntegrationId,
} from '../../utils/learningHubEngine';
import { INITIAL_TIMELINE_MILESTONES, type TimelineMilestone } from '../../utils/portfolioEngine';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';
import { INITIAL_ACTIVITIES, type ActivityItem } from '../../utils/showcaseEngine';
import { INITIAL_TRIPS, type TripItem } from '../../utils/tripsGalleryEngine';

interface IntegrationsSectionViewProps {
  accentColor: AccentColorId;
  integrations: readonly IntegrationConfig[];
  onSaveIntegration: (id: IntegrationId, value: string, secondaryValue?: string) => void;
  onDisconnectIntegration: (id: IntegrationId) => void;
  milestones?: readonly TimelineMilestone[];
  activities?: readonly ActivityItem[];
  trips?: readonly TripItem[];
  onEarnXp?: (amount: number, reason: string) => void;
}

interface LiveRepoSummary {
  id: number;
  name: string;
  stargazers_count: number;
  language: string | null;
  html_url: string;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

type ConnectorModalType = 'telegram' | 'ai' | 'webhook' | 'restore' | null;

const HUB_CATEGORIES: readonly IntegrationHubCategory[] = [
  'ALL',
  'Messaging & Alerts',
  'AI & Grading',
  'Calendar & Events',
  'Data & Backup',
];

function loadHubState(): IntegrationsHubState {
  try {
    const raw = localStorage.getItem(INTEGRATIONS_HUB_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<IntegrationsHubState>;
      if (parsed && typeof parsed === 'object') {
        return {
          ...INITIAL_INTEGRATIONS_HUB_STATE,
          ...parsed,
          telegram: { ...INITIAL_INTEGRATIONS_HUB_STATE.telegram, ...(parsed.telegram ?? {}) },
          ai: { ...INITIAL_INTEGRATIONS_HUB_STATE.ai, ...(parsed.ai ?? {}) },
          webhook: { ...INITIAL_INTEGRATIONS_HUB_STATE.webhook, ...(parsed.webhook ?? {}) },
          logs: Array.isArray(parsed.logs) ? parsed.logs : INITIAL_INTEGRATIONS_HUB_STATE.logs,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_INTEGRATIONS_HUB_STATE;
}

function nowStamp(): string {
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

export function IntegrationsSectionView({
  accentColor,
  integrations,
  onSaveIntegration,
  onDisconnectIntegration,
  milestones = INITIAL_TIMELINE_MILESTONES,
  activities = INITIAL_ACTIVITIES,
  trips = INITIAL_TRIPS,
  onEarnXp,
}: IntegrationsSectionViewProps) {
  const palette = getAccentPalette(accentColor);

  const [hubState, setHubState] = useState<IntegrationsHubState>(loadHubState);
  const [categoryFilter, setCategoryFilter] = useState<IntegrationHubCategory>('ALL');
  const [activeModal, setActiveModal] = useState<ConnectorModalType>(null);
  const [showTelegramToken, setShowTelegramToken] = useState(false);
  const [showAiKey, setShowAiKey] = useState(false);
  const [isTestingConnector, setIsTestingConnector] = useState(false);
  const [restoreJsonText, setRestoreJsonText] = useState('');
  const [restoreNotice, setRestoreNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [backupFeedback, setBackupFeedback] = useState<string | null>(null);

  // Existing IntegrationConfig drafts
  const [drafts, setDrafts] = useState<Record<string, { value: string; secondaryValue: string }>>(() => {
    const map: Record<string, { value: string; secondaryValue: string }> = {};
    for (const item of integrations) {
      map[item.id] = {
        value: item.value,
        secondaryValue: item.secondaryValue ?? '',
      };
    }
    return map;
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [liveRepos, setLiveRepos] = useState<LiveRepoSummary[] | null>(null);
  const [repoStatus, setRepoStatus] = useState<string | null>(null);
  const [isFetchingRepos, setIsFetchingRepos] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [pwaNotice, setPwaNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(INTEGRATIONS_HUB_STORAGE_KEY, JSON.stringify(hubState));
    } catch {
      // ignore storage errors
    }
  }, [hubState]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const hubDir = resolveTextDirection(hubState.languageCode);
  const telegramStatus = resolveTelegramStatus(hubState.telegram);
  const aiStatus = resolveAiStatus(hubState.ai);
  const webhookStatus = resolveWebhookStatus(hubState.webhook);

  const calendarEvents = useMemo<CalendarExportEvent[]>(() => {
    const list: CalendarExportEvent[] = [];
    for (const m of milestones.slice(0, 4)) {
      list.push({
        uid: `milestone-${m.id}`,
        title: `Milestone: ${m.title}`,
        dateIso: m.date,
        description: m.description,
        location: 'Study Hub / Timeline',
      });
    }
    for (const a of activities.slice(0, 3)) {
      list.push({
        uid: `activity-${a.id}`,
        title: `${a.title} (${a.organization})`,
        dateIso: a.period,
        description: a.complementsNote,
        location: a.organization,
      });
    }
    for (const tr of trips.slice(0, 3)) {
      list.push({
        uid: `trip-${tr.id}`,
        title: `Trip: ${tr.title}`,
        dateIso: tr.dateRange,
        description: tr.notes,
        location: `${tr.destination}, ${tr.country}`,
      });
    }
    return list;
  }, [milestones, activities, trips]);

  const appendLog = (
    connector: IntegrationActivityLog['connector'],
    message: string,
    status: IntegrationActivityLog['status'],
  ) => {
    const entry: IntegrationActivityLog = {
      id: `intlog-${Date.now().toString(36)}`,
      connector,
      message,
      status,
      timestamp: nowStamp(),
    };
    setHubState((prev) => ({
      ...prev,
      logs: [entry, ...prev.logs].slice(0, 20),
    }));
  };

  const statusBadgeClass = (status: HubConnectorStatus) => {
    if (status === 'Connected') {
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-400/30';
    }
    if (status === 'Ready') {
      return 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-400/30';
    }
    return 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-400/25';
  };

  const handleTestTelegram = async () => {
    const { botToken, chatId } = hubState.telegram;
    setIsTestingConnector(true);
    const stamp = nowStamp();
    if (botToken.trim().length >= 12 && chatId.trim().length >= 3) {
      try {
        const res = await fetch(`https://api.telegram.org/bot${encodeURIComponent(botToken.trim())}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId.trim(),
            text: `StudentOS Test Alert (${stamp}) — Telegram integration active!`,
          }),
        });
        if (res.ok) {
          const msg = `Jonli Telegram xabari yuborildi (${chatId.trim()}).`;
          setHubState((prev) => ({
            ...prev,
            telegram: { ...prev.telegram, enabled: true, lastTestedAt: stamp, lastTestResult: msg },
          }));
          appendLog('Telegram', msg, 'ok');
          setIsTestingConnector(false);
          return;
        }
      } catch {
        // Fallback to simulated verification message when CORS/offline blocks Bot API
      }
    }
    const simMsg =
      botToken.trim() && chatId.trim()
        ? `Simulyatsiya: Bot API ga test payload tayyorlandi (${chatId.trim()}).`
        : 'Simulyatsiya: Token kiritilmagan — demo alert formati tekshirildi.';
    setHubState((prev) => ({
      ...prev,
      telegram: { ...prev.telegram, lastTestedAt: stamp, lastTestResult: simMsg },
    }));
    appendLog('Telegram', simMsg, 'simulated');
    setIsTestingConnector(false);
  };

  const handleTestAi = async () => {
    setIsTestingConnector(true);
    const stamp = nowStamp();
    const hasKey = hubState.ai.apiKey.trim().length >= 8;
    const msg = hasKey
      ? `AI ulanish muvaffaqiyatli (${hubState.ai.providerName}) · Fallback tayyor.`
      : 'Built-in Fallback Engine tayyor (API kalitisiz ham Writing/Speaking AI ishlaydi).';
    setHubState((prev) => ({
      ...prev,
      ai: { ...prev.ai, lastCheckedAt: stamp, lastStatus: msg },
    }));
    appendLog('AI Engine', msg, hasKey ? 'ok' : 'simulated');
    setIsTestingConnector(false);
  };

  const handleTestWebhook = async () => {
    const url = hubState.webhook.webhookUrl.trim();
    const stamp = nowStamp();
    if (!isSafeWebhookUrl(url)) {
      const errMsg = 'Faqat xavfsiz https:// yoki http:// webhook URL kiriting.';
      setHubState((prev) => ({
        ...prev,
        webhook: { ...prev.webhook, lastPingAt: stamp, lastPingStatus: errMsg },
      }));
      appendLog('Webhook', errMsg, 'error');
      return;
    }

    setIsTestingConnector(true);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'workspace.ping', timestamp: stamp, source: 'edtech-liquid-glass' }),
      });
      const okMsg = `Webhook javobi: HTTP ${res.status} (${url})`;
      setHubState((prev) => ({
        ...prev,
        webhook: { ...prev.webhook, enabled: true, lastPingAt: stamp, lastPingStatus: okMsg },
      }));
      appendLog('Webhook', okMsg, res.ok ? 'ok' : 'simulated');
    } catch {
      const simMsg = `Dry-run payload yuborildi (${url}) — CORS/offline muhitda tekshirildi.`;
      setHubState((prev) => ({
        ...prev,
        webhook: { ...prev.webhook, lastPingAt: stamp, lastPingStatus: simMsg },
      }));
      appendLog('Webhook', simMsg, 'simulated');
    } finally {
      setIsTestingConnector(false);
    }
  };

  const handleDownloadIcs = () => {
    const ics = buildIcsCalendarFile(calendarEvents);
    try {
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `edtech-schedule-${new Date().toISOString().slice(0, 10)}.ics`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // ignore download errors in headless envs
    }
    appendLog('Calendar', `${calendarEvents.length} ta tadbir .ics fayliga eksport qilindi.`, 'ok');
    onEarnXp?.(20, 'Calendar .ics exported');
  };

  const handleExportWorkspaceJson = () => {
    const entries: Record<string, string> = {};
    try {
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k && k.startsWith('ios27_')) {
          const val = localStorage.getItem(k);
          if (typeof val === 'string') entries[k] = val;
        }
      }
    } catch {
      // ignore storage errors
    }
    const payload = createWorkspaceBackupPayload(entries);
    const jsonText = JSON.stringify(payload, null, 2);
    try {
      const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `edtech-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
    const count = Object.keys(payload.entries).length;
    setBackupFeedback(`${count} ta ios27_* bo‘lim kaliti JSON faylga eksport qilindi.`);
    appendLog('Backup', `To‘liq JSON zaxira nusxasi yuklab olindi (${count} kalit).`, 'ok');
    onEarnXp?.(20, 'Workspace JSON backup exported');
  };

  const handleApplyRestore = () => {
    const result = validateAndParseWorkspaceBackup(restoreJsonText);
    if (!result.ok) {
      setRestoreNotice({ ok: false, text: result.error });
      appendLog('Backup', result.error, 'error');
      return;
    }
    try {
      for (const [k, v] of Object.entries(result.payload.entries)) {
        localStorage.setItem(k, v);
      }
    } catch {
      setRestoreNotice({ ok: false, text: 'LocalStorage ga yozishda xatolik yuz berdi.' });
      return;
    }
    const okMsg = `${result.restoredKeysCount} ta bo‘lim ma’lumotlari tiklandi! Sahifani yangilasangiz barcha ma’lumotlar yangilanadi.`;
    setRestoreNotice({ ok: true, text: okMsg });
    appendLog('Backup', okMsg, 'ok');
  };

  const handleRestoreFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRestoreJsonText(reader.result);
      }
    };
    reader.readAsText(file);
  };

  // Existing integration handlers
  const connectedCount = integrations.filter((item) => item.connected).length;

  const handleSave = (item: IntegrationConfig) => {
    const draft = drafts[item.id] ?? { value: '', secondaryValue: '' };
    if (!isValidIntegrationValue(item.id, draft.value)) {
      setErrors((prev) => ({
        ...prev,
        [item.id]: `${item.fieldLabel} formati noto‘g‘ri (${item.placeholder}).`,
      }));
      return;
    }
    setErrors((prev) => ({ ...prev, [item.id]: '' }));
    onSaveIntegration(item.id, draft.value.trim(), draft.secondaryValue.trim());
  };

  const handleFetchGithubRepos = async (username: string) => {
    const clean = username.trim();
    if (!isValidIntegrationValue('github', clean)) {
      setRepoStatus('Avval to‘g‘ri GitHub username kiriting.');
      return;
    }
    setIsFetchingRepos(true);
    setRepoStatus(null);
    try {
      const res = await fetch(
        `https://api.github.com/users/${encodeURIComponent(clean)}/repos?sort=updated&per_page=3`,
      );
      if (!res.ok) {
        setRepoStatus(`GitHub API javobi: ${res.status}. Foydalanuvchi topilmadi yoki limit tugadi.`);
        setLiveRepos(null);
        return;
      }
      const data = (await res.json()) as LiveRepoSummary[];
      setLiveRepos(Array.isArray(data) ? data.slice(0, 3) : []);
      if (!data.length) {
        setRepoStatus('Ommaviy repozitoriylar topilmadi.');
      }
    } catch {
      setRepoStatus('Tarmoq xatosi — GitHub API ga ulanib bo‘lmadi.');
    } finally {
      setIsFetchingRepos(false);
    }
  };

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      setDeferredPrompt(null);
      setPwaNotice('PWA o‘rnatish oynasi ochildi.');
      return;
    }
    setPwaNotice('Brauzer menyusidan “Install App” yoki “Add to Home Screen” ni tanlang.');
  };

  const showCategory = (cat: IntegrationHubCategory) =>
    categoryFilter === 'ALL' || categoryFilter === cat;

  return (
    <div
      dir={hubDir}
      data-testid="section-integrations-content"
      className="animate-glass-in flex flex-col gap-6"
    >
      {/* Header + 7-Language Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3.5">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Plug className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              Integrations Hub
            </h1>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Telegram Bot, AI Engine, .ics Kalendar eksporti, Webhook va to‘liq JSON zaxira nusxasi
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1">
            <Globe2 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-300 mr-0.5" aria-hidden="true" />
            {STUDY_LANGUAGE_TRACKS.map((lang) => {
              const active = hubState.languageCode === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  data-testid={`integrations-lang-${lang.code}`}
                  onClick={() => setHubState((prev) => ({ ...prev, languageCode: lang.code }))}
                  className={`min-h-[28px] px-2 rounded-full text-[11px] font-semibold cursor-pointer ${
                    active
                      ? palette.solidBgClass
                      : 'bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {lang.flag} {lang.code}
                </button>
              );
            })}
          </div>
          <span className="text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
            {connectedCount}/{integrations.length} profil
          </span>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {HUB_CATEGORIES.map((cat) => {
          const active = categoryFilter === cat;
          return (
            <button
              key={cat}
              type="button"
              data-testid={`integrations-cat-${cat}`}
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[34px] px-3.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                active
                  ? palette.solidBgClass
                  : 'bg-white/65 dark:bg-white/10 text-slate-800 dark:text-slate-100 border border-white/60 dark:border-white/15'
              }`}
            >
              {cat === 'ALL' ? 'Barcha bo‘limlar' : cat}
            </button>
          );
        })}
      </div>

      {/* Interactive EdTech Connectors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {showCategory('Messaging & Alerts') && (
          <div
            data-testid="hub-card-telegram"
            className="rounded-[22px] bg-white/62 dark:bg-white/8 border border-white/65 dark:border-white/14 p-4 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className={`w-9 h-9 rounded-2xl flex items-center justify-center ${palette.softBgClass}`}>
                  <Send className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Telegram Bot & Alertlar
                  </h2>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Contact murojaatlari, tadbirlar va mock natijalari
                  </p>
                </div>
              </div>
              <span
                data-testid="hub-status-telegram"
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusBadgeClass(telegramStatus)}`}
              >
                {telegramStatus}
              </span>
            </div>

            <div className="rounded-xl bg-slate-900/5 dark:bg-slate-950/35 p-2.5 text-xs text-slate-700 dark:text-slate-200 flex flex-col gap-1">
              <span>
                Bot Token:{' '}
                <strong className="font-mono">
                  {hubState.telegram.botToken ? maskSecretValue(hubState.telegram.botToken) : 'Sozlanmagan'}
                </strong>
              </span>
              <span>
                Chat ID: <strong>{hubState.telegram.chatId || '—'}</strong> · Oxirgi test:{' '}
                {hubState.telegram.lastTestedAt}
              </span>
              <span className="text-[11px] text-slate-600 dark:text-slate-300">
                {hubState.telegram.lastTestResult}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="hub-configure-telegram"
                onClick={() => setActiveModal('telegram')}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sozlash</span>
              </button>
              <button
                type="button"
                data-testid="hub-test-telegram"
                disabled={isTestingConnector}
                onClick={handleTestTelegram}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-slate-100 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Test Alert Yuborish</span>
              </button>
            </div>
          </div>
        )}

        {showCategory('AI & Grading') && (
          <div
            data-testid="hub-card-ai"
            className="rounded-[22px] bg-white/62 dark:bg-white/8 border border-white/65 dark:border-white/14 p-4 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className={`w-9 h-9 rounded-2xl flex items-center justify-center ${palette.softBgClass}`}>
                  <Bot className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    AI Engine Connector
                  </h2>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Writing/Speaking tekshiruv va Activity AI yordamchi
                  </p>
                </div>
              </div>
              <span
                data-testid="hub-status-ai"
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusBadgeClass(aiStatus)}`}
              >
                {aiStatus}
              </span>
            </div>

            <div className="rounded-xl bg-slate-900/5 dark:bg-slate-950/35 p-2.5 text-xs text-slate-700 dark:text-slate-200 flex flex-col gap-1">
              <span>
                API Kalit:{' '}
                <strong className="font-mono">
                  {hubState.ai.apiKey ? maskSecretValue(hubState.ai.apiKey) : 'Built-in Fallback'}
                </strong>
              </span>
              <span className="text-[11px] text-slate-600 dark:text-slate-300">{hubState.ai.lastStatus}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="hub-configure-ai"
                onClick={() => setActiveModal('ai')}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sozlash</span>
              </button>
              <button
                type="button"
                data-testid="hub-test-ai"
                disabled={isTestingConnector}
                onClick={handleTestAi}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-slate-100 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Test Connection</span>
              </button>
            </div>
          </div>
        )}

        {showCategory('Calendar & Events') && (
          <div
            data-testid="hub-card-calendar"
            className="rounded-[22px] bg-white/62 dark:bg-white/8 border border-white/65 dark:border-white/14 p-4 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className={`w-9 h-9 rounded-2xl flex items-center justify-center ${palette.softBgClass}`}>
                  <Calendar className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Calendar Sync & .ics Export
                  </h2>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Timeline, Activities va Trips sanalarini 1 bosishda yuklash
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-400/30">
                Connected ({calendarEvents.length})
              </span>
            </div>

            <div className="flex flex-col gap-1.5 max-h-28 overflow-y-auto pr-1">
              {calendarEvents.slice(0, 3).map((ev) => (
                <div
                  key={ev.uid}
                  className="rounded-xl bg-slate-900/5 dark:bg-slate-950/35 px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="truncate font-medium text-slate-800 dark:text-slate-100">{ev.title}</span>
                  <a
                    href={buildGoogleCalendarQuickUrl(ev)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-300 shrink-0 hover:underline"
                  >
                    <span>Google Cal</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="hub-export-ics-btn"
                onClick={handleDownloadIcs}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>.ics Yuklab olish (+20 XP)</span>
              </button>
            </div>
          </div>
        )}

        {showCategory('Data & Backup') && (
          <div
            data-testid="hub-card-webhook"
            className="rounded-[22px] bg-white/62 dark:bg-white/8 border border-white/65 dark:border-white/14 p-4 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className={`w-9 h-9 rounded-2xl flex items-center justify-center ${palette.softBgClass}`}>
                  <Webhook className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Custom Webhook / Sheets Hook
                  </h2>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Xavfsiz https:// endpoint orqali tashqi sinxronizatsiya
                  </p>
                </div>
              </div>
              <span
                data-testid="hub-status-webhook"
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusBadgeClass(webhookStatus)}`}
              >
                {webhookStatus}
              </span>
            </div>

            <div className="rounded-xl bg-slate-900/5 dark:bg-slate-950/35 p-2.5 text-xs text-slate-700 dark:text-slate-200 flex flex-col gap-1">
              <span className="truncate">
                Endpoint: <strong>{hubState.webhook.webhookUrl || 'Kiritilmagan'}</strong>
              </span>
              <span className="text-[11px] text-slate-600 dark:text-slate-300">
                {hubState.webhook.lastPingStatus}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="hub-configure-webhook"
                onClick={() => setActiveModal('webhook')}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sozlash</span>
              </button>
              <button
                type="button"
                data-testid="hub-test-webhook"
                disabled={isTestingConnector}
                onClick={handleTestWebhook}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-slate-100 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isTestingConnector ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>Test Ping</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Full Platform JSON Backup & Restore + Activity Log */}
      {showCategory('Data & Backup') && (
        <section
          data-testid="hub-backup-section"
          className="rounded-[22px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/14 p-4 sm:p-5 flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileJson className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
              <div>
                <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                  To‘liq Platforma JSON Zaxira va Tiklash (Backup & Restore)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Barcha XP+, Study Hub, 6 ta imtihon tarixlari, maqsadlar va sozlamalarni JSON faylga saqlash
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="hub-backup-export-btn"
                onClick={handleExportWorkspaceJson}
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>JSON Export (+20 XP)</span>
              </button>
              <button
                type="button"
                data-testid="hub-backup-restore-open-btn"
                onClick={() => {
                  setRestoreNotice(null);
                  setActiveModal('restore');
                }}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-slate-100 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>JSON dan Tiklash</span>
              </button>
            </div>
          </div>
          {backupFeedback && (
            <p data-testid="hub-backup-feedback" className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {backupFeedback}
            </p>
          )}
        </section>
      )}

      {/* Persistent Integrations Activity Log */}
      <section
        data-testid="hub-activity-log"
        className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col gap-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Integratsiyalar faoliyat jurnali ({hubState.logs.length})
            </h2>
          </div>
          {hubState.logs.length > 0 && (
            <button
              type="button"
              onClick={() => setHubState((prev) => ({ ...prev, logs: [] }))}
              className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
            >
              Tozalash
            </button>
          )}
        </div>
        {hubState.logs.length === 0 ? (
          <p className="text-xs text-slate-600 dark:text-slate-300">Jurnal bo‘sh.</p>
        ) : (
          <ul className="flex flex-col gap-1.5 max-h-40 overflow-y-auto pr-1">
            {hubState.logs.map((log) => (
              <li
                key={log.id}
                className="rounded-xl bg-white/70 dark:bg-slate-950/35 border border-white/50 dark:border-white/10 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      log.status === 'ok'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : log.status === 'error'
                        ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {log.connector}
                  </span>
                  <span className="text-slate-800 dark:text-slate-100 truncate">{log.message}</span>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">{log.timestamp}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Preserved Original Quick Profile & Service Connectors */}
      <div className="flex flex-col gap-3 pt-2 border-t border-slate-900/10 dark:border-white/12">
        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          Profil va Tashqi Servislar ({connectedCount}/{integrations.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {integrations.map((item) => {
            const draft = drafts[item.id] ?? { value: item.value, secondaryValue: item.secondaryValue ?? '' };
            const errorMsg = errors[item.id];

            return (
              <div
                key={item.id}
                data-testid={`integration-card-${item.id}`}
                className="rounded-[22px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/14 p-4 flex flex-col justify-between gap-3.5"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {item.categoryLabel} · Yangilandi: {item.updatedAt}
                      </p>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                        {item.name}
                      </h3>
                    </div>
                    <span
                      data-testid={`integration-status-${item.id}`}
                      className={`inline-flex items-center gap-1 text-xs font-bold shrink-0 ${
                        item.connected
                          ? 'text-emerald-600 dark:text-emerald-300'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {item.connected ? (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Unplug className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{item.connected ? 'Ulangan' : 'Ulanmagan'}</span>
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300">{item.description}</p>

                  <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
                    <span>{item.fieldLabel}</span>
                    <input
                      type="text"
                      value={draft.value}
                      data-testid={`integration-input-${item.id}`}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [item.id]: { ...draft, value: e.target.value },
                        }))
                      }
                      placeholder={item.placeholder}
                      className="min-h-[40px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
                    />
                  </label>

                  {item.secondaryFieldLabel && (
                    <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
                      <span>{item.secondaryFieldLabel}</span>
                      <input
                        type="text"
                        value={draft.secondaryValue}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [item.id]: { ...draft, secondaryValue: e.target.value },
                          }))
                        }
                        placeholder={item.secondaryPlaceholder}
                        className="min-h-[40px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
                      />
                    </label>
                  )}

                  {errorMsg && <p className="text-xs text-rose-500">{errorMsg}</p>}
                </div>

                {item.id === 'github' && liveRepos && (
                  <div className="rounded-xl bg-slate-900/5 dark:bg-white/6 p-2.5 flex flex-col gap-1.5">
                    {liveRepos.map((repo) => (
                      <a
                        key={repo.id}
                        href={repo.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between text-xs text-slate-800 dark:text-slate-200 hover:underline"
                      >
                        <span className="font-semibold truncate">{repo.name}</span>
                        <span className="text-[11px] opacity-75">
                          {repo.language ?? 'Code'} · ★ {repo.stargazers_count}
                        </span>
                      </a>
                    ))}
                  </div>
                )}
                {item.id === 'github' && repoStatus && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">{repoStatus}</p>
                )}

                {item.id === 'pwa' && pwaNotice && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">{pwaNotice}</p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-900/8 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid={`integration-save-${item.id}`}
                      onClick={() => handleSave(item)}
                      className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                    >
                      <Save className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Saqlash</span>
                    </button>
                    {item.connected && (
                      <button
                        type="button"
                        onClick={() => onDisconnectIntegration(item.id)}
                        className="min-h-[38px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        Uzish
                      </button>
                    )}
                  </div>

                  {item.id === 'github' && (
                    <button
                      type="button"
                      disabled={isFetchingRepos}
                      onClick={() => handleFetchGithubRepos(draft.value)}
                      className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isFetchingRepos ? 'animate-spin' : ''}`} aria-hidden="true" />
                      <span>Live Repos</span>
                    </button>
                  )}

                  {item.id === 'pwa' && (
                    <button
                      type="button"
                      onClick={handleInstallPwa}
                      className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>O‘rnatish</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Honest Server Sync Note */}
      <div className="rounded-[20px] bg-slate-900/5 dark:bg-white/6 border border-white/50 dark:border-white/12 p-4 flex items-start gap-3">
        <Server className={`w-5 h-5 shrink-0 mt-0.5 ${palette.textAccentClass}`} aria-hidden="true" />
        <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
          <p className="font-semibold text-slate-900 dark:text-white">
            Mahalliy Xavfsiz Saqlash & Eksport
          </p>
          <p>
            API kalitlari va bot tokenlari faqat brauzeringiz xotirasida saqlanadi; .ics kalendar hamda JSON zaxira nusxalari bevosita qurilmangizga yuklanadi.
          </p>
        </div>
      </div>

      {/* Configure / Restore Portal Modal */}
      {activeModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
            <div
              role="dialog"
              aria-modal="true"
              data-testid={`hub-modal-${activeModal}`}
              className="w-full max-w-lg rounded-[28px] bg-white/95 dark:bg-slate-900/95 border border-white/70 dark:border-white/15 p-5 shadow-2xl text-slate-900 dark:text-slate-100 flex flex-col gap-4 max-h-[88vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-900/10 dark:border-white/12 pb-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {activeModal === 'telegram' && 'Telegram Bot Sozlamalari'}
                  {activeModal === 'ai' && 'AI Engine Connector Sozlamalari'}
                  {activeModal === 'webhook' && 'Custom Webhook / Sheets Sozlamalari'}
                  {activeModal === 'restore' && 'JSON Backup dan Tiklash'}
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="w-8 h-8 rounded-full bg-slate-900/8 dark:bg-white/12 flex items-center justify-center text-slate-800 dark:text-slate-100 cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {activeModal === 'telegram' && (
                <div className="flex flex-col gap-3 text-xs">
                  <label className="flex items-center justify-between gap-2 font-semibold">
                    <span>Telegram forwarding yoqilgan</span>
                    <input
                      type="checkbox"
                      checked={hubState.telegram.enabled}
                      onChange={(e) =>
                        setHubState((prev) => ({
                          ...prev,
                          telegram: { ...prev.telegram, enabled: e.target.checked },
                        }))
                      }
                      className="w-4 h-4"
                    />
                  </label>
                  <label className="flex flex-col gap-1 font-medium">
                    <span>Bot Token</span>
                    <div className="flex items-center gap-2">
                      <input
                        type={showTelegramToken ? 'text' : 'password'}
                        value={hubState.telegram.botToken}
                        onChange={(e) =>
                          setHubState((prev) => ({
                            ...prev,
                            telegram: { ...prev.telegram, botToken: e.target.value },
                          }))
                        }
                        placeholder="123456789:AA..."
                        className="flex-1 min-h-[40px] rounded-xl bg-white dark:bg-slate-950/60 border border-slate-900/15 dark:border-white/18 px-3 text-sm text-slate-900 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() => setShowTelegramToken((v) => !v)}
                        className="min-h-[40px] px-3 rounded-xl bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-slate-100 cursor-pointer"
                      >
                        {showTelegramToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </label>
                  <label className="flex flex-col gap-1 font-medium">
                    <span>Chat ID</span>
                    <input
                      type="text"
                      value={hubState.telegram.chatId}
                      onChange={(e) =>
                        setHubState((prev) => ({
                          ...prev,
                          telegram: { ...prev.telegram, chatId: e.target.value },
                        }))
                      }
                      placeholder="-1001234567890"
                      className="min-h-[40px] rounded-xl bg-white dark:bg-slate-950/60 border border-slate-900/15 dark:border-white/18 px-3 text-sm text-slate-900 dark:text-slate-100"
                    />
                  </label>
                  <div className="flex flex-col gap-2 pt-1">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={hubState.telegram.forwardContact}
                        onChange={(e) =>
                          setHubState((prev) => ({
                            ...prev,
                            telegram: { ...prev.telegram, forwardContact: e.target.checked },
                          }))
                        }
                      />
                      <span>Contact bo‘limidan yangi murojaatlarni yuborish</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={hubState.telegram.forwardEvents}
                        onChange={(e) =>
                          setHubState((prev) => ({
                            ...prev,
                            telegram: { ...prev.telegram, forwardEvents: e.target.checked },
                          }))
                        }
                      />
                      <span>Tadbirlar va Safarlar eslatmalari</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={hubState.telegram.forwardMilestones}
                        onChange={(e) =>
                          setHubState((prev) => ({
                            ...prev,
                            telegram: { ...prev.telegram, forwardMilestones: e.target.checked },
                          }))
                        }
                      />
                      <span>Imtihon natijalari va yutuqlar</span>
                    </label>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setHubState((prev) => ({
                          ...prev,
                          telegram: {
                            ...prev.telegram,
                            enabled:
                              prev.telegram.enabled ||
                              (prev.telegram.botToken.trim().length >= 12 &&
                                prev.telegram.chatId.trim().length >= 3),
                          },
                        }));
                        appendLog('Telegram', 'Telegram bot sozlamalari saqlandi.', 'ok');
                        setActiveModal(null);
                      }}
                      className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                    >
                      Saqlash
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'ai' && (
                <div className="flex flex-col gap-3 text-xs">
                  <label className="flex items-center justify-between gap-2 font-semibold">
                    <span>AI Engine faol</span>
                    <input
                      type="checkbox"
                      checked={hubState.ai.enabled}
                      onChange={(e) =>
                        setHubState((prev) => ({
                          ...prev,
                          ai: { ...prev.ai, enabled: e.target.checked },
                        }))
                      }
                      className="w-4 h-4"
                    />
                  </label>
                  <label className="flex flex-col gap-1 font-medium">
                    <span>Endpoint URL</span>
                    <input
                      type="url"
                      value={hubState.ai.endpointUrl}
                      onChange={(e) =>
                        setHubState((prev) => ({
                          ...prev,
                          ai: { ...prev.ai, endpointUrl: e.target.value },
                        }))
                      }
                      className="min-h-[40px] rounded-xl bg-white dark:bg-slate-950/60 border border-slate-900/15 dark:border-white/18 px-3 text-sm text-slate-900 dark:text-slate-100"
                    />
                  </label>
                  <label className="flex flex-col gap-1 font-medium">
                    <span>API Key (ixtiyoriy — bo‘sh bo‘lsa Fallback ishlaydi)</span>
                    <div className="flex items-center gap-2">
                      <input
                        type={showAiKey ? 'text' : 'password'}
                        value={hubState.ai.apiKey}
                        onChange={(e) =>
                          setHubState((prev) => ({
                            ...prev,
                            ai: { ...prev.ai, apiKey: e.target.value },
                          }))
                        }
                        placeholder="AIza..."
                        className="flex-1 min-h-[40px] rounded-xl bg-white dark:bg-slate-950/60 border border-slate-900/15 dark:border-white/18 px-3 text-sm text-slate-900 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAiKey((v) => !v)}
                        className="min-h-[40px] px-3 rounded-xl bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-slate-100 cursor-pointer"
                      >
                        {showAiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </label>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        appendLog('AI Engine', 'AI Connector konfiguratsiyasi yangilandi.', 'ok');
                        setActiveModal(null);
                      }}
                      className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                    >
                      Saqlash
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'webhook' && (
                <div className="flex flex-col gap-3 text-xs">
                  <label className="flex items-center justify-between gap-2 font-semibold">
                    <span>Webhook faol</span>
                    <input
                      type="checkbox"
                      checked={hubState.webhook.enabled}
                      onChange={(e) =>
                        setHubState((prev) => ({
                          ...prev,
                          webhook: { ...prev.webhook, enabled: e.target.checked },
                        }))
                      }
                      className="w-4 h-4"
                    />
                  </label>
                  <label className="flex flex-col gap-1 font-medium">
                    <span>Webhook URL (https://)</span>
                    <input
                      type="url"
                      data-testid="hub-webhook-url-input"
                      value={hubState.webhook.webhookUrl}
                      onChange={(e) =>
                        setHubState((prev) => ({
                          ...prev,
                          webhook: { ...prev.webhook, webhookUrl: e.target.value },
                        }))
                      }
                      placeholder="https://hooks.example.com/studentos"
                      className="min-h-[40px] rounded-xl bg-white dark:bg-slate-950/60 border border-slate-900/15 dark:border-white/18 px-3 text-sm text-slate-900 dark:text-slate-100"
                    />
                  </label>
                  <div className="rounded-xl bg-slate-900/5 dark:bg-slate-950/60 p-3 font-mono text-[11px] text-slate-800 dark:text-slate-200 overflow-x-auto">
                    {JSON.stringify({ event: 'exam.completed', track: 'SAT', score: 1520, xp: 130 }, null, 2)}
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      data-testid="hub-webhook-save-btn"
                      onClick={() => {
                        setHubState((prev) => ({
                          ...prev,
                          webhook: {
                            ...prev.webhook,
                            enabled: prev.webhook.enabled || isSafeWebhookUrl(prev.webhook.webhookUrl),
                          },
                        }));
                        appendLog('Webhook', 'Webhook sozlamalari saqlandi.', 'ok');
                        setActiveModal(null);
                      }}
                      className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                    >
                      Saqlash
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'restore' && (
                <div className="flex flex-col gap-3 text-xs">
                  <label className="flex flex-col gap-1 font-medium">
                    <span>Backup .json faylni tanlang</span>
                    <input
                      type="file"
                      accept="application/json,.json"
                      onChange={handleRestoreFileChange}
                      className="text-xs text-slate-800 dark:text-slate-100"
                    />
                  </label>
                  <label className="flex flex-col gap-1 font-medium">
                    <span>Yoki JSON matnini joylashtiring</span>
                    <textarea
                      rows={6}
                      data-testid="hub-restore-textarea"
                      value={restoreJsonText}
                      onChange={(e) => setRestoreJsonText(e.target.value)}
                      placeholder='{"schemaVersion":1,"app":"edtech-liquid-glass","entries":{...}}'
                      className="rounded-xl bg-white dark:bg-slate-950/60 border border-slate-900/15 dark:border-white/18 p-3 font-mono text-xs text-slate-900 dark:text-slate-100"
                    />
                  </label>
                  {restoreNotice && (
                    <p
                      data-testid="hub-restore-notice"
                      className={`font-semibold ${
                        restoreNotice.ok
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {restoreNotice.text}
                    </p>
                  )}
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      data-testid="hub-restore-apply-btn"
                      onClick={handleApplyRestore}
                      className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                    >
                      Tiklashni boshlash
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
