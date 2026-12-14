import {
  ArrowUpRight,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FolderGit2,
  LayoutGrid,
  Search,
  Sparkles,
  Star,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  PROJECT_TEMPLATE_CATALOG,
  TEMPLATE_CATEGORY_META,
  type AiProjectBrief,
  type ProjectStatus,
  type ProjectTemplateSpec,
} from '../../utils/aiProjectEngine';
import { type Locale } from '../../utils/i18n';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';
import {
  AiProjectGeneratorPanel,
  TemplateCatalogPanel,
  downloadTextFile,
} from '../projects/AiProjectStudio';

interface ProjectsSectionProps {
  locale: Locale;
  accentColor: AccentColorId;
  projects: readonly AiProjectBrief[];
  onSaveProject: (brief: AiProjectBrief, isEdit?: boolean) => void;
  onToggleFavorite: (id: string) => void;
  onCycleStatus: (id: string) => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
}

type ProjectsTab = 'projects' | 'generator' | 'catalog';
type ProjectListFilter = 'all' | 'Live' | 'WIP' | 'Idea' | 'favorite' | 'ai';

const STATUS_BADGE_CLASSES: Record<ProjectStatus, string> = {
  Live: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  WIP: 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30',
  Idea: 'bg-sky-500/20 text-sky-700 dark:text-sky-300 border-sky-500/30',
};

export function ProjectsSection({
  locale,
  accentColor,
  projects,
  onSaveProject,
  onToggleFavorite,
  onCycleStatus,
  onDuplicateProject,
  onDeleteProject,
}: ProjectsSectionProps) {
  const palette = getAccentPalette(accentColor);
  const [activeTab, setActiveTab] = useState<ProjectsTab>('projects');
  const [filter, setFilter] = useState<ProjectListFilter>('all');
  const [query, setQuery] = useState('');
  const [selectedBrief, setSelectedBrief] = useState<AiProjectBrief | null>(null);
  const [seedTemplate, setSeedTemplate] = useState<ProjectTemplateSpec | null>(null);
  const [seedBrief, setSeedBrief] = useState<AiProjectBrief | null>(null);

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (filter === 'Live' || filter === 'WIP' || filter === 'Idea') {
        if (p.status !== filter) return false;
      } else if (filter === 'favorite' && !p.favorite) {
        return false;
      } else if (filter === 'ai' && !p.aiGenerated) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.topic.toLowerCase().includes(q) ||
        p.stack.some((s) => s.toLowerCase().includes(q)) ||
        p.projectType.toLowerCase().includes(q)
      );
    });
  }, [projects, filter, query]);

  const handleOpenTemplateInGenerator = (tpl: ProjectTemplateSpec) => {
    setSeedBrief(null);
    setSeedTemplate(tpl);
    setActiveTab('generator');
  };

  const handleEditProjectInGenerator = (brief: AiProjectBrief) => {
    setSeedTemplate(null);
    setSeedBrief(brief);
    setSelectedBrief(null);
    setActiveTab('generator');
  };

  const handleSaveFromGenerator = (brief: AiProjectBrief, isEdit?: boolean) => {
    onSaveProject(brief, isEdit);
    setSeedBrief(null);
    setSeedTemplate(null);
    setActiveTab('projects');
  };

  return (
    <div
      data-testid="section-projects-content"
      className="animate-glass-in w-full flex flex-col gap-5"
    >
      {/* Top Header & Studio Mode Switch */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3.5">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Loyihalar & AI Project Studio
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            {projects.length} ta saqlangan loyiha · {PROJECT_TEMPLATE_CATALOG.length} ta shablon · Jonli brief va HTML/Markdown eksport
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1.5 rounded-2xl sm:rounded-full bg-slate-900/6 dark:bg-white/10 border border-slate-900/10 dark:border-white/14 w-full lg:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            data-testid="projects-tab-list"
            className={`inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 sm:px-3.5 rounded-xl sm:rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
              activeTab === 'projects'
                ? palette.solidBgClass
                : 'text-slate-700 dark:text-white/75'
            }`}
          >
            <FolderGit2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Mening Loyihalarim ({projects.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('generator')}
            data-testid="projects-tab-generator"
            className={`inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 sm:px-3.5 rounded-xl sm:rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
              activeTab === 'generator'
                ? palette.solidBgClass
                : 'text-slate-700 dark:text-white/75'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>AI Generator</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            data-testid="projects-tab-catalog"
            className={`inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 sm:px-3.5 rounded-xl sm:rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
              activeTab === 'catalog'
                ? palette.solidBgClass
                : 'text-slate-700 dark:text-white/75'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>400+ Shablon ({PROJECT_TEMPLATE_CATALOG.length})</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Projects Grid */}
      {activeTab === 'projects' && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'Barchasi' },
                  { id: 'Live', label: 'Live' },
                  { id: 'WIP', label: 'WIP' },
                  { id: 'Idea', label: 'Idea' },
                  { id: 'favorite', label: '★ Sevimlilar' },
                  { id: 'ai', label: 'AI Yaratilgan' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  data-testid={`project-filter-${f.id}`}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                    filter === f.id
                      ? palette.solidBgClass
                      : 'bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-white/75'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="relative sm:w-64">
              <Search
                className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Loyihalarni qidirish"
                placeholder="Loyiha yoki stack qidirish..."
                className="w-full rounded-full pl-8 pr-3 py-1.5 bg-white/75 dark:bg-slate-900/75 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="rounded-[22px] bg-white/50 dark:bg-white/6 border border-white/50 dark:border-white/10 p-8 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Ushbu filtr bo‘yicha loyihalar topilmadi.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('generator')}
                className={`mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
              >
                <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>AI orqali yangi loyiha yaratish</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  data-testid={`project-card-${project.id}`}
                  className="group rounded-[22px] bg-white/55 dark:bg-white/8 border border-white/60 dark:border-white/14 overflow-hidden flex flex-col"
                >
                  <div className="relative h-40 bg-slate-900 overflow-hidden">
                    <img
                      src={project.coverImageUrl}
                      alt={project.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => onCycleStatus(project.id)}
                        title="Statusni almashtirish (Idea / WIP / Live)"
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border backdrop-blur-md cursor-pointer ${STATUS_BADGE_CLASSES[project.status]}`}
                      >
                        {project.status}
                      </button>
                      {project.aiGenerated && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-violet-600/85 text-white backdrop-blur-md">
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                          AI
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(project.id)}
                      aria-label={`${project.name} sevimlilarga qo‘shish`}
                      className={`absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md cursor-pointer ${
                        project.favorite
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-black/50 text-white hover:bg-black/70'
                      }`}
                    >
                      <Star
                        className="w-3.5 h-3.5"
                        fill={project.favorite ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {TEMPLATE_CATEGORY_META[project.category].label[locale]} · {project.projectType} · {project.year}
                      </p>
                      <h2 className="mt-1 text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                        {project.name}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300 line-clamp-2">
                        {project.summary}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {project.stack.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 rounded-md bg-slate-900/6 dark:bg-white/10 text-[11px] text-slate-700 dark:text-slate-200"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-900/8 dark:border-white/10">
                      <div className="flex items-center gap-1.5">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/7 dark:bg-white/10 text-[11px] font-medium text-slate-700 dark:text-slate-200"
                          >
                            <span>Demo</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onDuplicateProject(project.id)}
                          aria-label={`${project.name} nusxalash`}
                          className="p-1.5 rounded-full bg-slate-900/6 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEditProjectInGenerator(project)}
                          aria-label={`${project.name} tahrirlash`}
                          className="p-1.5 rounded-full bg-slate-900/6 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        {projects.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onDeleteProject(project.id)}
                            aria-label={`${project.name} o‘chirish`}
                            className="p-1.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedBrief(project)}
                        data-testid={`project-open-${project.id}`}
                        className={`inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full text-xs font-semibold cursor-pointer ${palette.softBgClass} ${palette.textAccentClass}`}
                      >
                        <span>Brief & Kod</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: AI Project Generator & Constructor */}
      {activeTab === 'generator' && (
        <AiProjectGeneratorPanel
          locale={locale}
          accentColor={accentColor}
          seedTemplate={seedTemplate}
          seedBrief={seedBrief}
          onSaveProject={handleSaveFromGenerator}
        />
      )}

      {/* Tab 3: 400+ Template Catalog */}
      {activeTab === 'catalog' && (
        <TemplateCatalogPanel
          locale={locale}
          accentColor={accentColor}
          onSelectTemplate={handleOpenTemplateInGenerator}
        />
      )}

      {/* Project Brief Detail Modal */}
      {selectedBrief && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedBrief.name}
          data-testid="project-detail-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-md"
        >
          <div className="liquid-glass-shell animate-glass-in w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-[28px] bg-slate-900/95 text-white border border-white/22 shadow-2xl">
            <div className="relative h-44 bg-slate-950">
              <img
                src={selectedBrief.coverImageUrl}
                alt={selectedBrief.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-80"
              />
              <button
                type="button"
                onClick={() => setSelectedBrief(null)}
                data-testid="project-detail-close"
                aria-label="Yopish"
                className="absolute top-3 right-3 inline-flex items-center justify-center min-h-[38px] min-w-[38px] rounded-full bg-black/60 hover:bg-black/80 text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 flex flex-col gap-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-white/60">
                    {TEMPLATE_CATEGORY_META[selectedBrief.category].label[locale]} · {selectedBrief.projectType} · {selectedBrief.year}
                  </p>
                  <h3 className="text-xl font-semibold text-white mt-0.5">{selectedBrief.name}</h3>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleEditProjectInGenerator(selectedBrief)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/12 hover:bg-white/20 text-white font-medium cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Konstruktorda tahrirlash</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadTextFile(
                        `${selectedBrief.name.toLowerCase().replace(/\s+/g, '-')}-brief.md`,
                        selectedBrief.readmeMarkdown,
                        'text/markdown;charset=utf-8',
                      )
                    }
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full font-semibold cursor-pointer ${palette.solidBgClass}`}
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>README (.md)</span>
                  </button>
                </div>
              </div>

              <p className="text-sm text-white/85 leading-relaxed">{selectedBrief.summary}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/6 p-3 border border-white/10">
                  <h4 className="font-semibold text-emerald-300 mb-1.5">MVP Funksiyalar</h4>
                  <ul className="list-disc pl-4 space-y-1 text-white/80">
                    {selectedBrief.mvpFeatures.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-white/6 p-3 border border-white/10">
                  <h4 className="font-semibold text-sky-300 mb-1.5">Roadmap (1–2 hafta)</h4>
                  <ul className="space-y-1 text-white/80">
                    {selectedBrief.roadmap.map((r) => (
                      <li key={r.phase}>
                        <strong>{r.phase}:</strong> {r.tasks}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-white/90 mb-1.5">Jonli Interaktiv Preview</h4>
                <iframe
                  title={`${selectedBrief.name} preview`}
                  sandbox="allow-scripts"
                  srcDoc={selectedBrief.htmlPreview}
                  className="w-full h-72 rounded-2xl border border-white/15 bg-slate-950"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
