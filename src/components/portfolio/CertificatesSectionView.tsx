import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  Lock,
  Plus,
  Printer,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  STUDY_LANGUAGE_TRACKS,
  getStudyLanguageMeta,
  resolveTextDirection,
  type StudyLanguageCode,
} from '../../utils/communityExperienceEngine';
import type { Locale } from '../../utils/i18n';
import {
  CERTIFICATE_HOLDER_NAME_KEY,
  filterExtendedCertificates,
  generateCertificateCode,
  validateCertificateImageSize,
} from '../../utils/languageTrackData';
import type { AboutProfile } from '../../utils/portfolioEngine';
import { getAccentPalette, type AccentColorId, type SectionId } from '../../utils/sections';
import {
  buildCertificatePrintHtml,
  syncCertificatesWithAboutScores,
  type CertificateCategory,
  type CertificateItem,
  type CertificateSourceType,
  type CertificateUnlockStatus,
} from '../../utils/showcaseEngine';
import { isSafeHttpsUrl } from '../../utils/upgradeEngine';

interface CertificatesSectionViewProps {
  locale: Locale;
  accentColor: AccentColorId;
  aboutProfile: AboutProfile;
  certificates: readonly CertificateItem[];
  onAddCertificate: (cert: CertificateItem) => void;
  onUpdateCertificate?: (cert: CertificateItem) => void;
  onDeleteCertificate: (id: string) => void;
  onNavigateSection: (id: SectionId) => void;
  onEarnXp?: (amount: number, reason: string) => void;
  onNotifyBanner?: (message: string) => void;
}

const CATEGORY_LABELS: Record<'all' | CertificateCategory, string> = {
  all: 'Barchasi',
  exam: 'Exam',
  course: 'Course',
  contest: 'Contest',
  leadership: 'Leadership',
};

const INTERNATIONAL_EXAM_PRESETS = [
  'IELTS Academic',
  'CEFR',
  'TOEFL iBT',
  'HSK',
  'DELF / DALF',
  'TÖMER / YDS',
  'ТРКИ / TORFL',
  'National Certificate',
] as const;

function triggerCertificateDownload(cert: CertificateItem, holderName: string) {
  const html = buildCertificatePrintHtml(cert, holderName);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const slug = cert.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  a.download = `${slug || 'certificate'}-pdf-ready.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function CertificatesSectionView({
  accentColor,
  aboutProfile,
  certificates,
  onAddCertificate,
  onUpdateCertificate,
  onDeleteCertificate,
  onNavigateSection,
  onEarnXp,
  onNotifyBanner,
}: CertificatesSectionViewProps) {
  const palette = getAccentPalette(accentColor);
  const [categoryFilter, setCategoryFilter] = useState<'all' | CertificateCategory>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | CertificateSourceType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | CertificateUnlockStatus>('all');
  const [languageFilter, setLanguageFilter] = useState<'all' | StudyLanguageCode>('all');
  const [viewingCert, setViewingCert] = useState<CertificateItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [holderName, setHolderName] = useState<string>(() => {
    try {
      return localStorage.getItem(CERTIFICATE_HOLDER_NAME_KEY) || aboutProfile.fullName;
    } catch {
      return aboutProfile.fullName;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CERTIFICATE_HOLDER_NAME_KEY, holderName);
    } catch {
      // ignore storage error
    }
  }, [holderName]);

  // Add / Edit Certificate Form
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [sourceTypeInput, setSourceTypeInput] = useState<CertificateSourceType>('international');
  const [languageInput, setLanguageInput] = useState<StudyLanguageCode>('EN');
  const [titleInput, setTitleInput] = useState('');
  const [issuerInput, setIssuerInput] = useState('');
  const [issueDateInput, setIssueDateInput] = useState(new Date().toISOString().slice(0, 10));
  const [categoryInput, setCategoryInput] = useState<CertificateCategory>('exam');
  const [scoreInput, setScoreInput] = useState('');
  const [credentialInput, setCredentialInput] = useState('');
  const [expiryInput, setExpiryInput] = useState('2028-12-01');
  const [noExpiryInput, setNoExpiryInput] = useState(false);
  const [verifyUrlInput, setVerifyUrlInput] = useState('');
  const [summaryInput, setSummaryInput] = useState('');
  const [uploadedImageInput, setUploadedImageInput] = useState<string | undefined>(undefined);
  const [featuredInput, setFeaturedInput] = useState(true);
  const [formError, setFormError] = useState('');

  const syncedCerts = useMemo(
    () => syncCertificatesWithAboutScores(certificates, aboutProfile),
    [certificates, aboutProfile],
  );

  const filteredCerts = useMemo(
    () =>
      filterExtendedCertificates(syncedCerts, {
        category: categoryFilter,
        source: sourceFilter,
        status: statusFilter,
        language: languageFilter,
      }),
    [syncedCerts, categoryFilter, sourceFilter, statusFilter, languageFilter],
  );

  const earnedCount = syncedCerts.filter((c) => (c.status ?? 'earned') === 'earned').length;
  const intlCount = syncedCerts.filter((c) => (c.sourceType ?? 'app') === 'international').length;

  const openCreateModal = () => {
    setEditingCertId(null);
    setSourceTypeInput('international');
    setLanguageInput('EN');
    setTitleInput('');
    setIssuerInput('');
    setScoreInput('');
    setCredentialInput(generateCertificateCode('CERT'));
    setIssueDateInput(new Date().toISOString().slice(0, 10));
    setExpiryInput('2028-12-01');
    setNoExpiryInput(false);
    setVerifyUrlInput('');
    setSummaryInput('');
    setUploadedImageInput(undefined);
    setFeaturedInput(true);
    setFormError('');
    setIsAddOpen(true);
  };

  const openEditModal = (cert: CertificateItem) => {
    setEditingCertId(cert.id);
    setSourceTypeInput(cert.sourceType ?? 'international');
    setLanguageInput(cert.languageCode ?? 'EN');
    setTitleInput(cert.title);
    setIssuerInput(cert.issuer);
    setCategoryInput(cert.category);
    setScoreInput(cert.scoreOrLevel);
    setCredentialInput(cert.credentialId || generateCertificateCode('CERT'));
    setIssueDateInput(cert.issueDate || `${cert.year}-01-01`);
    setExpiryInput(cert.expiryDate && cert.expiryDate !== 'Muddatsiz' ? cert.expiryDate : '2028-12-01');
    setNoExpiryInput(Boolean(cert.noExpiry || cert.expiryDate === 'Muddatsiz'));
    setVerifyUrlInput(cert.verifyUrl || '');
    setSummaryInput(cert.summary);
    setUploadedImageInput(cert.uploadedImageDataUrl);
    setFeaturedInput(cert.featured);
    setFormError('');
    setIsAddOpen(true);
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeCheck = validateCertificateImageSize(file.size);
    if (!sizeCheck.ok) {
      setFormError(sizeCheck.error || 'Rasm hajmi juda katta.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedImageInput(reader.result);
        setFormError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCopyId = async (idText: string) => {
    try {
      await navigator.clipboard.writeText(idText);
    } catch {
      // ignore clipboard fallback
    }
    setCopiedId(idText);
    window.setTimeout(() => setCopiedId((prev) => (prev === idText ? null : prev)), 1800);
  };

  const handleClaimAchievement = (cert: CertificateItem) => {
    const updated: CertificateItem = {
      ...cert,
      status: 'earned',
      progressPercent: 100,
      issueDate: new Date().toISOString().slice(0, 10),
      recipientName: holderName,
    };
    onUpdateCertificate?.(updated);
    onEarnXp?.(cert.xpReward ?? 120, `Certificate claimed: ${cert.title}`);
    onNotifyBanner?.(`Tabriklaymiz! "${cert.title}" sertifikati ochildi (+${cert.xpReward ?? 120} XP)`);
  };

  const handleSubmitForm = (e: FormEvent) => {
    e.preventDefault();
    if (titleInput.trim().length < 3 || issuerInput.trim().length < 2 || scoreInput.trim().length < 1) {
      setFormError('Sertifikat nomi, beruvchi tashkilot va daraja/ballni kiriting.');
      return;
    }
    const cleanVerify = verifyUrlInput.trim();
    if (cleanVerify && !isSafeHttpsUrl(cleanVerify)) {
      setFormError('Verify havolasi https:// bilan boshlanishi kerak.');
      return;
    }
    setFormError('');
    const parsedYear = Number.parseInt(issueDateInput.slice(0, 4), 10) || new Date().getFullYear();
    const existing = editingCertId ? certificates.find((c) => c.id === editingCertId) : undefined;

    const payload: CertificateItem = {
      id: editingCertId || `cert-${Date.now()}`,
      title: titleInput.trim(),
      issuer: issuerInput.trim(),
      year: parsedYear,
      category: categoryInput,
      credentialId: credentialInput.trim() || generateCertificateCode('CERT'),
      scoreOrLevel: scoreInput.trim(),
      issueDate: issueDateInput || `${parsedYear}-01-01`,
      noExpiry: noExpiryInput,
      expiryDate: noExpiryInput ? 'Muddatsiz' : expiryInput.trim() || 'Muddatsiz',
      verifyUrl: cleanVerify || undefined,
      previewImageUrl:
        uploadedImageInput ||
        existing?.previewImageUrl ||
        '/src/assets/images/gallery_titanium_studio_1796479352263.jpg',
      uploadedImageDataUrl: uploadedImageInput,
      featured: featuredInput,
      summary: summaryInput.trim() || `${issuerInput.trim()} tomonidan berilgan rasmiy hujjat.`,
      sourceType: sourceTypeInput,
      languageCode: languageInput,
      status: existing?.status ?? 'earned',
      progressPercent: existing?.progressPercent ?? 100,
      xpReward: existing?.xpReward ?? (sourceTypeInput === 'international' ? 150 : 120),
      recipientName: holderName,
    };

    if (editingCertId && onUpdateCertificate) {
      onUpdateCertificate(payload);
    } else {
      onAddCertificate(payload);
    }

    setIsAddOpen(false);
    setEditingCertId(null);
  };

  const renderCard = (cert: CertificateItem) => {
    const langCode = cert.languageCode ?? 'EN';
    const langMeta = getStudyLanguageMeta(langCode);
    const sourceType = cert.sourceType ?? 'app';
    const status = cert.status ?? 'earned';
    const progress = cert.progressPercent ?? (status === 'earned' ? 100 : 75);
    const dir = resolveTextDirection(langCode, `${cert.title} ${cert.summary}`);

    return (
      <article
        key={cert.id}
        data-testid={`certificate-card-${cert.id}`}
        dir={dir}
        className="animate-glass-in rounded-[22px] bg-white/58 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 sm:p-5 flex flex-col justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5"
      >
        <div className="flex flex-col gap-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                <span>
                  {langMeta.flag} {langCode}
                </span>
                <span aria-hidden="true"> · </span>
                <span>{sourceType === 'international' ? 'Xalqaro sertifikat' : 'App Achievement'}</span>
                <span aria-hidden="true"> · </span>
                <span>{cert.issuer}</span>
                <span aria-hidden="true"> · </span>
                <span>{cert.issueDate || cert.year}</span>
              </p>
              <h3 className="mt-1 text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-snug">
                {cert.title}
              </h3>
            </div>
            <span className={`shrink-0 text-xs sm:text-sm font-semibold tabular-nums ${palette.textAccentClass}`}>
              {cert.scoreOrLevel}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {cert.summary}
          </p>

          {/* Progress toward unlock when In Progress */}
          {status === 'in-progress' && (
            <div className="flex items-center gap-2.5">
              <div className="flex-1 h-2 rounded-full bg-slate-900/10 dark:bg-white/12 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-[width] duration-300 ${palette.solidBgClass}`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                {progress}%
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300 tabular-nums pt-1 border-t border-slate-900/8 dark:border-white/10">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span>{cert.recipientName || holderName}</span>
              {cert.credentialId && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => handleCopyId(cert.credentialId!)}
                    className="inline-flex items-center gap-1 hover:text-sky-500 cursor-pointer"
                  >
                    <span>ID: {cert.credentialId}</span>
                    {copiedId === cert.credentialId ? (
                      <Check className="w-3 h-3 text-emerald-500" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3 h-3 opacity-70" aria-hidden="true" />
                    )}
                  </button>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>Muddat: {cert.noExpiry ? 'Muddatsiz' : cert.expiryDate || 'Muddatsiz'}</span>
            </div>

            <span
              className={`font-semibold ${
                status === 'earned'
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-amber-700 dark:text-amber-300'
              }`}
            >
              {status === 'earned' ? 'Earned ✓' : `In Progress · +${cert.xpReward ?? 120} XP`}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setViewingCert(cert)}
              data-testid={`cert-view-${cert.id}`}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${palette.softBgClass} ${palette.textAccentClass}`}
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ko‘rish</span>
            </button>

            <button
              type="button"
              onClick={() => triggerCertificateDownload(cert, cert.recipientName || holderName)}
              data-testid={`cert-download-${cert.id}`}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-xs font-medium bg-slate-900/8 dark:bg-white/10 hover:bg-slate-900/12 dark:hover:bg-white/15 text-slate-800 dark:text-white cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PDF Yuklash</span>
            </button>

            {status === 'in-progress' && onUpdateCertificate && (
              <button
                type="button"
                onClick={() => handleClaimAchievement(cert)}
                data-testid={`cert-claim-${cert.id}`}
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Claim (+{cert.xpReward ?? 120} XP)</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1">
            {cert.verifyUrl && isSafeHttpsUrl(cert.verifyUrl) && (
              <a
                href={cert.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 min-h-[38px] px-2.5 rounded-full text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:underline"
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Verify</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            )}
            {onUpdateCertificate && (
              <button
                type="button"
                onClick={() => openEditModal(cert)}
                data-testid={`cert-edit-${cert.id}`}
                aria-label={`${cert.title} tahrirlash`}
                className="inline-flex items-center justify-center min-h-[38px] min-w-[38px] rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-900/10 dark:hover:bg-white/12 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onDeleteCertificate(cert.id)}
              data-testid={`cert-delete-${cert.id}`}
              aria-label={`${cert.title} o‘chirish`}
              className="inline-flex items-center justify-center min-h-[38px] min-w-[38px] rounded-full text-rose-600 dark:text-rose-300 hover:bg-rose-500/12 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div data-testid="section-certificates-content" className="animate-glass-in flex flex-col gap-5">
      {/* Header + Holder Name + About Score Sync */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3.5">
        <div className="flex items-start gap-2.5">
          <Award className={`w-6 h-6 mt-0.5 shrink-0 ${palette.textAccentClass}`} aria-hidden="true" />
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              Sertifikatlar va Xalqaro Natijalar
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
              {syncedCerts.length} ta hujjat · {earnedCount} Earned · {intlCount} Xalqaro · IELTS{' '}
              {aboutProfile.ieltsScore.toFixed(1)} · SAT {aboutProfile.satScore} ·{' '}
              <button
                type="button"
                onClick={() => onNavigateSection('about')}
                className={`underline font-medium cursor-pointer ${palette.textAccentClass}`}
              >
                About bilan sinxron
              </button>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            aria-label="Sertifikat egasining ismi"
            value={holderName}
            onChange={(e) => setHolderName(e.target.value)}
            placeholder="Sertifikatdagi ismingiz..."
            data-testid="cert-holder-name-input"
            className="min-h-[38px] w-44 rounded-full bg-white/75 dark:bg-slate-900/75 border border-slate-900/12 dark:border-white/15 px-3.5 text-xs font-medium text-slate-900 dark:text-white"
          />

          <button
            type="button"
            onClick={() => (isAddOpen ? setIsAddOpen(false) : openCreateModal())}
            data-testid="cert-add-toggle"
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Xalqaro / Yangi Qo‘shish</span>
          </button>
        </div>
      </div>

      {/* Filters: Source, Status, Category, and 7 Languages */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Source Filter */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-slate-900/6 dark:bg-white/10">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'app', label: 'App Certificates' },
                { id: 'international', label: 'International Certificates' },
              ] as const
            ).map((src) => (
              <button
                key={src.id}
                type="button"
                onClick={() => setSourceFilter(src.id)}
                data-testid={`cert-source-${src.id}`}
                className={`min-h-[32px] px-3 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                  sourceFilter === src.id
                    ? palette.solidBgClass
                    : 'text-slate-700 dark:text-white/75'
                }`}
              >
                {src.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Status Filter */}
            <div className="flex items-center gap-1 p-1 rounded-full bg-slate-900/6 dark:bg-white/10">
              {(
                [
                  { id: 'all', label: 'Hammasi' },
                  { id: 'earned', label: 'Earned' },
                  { id: 'in-progress', label: 'In Progress' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatusFilter(st.id)}
                  data-testid={`cert-status-${st.id}`}
                  className={`min-h-[30px] px-2.5 rounded-full text-xs font-medium cursor-pointer ${
                    statusFilter === st.id
                      ? palette.solidBgClass
                      : 'text-slate-700 dark:text-white/75'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {/* Existing Category Tablist */}
            <div
              role="tablist"
              aria-label="Sertifikat filtrlari"
              className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-slate-900/6 dark:bg-white/10"
            >
              {(['all', 'exam', 'course', 'contest', 'leadership'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={categoryFilter === k}
                  onClick={() => setCategoryFilter(k)}
                  data-testid={`cert-filter-${k}`}
                  className={`min-h-[30px] px-2.5 rounded-full text-xs font-medium cursor-pointer ${
                    categoryFilter === k
                      ? palette.solidBgClass
                      : 'text-slate-700 dark:text-white/75 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {CATEGORY_LABELS[k]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 7-Language Filter Row */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setLanguageFilter('all')}
            data-testid="cert-lang-filter-all"
            className={`min-h-[32px] px-3 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              languageFilter === 'all'
                ? palette.solidBgClass
                : 'bg-white/55 dark:bg-white/8 text-slate-700 dark:text-slate-200'
            }`}
          >
            Barcha tillar ({syncedCerts.length})
          </button>
          {STUDY_LANGUAGE_TRACKS.map((tr) => (
            <button
              key={tr.code}
              type="button"
              onClick={() => setLanguageFilter(tr.code)}
              data-testid={`cert-lang-filter-${tr.code}`}
              className={`inline-flex items-center gap-1 min-h-[32px] px-3 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                languageFilter === tr.code
                  ? palette.solidBgClass
                  : 'bg-white/55 dark:bg-white/8 text-slate-700 dark:text-slate-200'
              }`}
            >
              <span>{tr.flag}</span>
              <span>{tr.code}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Add / Edit Certificate Form */}
      {isAddOpen && (
        <form
          onSubmit={handleSubmitForm}
          data-testid="cert-add-form"
          className="animate-glass-in rounded-[22px] bg-white/75 dark:bg-slate-900/75 border border-white/65 dark:border-white/15 p-4 sm:p-5 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {editingCertId
                ? 'Sertifikatni Tahrirlash'
                : 'Xalqaro yoki Shaxsiy Sertifikat Qo‘shish'}
            </h2>
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              aria-label="Formani yopish"
              className="p-1.5 rounded-full text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Preset chips for quick International Exam selection */}
          <div className="flex flex-wrap gap-1.5">
            {INTERNATIONAL_EXAM_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setTitleInput(preset)}
                className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-sky-500/20 cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Sertifikat nomi (masalan: IELTS Academic) *"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              data-testid="cert-input-title"
              className="min-h-[40px] px-3 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              placeholder="Beruvchi tashkilot (British Council, ETS...) *"
              value={issuerInput}
              onChange={(e) => setIssuerInput(e.target.value)}
              data-testid="cert-input-issuer"
              className="min-h-[40px] px-3 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              placeholder="Ball / Daraja (Band 7.5, C1, HSK 4) *"
              value={scoreInput}
              onChange={(e) => setScoreInput(e.target.value)}
              data-testid="cert-input-score"
              className="min-h-[40px] px-3 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />

            <select
              value={languageInput}
              onChange={(e) => setLanguageInput(e.target.value as StudyLanguageCode)}
              aria-label="Til"
              data-testid="cert-input-language"
              className="min-h-[40px] px-3 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              {STUDY_LANGUAGE_TRACKS.map((tr) => (
                <option key={tr.code} value={tr.code}>
                  {tr.flag} {tr.fullLabelUz}
                </option>
              ))}
            </select>

            <select
              value={sourceTypeInput}
              onChange={(e) => setSourceTypeInput(e.target.value as CertificateSourceType)}
              aria-label="Sertifikat turi"
              className="min-h-[40px] px-3 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              <option value="international">International / Rasmiy Sertifikat</option>
              <option value="app">App Achievement Sertifikati</option>
            </select>

            <select
              value={categoryInput}
              onChange={(e) => setCategoryInput(e.target.value as CertificateCategory)}
              aria-label="Sertifikat kategoriyasi"
              className="min-h-[40px] px-3 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              <option value="exam">Exam</option>
              <option value="course">Course</option>
              <option value="contest">Contest</option>
              <option value="leadership">Leadership</option>
            </select>

            <input
              type="date"
              aria-label="Berilgan sana"
              value={issueDateInput}
              onChange={(e) => setIssueDateInput(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="date"
              aria-label="Amal qilish muddati"
              disabled={noExpiryInput}
              value={expiryInput}
              onChange={(e) => setExpiryInput(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white disabled:opacity-45"
            />
            <label className="inline-flex items-center gap-2 text-xs text-slate-800 dark:text-slate-200 px-1 cursor-pointer">
              <input
                type="checkbox"
                checked={noExpiryInput}
                onChange={(e) => setNoExpiryInput(e.target.checked)}
              />
              <span>Muddatsiz (Lifetime)</span>
            </label>

            <input
              type="text"
              placeholder="Sertifikat / TRF raqami"
              value={credentialInput}
              onChange={(e) => setCredentialInput(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="url"
              placeholder="Verify URL (https://...)"
              value={verifyUrlInput}
              onChange={(e) => setVerifyUrlInput(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <label className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-slate-900/8 dark:bg-white/10 text-xs font-medium text-slate-800 dark:text-white cursor-pointer">
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{uploadedImageInput ? 'Rasm yuklandi ✓' : 'Sertifikat rasmi yuklash'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>
          </div>

          <input
            type="text"
            dir={languageInput === 'SA' ? 'rtl' : 'ltr'}
            placeholder="Qisqa izoh (ko‘nikma yoki natija)"
            value={summaryInput}
            onChange={(e) => setSummaryInput(e.target.value)}
            className="min-h-[40px] px-3 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs text-slate-800 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={featuredInput}
                onChange={(e) => setFeaturedInput(e.target.checked)}
              />
              <span>Muhim natija sifatida ko‘rsatish</span>
            </label>

            <button
              type="submit"
              data-testid="cert-submit-btn"
              className={`min-h-[38px] px-5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              {editingCertId ? 'Yangilash' : 'Saqlash'}
            </button>
          </div>

          {formError && (
            <p role="alert" className="text-xs text-rose-600 dark:text-rose-300">
              {formError}
            </p>
          )}
        </form>
      )}

      {/* Certificates Grid */}
      {filteredCerts.length === 0 ? (
        <div className="rounded-[22px] bg-white/45 dark:bg-white/6 p-6 text-center text-xs text-slate-600 dark:text-slate-300">
          Tanlangan filtrlar bo‘yicha sertifikat topilmadi.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredCerts.map(renderCard)}
        </div>
      )}

      {/* Portal-mounted Full-Viewport Certificate Viewer Modal */}
      {viewingCert &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={viewingCert.title}
            data-testid="certificate-viewer-modal"
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl"
          >
            <div
              dir={resolveTextDirection(viewingCert.languageCode, viewingCert.title)}
              className="w-full max-w-2xl rounded-[28px] bg-white dark:bg-slate-900 border border-white/25 overflow-hidden shadow-2xl"
            >
              <div className="relative h-52 sm:h-64 bg-slate-950">
                <img
                  src={viewingCert.uploadedImageDataUrl || viewingCert.previewImageUrl}
                  alt={viewingCert.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-transparent p-5 flex flex-col justify-end">
                  <p className="text-xs text-sky-300 font-medium tabular-nums">
                    {viewingCert.issuer} · {viewingCert.issueDate || viewingCert.year} ·{' '}
                    {viewingCert.recipientName || holderName}
                  </p>
                  <h2 className="text-xl font-semibold text-white mt-0.5">{viewingCert.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingCert(null)}
                  aria-label="Yopish"
                  data-testid="cert-modal-close"
                  className="absolute top-3 right-3 inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full bg-black/60 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="p-5 flex flex-col gap-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-900/5 dark:bg-white/6 p-3">
                    <p className="text-slate-500 dark:text-slate-400">Daraja / Ball</p>
                    <p className="font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                      {viewingCert.scoreOrLevel}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-900/5 dark:bg-white/6 p-3">
                    <p className="text-slate-500 dark:text-slate-400">Sertifikat ID</p>
                    <button
                      type="button"
                      onClick={() => handleCopyId(viewingCert.credentialId || 'CERT-VERIFIED')}
                      className="inline-flex items-center gap-1 font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums cursor-pointer"
                    >
                      <span>{viewingCert.credentialId || 'Tasdiqlangan'}</span>
                      <Copy className="w-3 h-3 opacity-70" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="rounded-xl bg-slate-900/5 dark:bg-white/6 p-3 col-span-2 sm:col-span-1">
                    <p className="text-slate-500 dark:text-slate-400">Amal qilish muddati</p>
                    <p className="font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                      {viewingCert.noExpiry ? 'Muddatsiz' : viewingCert.expiryDate || 'Muddatsiz'}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {viewingCert.summary}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-900/10 dark:border-white/10">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        triggerCertificateDownload(
                          viewingCert,
                          viewingCert.recipientName || holderName,
                        )
                      }
                      className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>PDF / Hujjatni Yuklab Olish</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full text-xs font-medium bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-white cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Print / PDF</span>
                    </button>
                  </div>
                  {viewingCert.verifyUrl && isSafeHttpsUrl(viewingCert.verifyUrl) && (
                    <a
                      href={viewingCert.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:underline"
                    >
                      <span>Rasmiy Verify sahifasi</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
