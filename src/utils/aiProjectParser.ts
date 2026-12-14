import {
  TEMPLATE_CATEGORY_META,
  type AiProjectBrief,
  type ProjectBuildType,
  type ProjectTemplateCategory,
  type ProjectVisualStyle,
} from './aiProjectEngine.ts';

const VALID_BUILD_TYPES: readonly ProjectBuildType[] = [
  'Website',
  'App',
  'Desktop',
  'Bot',
  'Activity',
  'Game',
  'Dashboard',
];

const VALID_CATEGORIES: readonly ProjectTemplateCategory[] = [
  'biznes',
  'talim',
  'portfolio',
  'ijtimoiy',
  'utility',
  'ai-tools',
  'event',
  'admin',
];

const VALID_STYLES: readonly ProjectVisualStyle[] = ['minimal', 'glass', 'corporate'];

export interface ValidatedAiGenerateInput {
  topic: string;
  goal: string;
  audience: string;
  projectType: ProjectBuildType;
  category: ProjectTemplateCategory;
  style: ProjectVisualStyle;
  pages: string[];
  stack: string[];
  customName?: string;
  customPrompt?: string;
}

export interface AiChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface ValidatedAiChatInput {
  message: string;
  history: AiChatTurn[];
  currentProject?: {
    name: string;
    topic: string;
    goal: string;
    audience: string;
    projectType: ProjectBuildType;
    category: ProjectTemplateCategory;
    style: ProjectVisualStyle;
    pages: string[];
    stack: string[];
    headline: string;
    summary: string;
    htmlPreview: string;
  };
}

function cleanStr(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, maxLen);
}

function cleanStrArray(raw: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => cleanStr(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function validateAiGeneratePayload(
  rawBody: unknown,
): { ok: true; data: ValidatedAiGenerateInput } | { ok: false; error: string } {
  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;
  const topic = cleanStr(body.topic, 160);
  const customPrompt = cleanStr(body.customPrompt, 1200);
  const goal = cleanStr(body.goal, 400);
  const audience = cleanStr(body.audience, 200) || 'Talabalar va zamonaviy foydalanuvchilar';
  const customName = cleanStr(body.customName, 100) || undefined;

  if (topic.length < 2 && customPrompt.length < 4) {
    return {
      ok: false,
      error: 'Loyiha mavzusi yoki AI uchun g‘oya matni kamida 4 ta belgidan iborat bo‘lishi kerak.',
    };
  }

  const projectType = VALID_BUILD_TYPES.includes(body.projectType as ProjectBuildType)
    ? (body.projectType as ProjectBuildType)
    : 'Website';
  const category = VALID_CATEGORIES.includes(body.category as ProjectTemplateCategory)
    ? (body.category as ProjectTemplateCategory)
    : 'talim';
  const style = VALID_STYLES.includes(body.style as ProjectVisualStyle)
    ? (body.style as ProjectVisualStyle)
    : 'glass';

  const pages = cleanStrArray(body.pages, 12, 40);
  const stack = cleanStrArray(body.stack, 10, 40);

  return {
    ok: true,
    data: {
      topic: topic || customPrompt.slice(0, 80),
      goal: goal || customPrompt || `${topic} bo‘yicha qulay raqamli yechim yaratish`,
      audience,
      projectType,
      category,
      style,
      pages: pages.length ? pages : ['Home', 'Features', 'Dashboard', 'Contact'],
      stack: stack.length ? stack : ['HTML5', 'CSS3', 'JavaScript', 'React', 'TypeScript'],
      customName,
      customPrompt: customPrompt || undefined,
    },
  };
}

export function validateAiChatPayload(
  rawBody: unknown,
): { ok: true; data: ValidatedAiChatInput } | { ok: false; error: string } {
  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;
  const message = cleanStr(body.message, 1500);
  if (message.length < 2) {
    return { ok: false, error: 'AI ga yozish uchun xabar kamida 2 ta belgi bo‘lishi kerak.' };
  }

  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const history: AiChatTurn[] = rawHistory
    .slice(-6)
    .map((item) => {
      const rec = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const role: AiChatTurn['role'] = rec.role === 'assistant' ? 'assistant' : 'user';
      const text = cleanStr(rec.text, 800);
      return { role, text };
    })
    .filter((item) => item.text.length > 0);

  let currentProject: ValidatedAiChatInput['currentProject'];
  if (body.currentProject && typeof body.currentProject === 'object') {
    const cp = body.currentProject as Record<string, unknown>;
    currentProject = {
      name: cleanStr(cp.name, 100) || 'AI Studio Project',
      topic: cleanStr(cp.topic, 160) || 'Interactive Web App',
      goal: cleanStr(cp.goal, 400),
      audience: cleanStr(cp.audience, 200),
      projectType: VALID_BUILD_TYPES.includes(cp.projectType as ProjectBuildType)
        ? (cp.projectType as ProjectBuildType)
        : 'App',
      category: VALID_CATEGORIES.includes(cp.category as ProjectTemplateCategory)
        ? (cp.category as ProjectTemplateCategory)
        : 'talim',
      style: VALID_STYLES.includes(cp.style as ProjectVisualStyle)
        ? (cp.style as ProjectVisualStyle)
        : 'glass',
      pages: cleanStrArray(cp.pages, 12, 40),
      stack: cleanStrArray(cp.stack, 10, 40),
      headline: cleanStr(cp.headline, 200),
      summary: cleanStr(cp.summary, 500),
      htmlPreview: typeof cp.htmlPreview === 'string' ? cp.htmlPreview.slice(0, 60_000) : '',
    };
  }

  return {
    ok: true,
    data: {
      message,
      history,
      currentProject,
    },
  };
}

export function sanitizeGeneratedHtmlPreview(rawHtml: unknown, fallbackTitle: string): string {
  const safeTitle = cleanStr(fallbackTitle, 80).replace(/[<>&"']/g, '') || 'AI Loyiha';
  const raw = typeof rawHtml === 'string' ? rawHtml.trim() : '';
  if (!raw) {
    return `<!doctype html>
<html lang="uz">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeTitle}</title></head>
<body style="margin:0;padding:24px;font-family:system-ui,sans-serif;background:#0f172a;color:#f8fafc">
  <h1>${safeTitle}</h1>
  <p>Loyiha muvaffaqiyatli yaratildi.</p>
</body>
</html>`;
  }

  // Strip dangerous top-frame escaping or external script network injections while keeping self-contained CSS/JS working cleanly in opaque sandbox="allow-scripts"
  const cleaned = raw
    .replace(/<base\b[^>]*>/gi, '')
    .replace(/<meta[^>]*http-equiv\s*=\s*["']?refresh["']?[^>]*>/gi, '')
    .replace(/<script[^>]+src\s*=[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/\b(window\.top|top\.location|parent\.location|document\.cookie)\b/gi, '/* blocked */');

  if (/<!doctype\s+html/i.test(cleaned) || /<html[\s>]/i.test(cleaned)) {
    return cleaned;
  }

  return `<!doctype html>
<html lang="uz">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeTitle}</title></head>
<body style="margin:0;font-family:system-ui,sans-serif;">
${cleaned}
</body>
</html>`;
}

export function normalizeAiProjectResponse(
  rawParsed: unknown,
  input: ValidatedAiGenerateInput,
): AiProjectBrief {
  const obj = (rawParsed && typeof rawParsed === 'object' ? rawParsed : {}) as Record<string, unknown>;
  const name = cleanStr(obj.name, 90) || input.customName || `${input.topic.slice(0, 30)} AI`;
  const nameVariants = cleanStrArray(obj.nameVariants, 10, 60);
  const pages = cleanStrArray(obj.pages, 10, 40);
  const stack = cleanStrArray(obj.stack, 10, 40);
  const mvpFeatures = cleanStrArray(obj.mvpFeatures, 8, 200);
  const proFeatures = cleanStrArray(obj.proFeatures, 6, 200);
  const userStories = cleanStrArray(obj.userStories, 6, 240);
  const risks = cleanStrArray(obj.risks, 6, 220);

  const rawRoadmap = Array.isArray(obj.roadmap) ? obj.roadmap : [];
  const roadmap = rawRoadmap
    .map((item) => {
      const rec = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const phase = cleanStr(rec.phase, 60);
      const tasks = cleanStr(rec.tasks, 220);
      return phase && tasks ? { phase, tasks } : null;
    })
    .filter((item): item is { phase: string; tasks: string } => item !== null)
    .slice(0, 5);

  const headline = cleanStr(obj.headline, 160) || `${name} — ${input.topic}`;
  const summary = cleanStr(obj.summary, 420) || input.goal;
  const ctaText = cleanStr(obj.ctaText, 50) || 'Hozir boshlash';
  const aboutCopy = cleanStr(obj.aboutCopy, 420) || summary;
  const readmeMarkdown =
    typeof obj.readmeMarkdown === 'string' && obj.readmeMarkdown.trim()
      ? obj.readmeMarkdown.trim().slice(0, 12_000)
      : `# ${name}\n\n${summary}\n\n## Stack\n${(stack.length ? stack : input.stack).join(' · ')}`;

  const htmlPreview = sanitizeGeneratedHtmlPreview(obj.htmlPreview, name);

  return {
    id: `ai-proj-${Date.now()}`,
    name,
    nameVariants: nameVariants.length ? nameVariants : [name, `${name} Pro`, `${name} Hub`],
    topic: input.topic,
    goal: input.goal,
    audience: input.audience,
    projectType: input.projectType,
    category: input.category,
    style: input.style,
    pages: pages.length ? pages : input.pages,
    stack: stack.length ? stack : input.stack,
    status: 'Idea',
    year: new Date().getFullYear(),
    aiGenerated: true,
    favorite: false,
    headline,
    summary,
    ctaText,
    aboutCopy,
    mvpFeatures: mvpFeatures.length ? mvpFeatures : [`${input.topic} asosiy interaktiv moduli`],
    proFeatures: proFeatures.length ? proFeatures : ['Kengaytirilgan analitika va eksport'],
    userStories: userStories.length
      ? userStories
      : [`${input.audience} sifatida 1 klikda natija olishni xohlayman.`],
    roadmap: roadmap.length
      ? roadmap
      : [{ phase: '1-hafta (MVP)', tasks: 'Asosiy UI va mantiqni ishga tushirish' }],
    risks: risks.length ? risks : ['Scope nazorati va mobil moslashuvchanlik'],
    readmeMarkdown,
    htmlPreview,
    coverImageUrl: TEMPLATE_CATEGORY_META[input.category].coverUrl,
    createdAt: new Date().toISOString().slice(0, 10),
  };
}

export function buildProjectGenerationPrompt(input: ValidatedAiGenerateInput): string {
  return `Foydalanuvchi o'z saytida quyidagi loyihani yaratmoqchi:
- Loyiha turi: ${input.projectType}
- Kategoriya: ${input.category}
- Dizayn stili: ${input.style}
- Mavzu / G'oya: ${input.topic}
- Maqsad: ${input.goal}
- Auditoriya: ${input.audience}
- Sahifalar: ${input.pages.join(', ')}
- Texnologiya stack: ${input.stack.join(', ')}
${input.customName ? `- Tanlangan nom: ${input.customName}` : ''}
${input.customPrompt ? `- Qo'shimcha AI ko'rsatmasi: ${input.customPrompt}` : ''}

VAZIFA:
1. O'zbek tilida (yoki foydalanuvchi tili bilan mos) to'liq, amaliy loyiha brief (nom, 6-10 ta nom varianti, headline, summary, CTA, aboutCopy, MVP va Pro funksiyalar, 3 ta User Story, 3 bosqichli Roadmap, 3 ta texnik risk, README.md) yarat.
2. "htmlPreview" maydoniga FAQAT bitta faylli, tashqi kutubxonasiz (CDN va external scriptlarsiz), ichki <style> va <script> ga ega bo'lgan HAQIQIY ISHLAYDIGAN interaktiv HTML5 veb-ilova yoz.
   - Agar bu Quiz/Flashcard/Timer/Calculator/Game/Todo/CRM/Landing bo'lsa, foydalanuvchi tugmalarni bosganda haqiqatan ham ishlaydigan JS mantiq yoz!
   - Dizayn ${input.style} uslubida (glass -> zamonaviy to'q shisha gradient; minimal -> toza yorug' minimalizm; corporate -> professional biznes palitra), mobilga mos va chiroyli bo'lsin.`;
}

export function buildProjectChatPrompt(input: ValidatedAiChatInput): string {
  const historyText = input.history
    .map((m) => `${m.role === 'user' ? 'Foydalanuvchi' : 'AI'}: ${m.text}`)
    .join('\n');

  const currentCtx = input.currentProject
    ? `HOZIRGI LOYIHA HOLATI:
- Nomi: ${input.currentProject.name}
- Turi: ${input.currentProject.projectType} | Stil: ${input.currentProject.style} | Kategoriya: ${input.currentProject.category}
- Mavzu: ${input.currentProject.topic}
- Maqsad: ${input.currentProject.goal}
- Sahifalar: ${input.currentProject.pages.join(', ')}
- Hozirgi HTML Preview (qisqa): ${input.currentProject.htmlPreview.slice(0, 6000)}`
    : 'HOZIRCHA LOYIHA YO‘Q — FOYDALANUVCHI SO‘ROVIDAN YANGI LOYIHA YARAT.';

  return `${currentCtx}

${historyText ? `OLDINGI SUHBAT:\n${historyText}\n` : ''}
FOYDALANUVCHI YANGI SO‘ROVI:
"${input.message}"

VAZIFA:
1. "reply" maydonida foydalanuvchiga o'zbek tilida samimiy va aniq javob ber (nimalar yaratilgani yoki o'zgartirilganini qisqacha tushuntir).
2. "project" obyektida yangi yoki yangilangan to'liq loyihani qaytar, jumladan "htmlPreview" maydonida tashqi CDN siz, ichki <style> va <script> bilan haqiqiy ishlaydigan HTML5 ilovani to'liq generatsiya qil!`;
}
