import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Edit3,
  FileSpreadsheet,
  Flag,
  History,
  KeyRound,
  Lock,
  MinusCircle,
  Plus,
  PlusCircle,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Unlock,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ADMIN_CONTENT_TYPES,
  ADMIN_OPERATIONS_STORAGE_KEY,
  INITIAL_ADMIN_OPERATIONS_STATE,
  MODERATION_CATEGORIES,
  countModerationStatuses,
  exportAdminContentsToCsv,
  filterModerationQueue,
  resolveAdminDirection,
  runModerationAutoFlagPass,
  validateAdminOperationsImport,
  type AdminContentItem,
  type AdminContentType,
  type AdminOperationsState,
  type ModerationAuditEntry,
  type ModerationCategory,
  type ModerationQueueItem,
  type ModerationStatus,
} from '../../utils/adminModerationEngine';
import { STUDY_LANGUAGE_TRACKS, type StudyLanguageCode } from '../../utils/communityExperienceEngine';
import { summarizeStorageEntries } from '../../utils/iosSettingsEngine';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';
import type { XpWorkspaceSummary } from '../../utils/xpEngine';

interface AdminModerationWorkspaceProps {
  accentColor: AccentColorId;
  xpSummary: XpWorkspaceSummary;
  onEarnXp?: (amount: number, reason: string) => void;
  onAdjustBonusXp?: (delta: number, reason?: string) => void;
  onNotifyBanner?: (message: string) => void;
}

const ADMIN_COPY_BY_LANG: Record<
  StudyLanguageCode,
  { subtitle: string; tabCrud: string; tabMod: string; runCheck: string }
> = {
  UZ: {
    subtitle: '7 tilli kontent CRUD, XP+ audit, eksport/import va moderatsiya navbati',
    tabCrud: 'Kontent va Mock CRUD',
    tabMod: 'Moderatsiya navbati',
    runCheck: 'Run Check (Auto-Flag)',
  },
  EN: {
    subtitle: '7-language Content CRUD, XP+ audit, CSV/JSON backup & Moderation Queue',
    tabCrud: 'Content & Mock CRUD',
    tabMod: 'Moderation Queue',
    runCheck: 'Run Check',
  },
  RU: {
    subtitle: 'Контент CRUD на 7 языках, аудит XP+, экспорт и очередь модерации',
    tabCrud: 'Контент и Моки CRUD',
    tabMod: 'Очередь модерации',
    runCheck: 'Run Check (Авто-флаг)',
  },
  SA: {
    subtitle: 'إدارة المحتوى بـ 7 لغات، تدقيق XP+، التصدير وقائمة المراجعة',
    tabCrud: 'إدارة المحتوى والاختبارات',
    tabMod: 'قائمة المراجعة والرقابة',
    runCheck: 'فحص تلقائي (Run Check)',
  },
  FR: {
    subtitle: 'Gestion CRUD 7 langues, audit XP+, export CSV/JSON et modération',
    tabCrud: 'Contenu & Examens CRUD',
    tabMod: 'File de modération',
    runCheck: 'Run Check',
  },
  TR: {
    subtitle: '7 dilli içerik CRUD, XP+ denetimi, dışa aktarma ve moderasyon kuyruğu',
    tabCrud: 'İçerik ve Mock CRUD',
    tabMod: 'Moderasyon Kuyruğu',
    runCheck: 'Run Check',
  },
  ZH: {
    subtitle: '7语言内容管理、XP+ 审计、CSV/JSON 备份与审核队列',
    tabCrud: '内容与模考管理',
    tabMod: '内容审核队列',
    runCheck: '自动检测 (Run Check)',
  },
};

function loadInitialAdminOps(): AdminOperationsState {
  try {
    const raw = localStorage.getItem(ADMIN_OPERATIONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AdminOperationsState>;
      return {
        ...INITIAL_ADMIN_OPERATIONS_STATE,
        ...parsed,
        contents: Array.isArray(parsed.contents)
          ? parsed.contents
          : INITIAL_ADMIN_OPERATIONS_STATE.contents,
        moderationQueue: Array.isArray(parsed.moderationQueue)
          ? parsed.moderationQueue
          : INITIAL_ADMIN_OPERATIONS_STATE.moderationQueue,
        auditLog: Array.isArray(parsed.auditLog)
          ? parsed.auditLog
          : INITIAL_ADMIN_OPERATIONS_STATE.auditLog,
      };
    }
  } catch {
    // ignore
  }
  return { ...INITIAL_ADMIN_OPERATIONS_STATE };
}

function nowStamp(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 16);
}

function readTotalStorageKb(): number {
  if (typeof window === 'undefined') return 0;
  const map: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k) map[k] = localStorage.getItem(k) ?? '';
    }
  } catch {
    return 0;
  }
  return summarizeStorageEntries(map).totalKb;
}

export function AdminModerationWorkspace({
  accentColor,
  xpSummary,
  onEarnXp,
  onAdjustBonusXp,
  onNotifyBanner,
}: AdminModerationWorkspaceProps) {
  const palette = getAccentPalette(accentColor);
  const [ops, setOps] = useState<AdminOperationsState>(loadInitialAdminOps);
  const [activeTab, setActiveTab] = useState<'crud' | 'moderation'>('crud');
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => !loadInitialAdminOps().pinEnabled);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState('');
  const [showPinEditor, setShowPinEditor] = useState(false);
  const [newPinValue, setNewPinValue] = useState('');

  // CRUD State
  const [contentTypeFilter, setContentTypeFilter] = useState<AdminContentType | 'All'>('All');
  const [contentSearch, setContentSearch] = useState('');
  const [showContentForm, setShowContentForm] = useState(false);
  const [editingContentId, setEditingContentId] = useState<string | null>(null);
  const [formType, setFormType] = useState<AdminContentType>('Custom Mock');
  const [formTitle, setFormTitle] = useState('');
  const [formTrack, setFormTrack] = useState('Digital SAT');
  const [formLang, setFormLang] = useState<StudyLanguageCode>('EN');
  const [formStatus, setFormStatus] = useState<'Active' | 'Draft' | 'Archived'>('Active');
  const [formSummary, setFormSummary] = useState('');
  const [confirmDeleteContentId, setConfirmDeleteContentId] = useState<string | null>(null);
  const [showImportDrawer, setShowImportDrawer] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [adminBanner, setAdminBanner] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Moderation Queue State
  const [modStatusFilter, setModStatusFilter] = useState<ModerationStatus | 'All'>('All');
  const [modCategoryFilter, setModCategoryFilter] = useState<ModerationCategory | 'All'>('All');
  const [modSearch, setModSearch] = useState('');
  const [selectedModIds, setSelectedModIds] = useState<string[]>([]);
  const [confirmDeleteModId, setConfirmDeleteModId] = useState<string | null>(null);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [editingModItem, setEditingModItem] = useState<ModerationQueueItem | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(ADMIN_OPERATIONS_STORAGE_KEY, JSON.stringify(ops));
    } catch {
      // ignore
    }
  }, [ops]);

  const adminDir = resolveAdminDirection(ops.languageCode);
  const copy = ADMIN_COPY_BY_LANG[ops.languageCode] ?? ADMIN_COPY_BY_LANG.UZ;

  const statusCounts = useMemo(
    () => countModerationStatuses(ops.moderationQueue),
    [ops.moderationQueue],
  );

  const inquiriesCount = useMemo(() => {
    const queueInquiries = ops.moderationQueue.filter(
      (m) => m.category === 'Contact Inquiries' || m.category === 'Event & Delegation Signups',
    ).length;
    const contentSignups = ops.contents.filter((c) => c.type === 'Event Signup').length;
    return queueInquiries + contentSignups;
  }, [ops.moderationQueue, ops.contents]);

  const totalStorageKb = useMemo(() => readTotalStorageKb(), [ops]);

  const filteredContents = useMemo(() => {
    const q = contentSearch.trim().toLowerCase();
    return ops.contents.filter((c) => {
      if (contentTypeFilter !== 'All' && c.type !== contentTypeFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.track.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.languageCode.toLowerCase().includes(q)
      );
    });
  }, [ops.contents, contentTypeFilter, contentSearch]);

  const filteredModQueue = useMemo(
    () =>
      filterModerationQueue(ops.moderationQueue, {
        status: modStatusFilter,
        category: modCategoryFilter,
        query: modSearch,
      }),
    [ops.moderationQueue, modStatusFilter, modCategoryFilter, modSearch],
  );

  const notify = (text: string, kind: 'ok' | 'err' = 'ok') => {
    setAdminBanner({ kind, text });
    if (kind === 'ok') onNotifyBanner?.(text);
  };

  const resetContentForm = () => {
    setEditingContentId(null);
    setFormType('Custom Mock');
    setFormTitle('');
    setFormTrack('Digital SAT');
    setFormLang('EN');
    setFormStatus('Active');
    setFormSummary('');
    setShowContentForm(false);
  };

  const handleSubmitContent = (e: FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    const stamp = nowStamp();
    if (editingContentId) {
      setOps((prev) => ({
        ...prev,
        contents: prev.contents.map((c) =>
          c.id === editingContentId
            ? {
                ...c,
                type: formType,
                title: formTitle.trim(),
                track: formTrack.trim() || 'General',
                languageCode: formLang,
                status: formStatus,
                summary: formSummary.trim(),
                updatedAt: stamp,
              }
            : c,
        ),
      }));
      notify(`Yangilandi: ${formTitle.trim()}`);
    } else {
      const created: AdminContentItem = {
        id: `adm-c-${Date.now()}`,
        type: formType,
        title: formTitle.trim(),
        track: formTrack.trim() || 'General',
        languageCode: formLang,
        status: formStatus,
        summary: formSummary.trim() || 'Admin boshqaruv paneli orqali qo‘shildi.',
        updatedAt: stamp,
      };
      setOps((prev) => ({
        ...prev,
        contents: [created, ...prev.contents],
      }));
      notify(`Yangi ${formType} qo‘shildi.`);
    }
    resetContentForm();
  };

  const handleStartEditContent = (item: AdminContentItem) => {
    setEditingContentId(item.id);
    setFormType(item.type);
    setFormTitle(item.title);
    setFormTrack(item.track);
    setFormLang(item.languageCode);
    setFormStatus(item.status);
    setFormSummary(item.summary);
    setShowContentForm(true);
  };

  const handleDeleteContent = (id: string) => {
    setOps((prev) => ({
      ...prev,
      contents: prev.contents.filter((c) => c.id !== id),
    }));
    setConfirmDeleteContentId(null);
    notify('Kontent elementi o‘chirildi.');
  };

  const handleExportCsv = () => {
    const csv = exportAdminContentsToCsv(ops.contents);
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `admin-contents-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      notify('Admin kontenti CSV formatida eksport qilindi.');
    } catch {
      notify('CSV eksport tayyorlandi.');
    }
  };

  const handleExportJson = () => {
    const json = JSON.stringify(ops, null, 2);
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `admin-operations-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      notify('Admin ma’lumotlari JSON formatida eksport qilindi.');
    } catch {
      setImportJsonText(json);
      setShowImportDrawer(true);
    }
  };

  const handleApplyJsonImport = () => {
    const res = validateAdminOperationsImport(importJsonText);
    if (!res.ok) {
      notify(res.error, 'err');
      return;
    }
    setOps((prev) => ({
      ...prev,
      contents: res.state.contents ?? prev.contents,
      moderationQueue: res.state.moderationQueue ?? prev.moderationQueue,
    }));
    setImportJsonText('');
    setShowImportDrawer(false);
    notify('Admin JSON backup muvaffaqiyatli tiklandi!');
  };

  const appendAudit = (
    prev: AdminOperationsState,
    entry: Omit<ModerationAuditEntry, 'id' | 'timestamp'>,
  ): ModerationAuditEntry[] => [
    {
      ...entry,
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: nowStamp(),
    },
    ...prev.auditLog.slice(0, 49),
  ];

  const handleModAction = (
    item: ModerationQueueItem,
    nextStatus: ModerationStatus,
    actionLabel: 'Approve' | 'Reject' | 'Flag',
  ) => {
    const awardXp = actionLabel === 'Approve' && !item.xpAwarded;
    if (awardXp) {
      onEarnXp?.(15, `Moderation approved: ${item.title.slice(0, 26)}`);
    }
    setOps((prev) => ({
      ...prev,
      moderationQueue: prev.moderationQueue.map((m) =>
        m.id === item.id
          ? { ...m, status: nextStatus, xpAwarded: m.xpAwarded || awardXp }
          : m,
      ),
      auditLog: appendAudit(prev, {
        itemId: item.id,
        itemTitle: item.title,
        action: actionLabel,
        note: awardXp ? 'Tasdiqlandi (+15 XP)' : `Holat: ${nextStatus}`,
      }),
    }));
    notify(awardXp ? `${item.title} tasdiqlandi (+15 XP)` : `${item.title} -> ${nextStatus}`);
  };

  const handleDeleteModItem = (item: ModerationQueueItem) => {
    setOps((prev) => ({
      ...prev,
      moderationQueue: prev.moderationQueue.filter((m) => m.id !== item.id),
      auditLog: appendAudit(prev, {
        itemId: item.id,
        itemTitle: item.title,
        action: 'Delete',
        note: 'Moderatsiya navbatidan o‘chirildi',
      }),
    }));
    setSelectedModIds((prev) => prev.filter((x) => x !== item.id));
    setConfirmDeleteModId(null);
    notify(`O‘chirildi: ${item.title}`);
  };

  const handleRunAutoFlag = () => {
    const { updated, newlyFlaggedCount } = runModerationAutoFlagPass(ops.moderationQueue);
    setOps((prev) => ({
      ...prev,
      moderationQueue: updated,
      auditLog: appendAudit(prev, {
        itemId: 'auto-check',
        itemTitle: 'Auto-Flag Check',
        action: 'Auto-Flag',
        note: `${newlyFlaggedCount} ta yozuv shubhali deb belgilandi`,
      }),
    }));
    notify(
      newlyFlaggedCount > 0
        ? `Auto-Flag: ${newlyFlaggedCount} ta shubhali element Flagged holatiga o‘tkazildi.`
        : 'Auto-Flag: yangi shubhali yozuv topilmadi.',
    );
  };

  const handleBulkAction = (kind: 'approve' | 'reject' | 'delete') => {
    if (selectedModIds.length === 0) return;
    const selectedSet = new Set(selectedModIds);

    if (kind === 'approve') {
      const newlyApproved = ops.moderationQueue.filter(
        (m) => selectedSet.has(m.id) && !m.xpAwarded,
      ).length;
      if (newlyApproved > 0) {
        onEarnXp?.(newlyApproved * 15, `Bulk approved ${newlyApproved} items`);
      }
      setOps((prev) => ({
        ...prev,
        moderationQueue: prev.moderationQueue.map((m) =>
          selectedSet.has(m.id) ? { ...m, status: 'Approved', xpAwarded: true } : m,
        ),
        auditLog: appendAudit(prev, {
          itemId: `bulk-${selectedModIds.length}`,
          itemTitle: `${selectedModIds.length} ta tanlangan element`,
          action: 'Bulk Approve',
          note: newlyApproved > 0 ? `+${newlyApproved * 15} XP berildi` : 'Tasdiqlandi',
        }),
      }));
      setSelectedModIds([]);
      notify(`${selectedSet.size} ta element ommaviy tasdiqlandi.`);
      return;
    }

    if (kind === 'reject') {
      setOps((prev) => ({
        ...prev,
        moderationQueue: prev.moderationQueue.map((m) =>
          selectedSet.has(m.id) ? { ...m, status: 'Rejected' } : m,
        ),
        auditLog: appendAudit(prev, {
          itemId: `bulk-${selectedModIds.length}`,
          itemTitle: `${selectedModIds.length} ta tanlangan element`,
          action: 'Bulk Reject',
          note: 'Ommaviy rad etildi',
        }),
      }));
      setSelectedModIds([]);
      notify(`${selectedSet.size} ta element rad etildi.`);
      return;
    }

    setOps((prev) => ({
      ...prev,
      moderationQueue: prev.moderationQueue.filter((m) => !selectedSet.has(m.id)),
      auditLog: appendAudit(prev, {
        itemId: `bulk-${selectedModIds.length}`,
        itemTitle: `${selectedModIds.length} ta tanlangan element`,
        action: 'Bulk Delete',
        note: 'Ommaviy o‘chirildi',
      }),
    }));
    setSelectedModIds([]);
    setConfirmBulkDelete(false);
    notify(`${selectedSet.size} ta element o‘chirildi.`);
  };

  const handleSaveModEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingModItem) return;
    setOps((prev) => ({
      ...prev,
      moderationQueue: prev.moderationQueue.map((m) =>
        m.id === editingModItem.id ? editingModItem : m,
      ),
      auditLog: appendAudit(prev, {
        itemId: editingModItem.id,
        itemTitle: editingModItem.title,
        action: 'Edit',
        note: editingModItem.moderatorNote || 'Matn va izoh tahrirlandi',
      }),
    }));
    setEditingModItem(null);
    notify('Moderatsiya yozuvi yangilandi.');
  };

  if (ops.pinEnabled && !isUnlocked) {
    return (
      <div
        data-testid="admin-pin-lock-screen"
        className="rounded-[24px] bg-white/70 dark:bg-slate-900/65 border border-white/65 dark:border-white/16 p-6 flex flex-col items-center gap-3 text-center"
      >
        <span className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl ${palette.softBgClass}`}>
          <Lock className={`w-6 h-6 ${palette.textAccentClass}`} aria-hidden="true" />
        </span>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Admin Panel PIN Lock faol
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm">
          CRUD va Moderatsiya boshqaruvini ochish uchun admin PIN kodini kiriting (standart: 2027).
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pinEntry === ops.pinCode) {
              setIsUnlocked(true);
              setPinEntry('');
              setPinError('');
            } else {
              setPinError('PIN kod noto‘g‘ri.');
            }
          }}
          className="flex items-center gap-2"
        >
          <input
            type="password"
            value={pinEntry}
            onChange={(e) => setPinEntry(e.target.value)}
            placeholder="PIN (2027)"
            data-testid="admin-pin-unlock-input"
            className="min-h-[40px] w-36 px-3 rounded-full bg-white dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-900/15 dark:border-white/18 text-center text-sm font-semibold"
          />
          <button
            type="submit"
            data-testid="admin-pin-unlock-btn"
            className={`min-h-[40px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            Ochish
          </button>
        </form>
        {pinError && <p className="text-xs font-medium text-rose-500">{pinError}</p>}
      </div>
    );
  }

  return (
    <div
      dir={adminDir}
      data-testid="admin-moderation-workspace"
      className="flex flex-col gap-4"
    >
      {/* Top Bar: 7-Language Switcher + Optional PIN Control */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-white/62 dark:bg-slate-900/52 border border-white/65 dark:border-white/14 p-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <ShieldCheck className={`w-5 h-5 ${palette.textAccentClass} shrink-0`} aria-hidden="true" />
          <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
            {copy.subtitle}
          </p>
        </div>

        <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
          {STUDY_LANGUAGE_TRACKS.map((lang) => (
            <button
              key={lang.code}
              type="button"
              data-testid={`admin-lang-${lang.code}`}
              onClick={() => setOps((prev) => ({ ...prev, languageCode: lang.code }))}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                ops.languageCode === lang.code
                  ? palette.solidBgClass
                  : 'bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100'
              }`}
            >
              {lang.flag} {lang.code}
            </button>
          ))}

          <button
            type="button"
            data-testid="admin-pin-toggle-btn"
            onClick={() =>
              setOps((prev) => {
                const nextPinEnabled = !prev.pinEnabled;
                if (!nextPinEnabled) setIsUnlocked(true);
                return { ...prev, pinEnabled: nextPinEnabled };
              })
            }
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
              ops.pinEnabled
                ? 'bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-400/35'
                : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
            }`}
          >
            {ops.pinEnabled ? <Lock className="w-3 h-3" aria-hidden="true" /> : <Unlock className="w-3 h-3" aria-hidden="true" />}
            <span>PIN: {ops.pinEnabled ? 'On' : 'Off'}</span>
          </button>

          {ops.pinEnabled && (
            <>
              <button
                type="button"
                onClick={() => setShowPinEditor((p) => !p)}
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100 cursor-pointer"
              >
                <KeyRound className="w-3 h-3 inline mr-1" aria-hidden="true" />
                PIN
              </button>
              <button
                type="button"
                onClick={() => setIsUnlocked(false)}
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-200 cursor-pointer"
              >
                Lock
              </button>
            </>
          )}
        </div>
      </div>

      {showPinEditor && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/14 p-3">
          <input
            type="text"
            maxLength={8}
            value={newPinValue}
            onChange={(e) => setNewPinValue(e.target.value)}
            placeholder="Yangi PIN (4-8 belgi)"
            className="min-h-[36px] px-3 rounded-full bg-white dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-900/12 dark:border-white/16 text-xs"
          />
          <button
            type="button"
            onClick={() => {
              if (newPinValue.trim().length < 4) return;
              setOps((prev) => ({ ...prev, pinCode: newPinValue.trim() }));
              setNewPinValue('');
              setShowPinEditor(false);
              notify('Admin PIN yangilandi.');
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            Saqlash
          </button>
        </div>
      )}

      {/* Overview KPI Strip + XP+ Audit Control */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
        <div className="col-span-2 lg:col-span-1 rounded-2xl bg-white/65 dark:bg-slate-900/55 border border-white/65 dark:border-white/14 p-3 flex flex-col justify-between gap-2">
          <div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Total XP+ · Lv.{xpSummary.levelInfo.level}
            </span>
            <p dir="ltr" data-testid="admin-total-xp" className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
              {xpSummary.totalXp.toLocaleString()} XP
            </p>
          </div>
          {onAdjustBonusXp && (
            <div dir="ltr" className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="admin-xp-add-btn"
                onClick={() => onAdjustBonusXp(100, 'Admin audit +100')}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/18 text-emerald-800 dark:text-emerald-200 cursor-pointer"
              >
                <PlusCircle className="w-3 h-3" aria-hidden="true" />
                <span>+100</span>
              </button>
              <button
                type="button"
                data-testid="admin-xp-sub-btn"
                onClick={() => onAdjustBonusXp(-100, 'Admin audit -100')}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-200 cursor-pointer"
              >
                <MinusCircle className="w-3 h-3" aria-hidden="true" />
                <span>-100</span>
              </button>
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white/65 dark:bg-slate-900/55 border border-white/65 dark:border-white/14 p-3">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Custom Mocks & Kontent
          </span>
          <p data-testid="admin-contents-count" className="text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
            {ops.contents.length}
          </p>
          <span className="text-[11px] text-slate-600 dark:text-slate-300">
            {ops.contents.filter((c) => c.status === 'Active').length} active
          </span>
        </div>

        <div className="rounded-2xl bg-white/65 dark:bg-slate-900/55 border border-white/65 dark:border-white/14 p-3">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Moderation Queue
          </span>
          <p dir="ltr" className="text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
            {statusCounts.Pending} Pending · {statusCounts.Flagged} Flagged
          </p>
          <span dir="ltr" className="text-[11px] text-emerald-700 dark:text-emerald-300 block">
            {statusCounts.Approved} Approved · {statusCounts.Rejected} Rejected
          </span>
        </div>

        <div className="rounded-2xl bg-white/65 dark:bg-slate-900/55 border border-white/65 dark:border-white/14 p-3">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Inquiries & Signups
          </span>
          <p dir="ltr" className="text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
            {inquiriesCount}
          </p>
          <span className="text-[11px] text-slate-600 dark:text-slate-300">
            Contact & Delegations
          </span>
        </div>

        <div className="rounded-2xl bg-white/65 dark:bg-slate-900/55 border border-white/65 dark:border-white/14 p-3">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            localStorage Usage
          </span>
          <p dir="ltr" className="text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
            {totalStorageKb} KB
          </p>
          <span className="text-[11px] text-slate-600 dark:text-slate-300">
            Offline-First State
          </span>
        </div>
      </div>

      {adminBanner && (
        <div
          dir="ltr"
          className={`flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl text-xs font-medium ${
            adminBanner.kind === 'err'
              ? 'bg-rose-500/15 text-rose-800 dark:text-rose-200 border border-rose-400/30'
              : 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border border-emerald-400/30'
          }`}
        >
          <span>{adminBanner.text}</span>
          <button
            type="button"
            onClick={() => setAdminBanner(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Workspace Sub-Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/60 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/14">
          <button
            type="button"
            data-testid="admin-tab-crud"
            onClick={() => setActiveTab('crud')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
              activeTab === 'crud'
                ? palette.solidBgClass
                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/8 dark:hover:bg-white/10'
            }`}
          >
            {copy.tabCrud} ({ops.contents.length})
          </button>
          <button
            type="button"
            data-testid="admin-tab-moderation"
            onClick={() => setActiveTab('moderation')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
              activeTab === 'moderation'
                ? palette.solidBgClass
                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/8 dark:hover:bg-white/10'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{copy.tabMod}</span>
            <span className="px-1.5 py-0.2 rounded-full bg-amber-500/25 text-[10px] font-bold">
              {statusCounts.Pending + statusCounts.Flagged}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="admin-export-csv-btn"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/75 dark:bg-slate-900/65 text-slate-800 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            data-testid="admin-export-json-btn"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/75 dark:bg-slate-900/65 text-slate-800 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            onClick={() => setShowImportDrawer((p) => !p)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/75 dark:bg-slate-900/65 text-slate-800 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Import</span>
          </button>
        </div>
      </div>

      {showImportDrawer && (
        <div className="rounded-2xl bg-white/75 dark:bg-slate-900/65 border border-slate-900/12 dark:border-white/16 p-3.5 flex flex-col gap-2">
          <textarea
            rows={3}
            value={importJsonText}
            onChange={(e) => setImportJsonText(e.target.value)}
            placeholder='{"contents":[...],"moderationQueue":[...]}'
            className="w-full rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 p-2.5 text-xs font-mono"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowImportDrawer(false)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              Bekor
            </button>
            <button
              type="button"
              onClick={handleApplyJsonImport}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              JSON tiklash
            </button>
          </div>
        </div>
      )}

      {/* TAB 1: CONTENT, CUSTOM MOCK & INQUIRY CRUD */}
      {activeTab === 'crud' && (
        <div className="rounded-[22px] bg-white/62 dark:bg-slate-900/52 border border-white/65 dark:border-white/14 p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1">
              {(['All', ...ADMIN_CONTENT_TYPES] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setContentTypeFilter(t)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                    contentTypeFilter === t
                      ? palette.solidBgClass
                      : 'bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  type="search"
                  value={contentSearch}
                  onChange={(e) => setContentSearch(e.target.value)}
                  placeholder="Kontent qidirish..."
                  className="w-full min-h-[36px] pl-8 pr-3 rounded-full bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/16 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
              <button
                type="button"
                data-testid="admin-new-content-btn"
                onClick={() => {
                  if (showContentForm) resetContentForm();
                  else setShowContentForm(true);
                }}
                className={`inline-flex items-center gap-1 min-h-[36px] px-3.5 rounded-full text-xs font-semibold cursor-pointer shrink-0 ${palette.solidBgClass}`}
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showContentForm ? 'Yopish' : 'Yangi'}</span>
              </button>
            </div>
          </div>

          {showContentForm && (
            <form
              onSubmit={handleSubmitContent}
              data-testid="admin-content-form"
              className="rounded-2xl bg-white/80 dark:bg-slate-950/55 border border-sky-400/25 p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
            >
              <select
                aria-label="Kontent turi"
                value={formType}
                onChange={(e) => setFormType(e.target.value as AdminContentType)}
                className="min-h-[38px] px-3 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs font-semibold"
              >
                {ADMIN_CONTENT_TYPES.map((t) => (
                  <option key={t} value={t} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                    {t}
                  </option>
                ))}
              </select>

              <input
                type="text"
                required
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="Sarlavha (masalan: SAT Mock #1001)"
                data-testid="admin-content-title-input"
                className="sm:col-span-2 min-h-[38px] px-3 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs"
              />

              <select
                aria-label="Til"
                value={formLang}
                onChange={(e) => setFormLang(e.target.value as StudyLanguageCode)}
                className="min-h-[38px] px-3 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs font-semibold"
              >
                {STUDY_LANGUAGE_TRACKS.map((l) => (
                  <option key={l.code} value={l.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                    {l.flag} {l.code} · {l.labelUz}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={formTrack}
                onChange={(e) => setFormTrack(e.target.value)}
                placeholder="Yo‘nalish (IELTS / SAT / CEFR)"
                className="min-h-[38px] px-3 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs"
              />

              <select
                aria-label="Holat"
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as 'Active' | 'Draft' | 'Archived')}
                className="min-h-[38px] px-3 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs font-semibold"
              >
                <option value="Active" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Active</option>
                <option value="Draft" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Draft</option>
                <option value="Archived" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Archived</option>
              </select>

              <input
                type="text"
                value={formSummary}
                onChange={(e) => setFormSummary(e.target.value)}
                placeholder="Qisqacha izoh..."
                className="sm:col-span-2 min-h-[38px] px-3 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs"
              />

              <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={resetContentForm}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100 cursor-pointer"
                >
                  Bekor
                </button>
                <button
                  type="submit"
                  data-testid="admin-content-submit-btn"
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                >
                  {editingContentId ? 'Yangilash' : 'Qo‘shish'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {filteredContents.map((item) => (
              <div
                key={item.id}
                dir={resolveAdminDirection(item.languageCode, item.title)}
                data-testid={`admin-content-card-${item.id}`}
                className="rounded-2xl bg-white/75 dark:bg-slate-950/45 border border-slate-900/8 dark:border-white/12 p-3.5 flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${palette.softBgClass} ${palette.textAccentClass}`}>
                        {item.type}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                        {item.languageCode} · {item.track}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        {item.status}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      {item.summary}
                    </p>
                  </div>
                </div>

                <div dir="ltr" className="flex items-center justify-between gap-2 border-t border-slate-900/8 dark:border-white/10 pt-2">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {item.updatedAt}
                  </span>

                  {confirmDeleteContentId === item.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDeleteContent(item.id)}
                        className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-600 text-white cursor-pointer"
                      >
                        Tasdiqlash
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteContentId(null)}
                        className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100 cursor-pointer"
                      >
                        Yo‘q
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStartEditContent(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" aria-hidden="true" />
                        <span>Tahrirlash</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteContentId(item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-500/14 text-rose-700 dark:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                        <span>O‘chirish</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: BUILT-IN MODERATION MODULE */}
      {activeTab === 'moderation' && (
        <div className="flex flex-col gap-3">
          <div className="rounded-[22px] bg-white/62 dark:bg-slate-900/52 border border-white/65 dark:border-white/14 p-4 flex flex-col gap-3">
            {/* Filters & Run Check */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {(['All', 'Pending', 'Flagged', 'Approved', 'Rejected'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    data-testid={`mod-filter-status-${st}`}
                    onClick={() => setModStatusFilter(st)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                      modStatusFilter === st
                        ? palette.solidBgClass
                        : 'bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    {st}
                    {st !== 'All' ? ` (${statusCounts[st]})` : ` (${ops.moderationQueue.length})`}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Moderation Category Filter"
                  value={modCategoryFilter}
                  onChange={(e) =>
                    setModCategoryFilter(e.target.value as ModerationCategory | 'All')
                  }
                  className="min-h-[36px] px-3 rounded-full bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs font-semibold"
                >
                  <option value="All" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                    All Categories
                  </option>
                  {MODERATION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      {cat}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  data-testid="moderation-run-check-btn"
                  onClick={handleRunAutoFlag}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-800 dark:text-amber-200 border border-amber-400/35 cursor-pointer"
                >
                  <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.runCheck}</span>
                </button>
              </div>
            </div>

            <div dir="ltr" className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  type="search"
                  value={modSearch}
                  onChange={(e) => setModSearch(e.target.value)}
                  placeholder="Muallif, sarlavha yoki matn bo‘yicha qidirish..."
                  data-testid="moderation-search-input"
                  className="w-full min-h-[36px] pl-8 pr-3 rounded-full bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/16 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              {selectedModIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {selectedModIds.length} tanlangan:
                  </span>
                  <button
                    type="button"
                    data-testid="mod-bulk-approve-btn"
                    onClick={() => handleBulkAction('approve')}
                    className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 cursor-pointer"
                  >
                    Bulk Approve
                  </button>
                  <button
                    type="button"
                    data-testid="mod-bulk-reject-btn"
                    onClick={() => handleBulkAction('reject')}
                    className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-800 dark:text-amber-200 cursor-pointer"
                  >
                    Bulk Reject
                  </button>
                  {confirmBulkDelete ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleBulkAction('delete')}
                        className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-600 text-white cursor-pointer"
                      >
                        Tasdiqlash Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmBulkDelete(false)}
                        className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100 cursor-pointer"
                      >
                        Bekor
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmBulkDelete(true)}
                      className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/18 text-rose-700 dark:text-rose-200 cursor-pointer"
                    >
                      Bulk Delete
                    </button>
                  )}
                </div>
              )}
            </div>

            {editingModItem && (
              <form
                onSubmit={handleSaveModEdit}
                className="rounded-2xl bg-white/85 dark:bg-slate-950/70 border border-sky-400/35 p-3.5 flex flex-col gap-2"
              >
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  Moderatsiya yozuvini tahrirlash ({editingModItem.author})
                </span>
                <input
                  type="text"
                  value={editingModItem.title}
                  onChange={(e) =>
                    setEditingModItem((prev) => (prev ? { ...prev, title: e.target.value } : null))
                  }
                  className="min-h-[36px] px-3 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-900/12 dark:border-white/16 text-xs"
                />
                <textarea
                  rows={2}
                  value={editingModItem.content}
                  onChange={(e) =>
                    setEditingModItem((prev) => (prev ? { ...prev, content: e.target.value } : null))
                  }
                  className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-900/12 dark:border-white/16 text-xs"
                />
                <input
                  type="text"
                  value={editingModItem.moderatorNote}
                  onChange={(e) =>
                    setEditingModItem((prev) =>
                      prev ? { ...prev, moderatorNote: e.target.value } : null,
                    )
                  }
                  placeholder="Moderator izohi..."
                  className="min-h-[34px] px-3 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-900/12 dark:border-white/16 text-xs"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingModItem(null)}
                    className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100 cursor-pointer"
                  >
                    Bekor
                  </button>
                  <button
                    type="submit"
                    className={`px-3.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                  >
                    Saqlash
                  </button>
                </div>
              </form>
            )}

            {/* Queue Items */}
            <div className="flex flex-col gap-2.5">
              {filteredModQueue.map((item) => {
                const isSelected = selectedModIds.includes(item.id);
                const statusBadgeCls =
                  item.status === 'Approved'
                    ? 'bg-emerald-500/18 text-emerald-800 dark:text-emerald-200'
                    : item.status === 'Flagged'
                      ? 'bg-amber-500/22 text-amber-900 dark:text-amber-200'
                      : item.status === 'Rejected'
                        ? 'bg-rose-500/18 text-rose-800 dark:text-rose-200'
                        : 'bg-sky-500/18 text-sky-800 dark:text-sky-200';

                return (
                  <div
                    key={item.id}
                    data-testid={`mod-item-${item.id}`}
                    className="rounded-2xl bg-white/75 dark:bg-slate-950/45 border border-slate-900/8 dark:border-white/12 p-3.5 flex flex-col gap-2"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          aria-label={`Select ${item.title}`}
                          data-testid={`mod-select-${item.id}`}
                          onChange={() =>
                            setSelectedModIds((prev) =>
                              prev.includes(item.id)
                                ? prev.filter((x) => x !== item.id)
                                : [...prev, item.id],
                            )
                          }
                          className="mt-1 accent-sky-500 cursor-pointer shrink-0"
                        />
                        <div
                          dir={resolveAdminDirection(item.languageCode, item.title)}
                          className="min-w-0 flex-1"
                        >
                          <div dir="ltr" className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span
                              data-testid={`mod-status-${item.id}`}
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusBadgeCls}`}
                            >
                              {item.status}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                              {item.category}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                              {item.languageCode} · {item.author}
                            </span>
                            {item.xpAwarded && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                +15 XP
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            {item.title}
                          </h3>
                          <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                            {item.content}
                          </p>
                          {item.flagReasons.length > 0 && (
                            <div dir="ltr" className="flex flex-wrap gap-1 mt-1.5">
                              {item.flagReasons.map((reason) => (
                                <span
                                  key={reason}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-900 dark:text-amber-200"
                                >
                                  <AlertTriangle className="w-2.5 h-2.5" aria-hidden="true" />
                                  {reason}
                                </span>
                              ))}
                            </div>
                          )}
                          {item.moderatorNote && (
                            <p dir="ltr" className="text-[11px] italic text-slate-500 dark:text-slate-400 mt-1">
                              Izoh: {item.moderatorNote}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div dir="ltr" className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/8 dark:border-white/10 pt-2">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {item.createdAt}
                      </span>

                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          data-testid={`mod-approve-${item.id}`}
                          onClick={() => handleModAction(item, 'Approved', 'Approve')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/18 hover:bg-emerald-500/28 text-emerald-800 dark:text-emerald-200 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleModAction(item, 'Rejected', 'Reject')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-500/14 hover:bg-rose-500/24 text-rose-700 dark:text-rose-200 cursor-pointer"
                        >
                          <XCircle className="w-3 h-3" aria-hidden="true" />
                          <span>Reject</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleModAction(item, 'Flagged', 'Flag')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/18 hover:bg-amber-500/28 text-amber-800 dark:text-amber-200 cursor-pointer"
                        >
                          <Flag className="w-3 h-3" aria-hidden="true" />
                          <span>Flag</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingModItem({ ...item })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" aria-hidden="true" />
                          <span>Edit</span>
                        </button>

                        {confirmDeleteModId === item.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleDeleteModItem(item)}
                              className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-600 text-white cursor-pointer"
                            >
                              Tasdiqlash
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteModId(null)}
                              className="px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100 cursor-pointer"
                            >
                              Yo‘q
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteModId(item.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/8 dark:bg-white/10 text-rose-600 dark:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Moderation Audit Log */}
          <div
            data-testid="moderation-audit-log"
            className="rounded-[22px] bg-white/62 dark:bg-slate-900/52 border border-white/65 dark:border-white/14 p-4 flex flex-col gap-2"
          >
            <div className="flex items-center gap-2">
              <History className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
              <h3 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                Moderation Audit Log ({ops.auditLog.length})
              </h3>
            </div>
            <div className="max-h-[160px] overflow-y-auto flex flex-col gap-1.5 pr-1">
              {ops.auditLog.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-white/75 dark:bg-slate-950/45 border border-slate-900/8 dark:border-white/10 text-[11px]"
                >
                  <span className="text-slate-800 dark:text-slate-100">
                    <strong className="font-semibold">{entry.action}</strong> · {entry.itemTitle}{' '}
                    <span className="text-slate-500 dark:text-slate-400">({entry.note})</span>
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {entry.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
