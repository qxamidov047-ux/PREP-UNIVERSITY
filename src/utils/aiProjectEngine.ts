import type { LocalizedText } from './i18n';

export type ProjectTemplateCategory =
  | 'biznes'
  | 'talim'
  | 'portfolio'
  | 'ijtimoiy'
  | 'utility'
  | 'ai-tools'
  | 'event'
  | 'admin';

export type ProjectBuildType =
  | 'Website'
  | 'App'
  | 'Desktop'
  | 'Bot'
  | 'Activity'
  | 'Game'
  | 'Dashboard';

export type ProjectVisualStyle = 'minimal' | 'glass' | 'corporate';
export type ProjectStatus = 'Idea' | 'WIP' | 'Live';

export interface ProjectTemplateSpec {
  id: string;
  name: string;
  category: ProjectTemplateCategory;
  projectType: ProjectBuildType;
  description: string;
  pages: string[];
  stack: string[];
  style: ProjectVisualStyle;
  activityHint?: string;
}

export interface AiProjectBrief {
  id: string;
  name: string;
  nameVariants: string[];
  topic: string;
  goal: string;
  audience: string;
  projectType: ProjectBuildType;
  category: ProjectTemplateCategory;
  style: ProjectVisualStyle;
  pages: string[];
  stack: string[];
  status: ProjectStatus;
  year: number;
  aiGenerated: boolean;
  favorite: boolean;
  headline: string;
  summary: string;
  ctaText: string;
  aboutCopy: string;
  mvpFeatures: string[];
  proFeatures: string[];
  userStories: string[];
  roadmap: { phase: string; tasks: string }[];
  risks: string[];
  readmeMarkdown: string;
  htmlPreview: string;
  liveUrl?: string;
  githubUrl?: string;
  coverImageUrl: string;
  createdAt: string;
}

export const TEMPLATE_CATEGORY_META: Record<
  ProjectTemplateCategory,
  {
    label: LocalizedText;
    coverUrl: string;
  }
> = {
  biznes: {
    label: { uz: 'Biznes', en: 'Business', ru: 'Бизнес' },
    coverUrl: '/src/assets/images/liquid_glass_light_wallpaper_1796475601032.jpg',
  },
  talim: {
    label: { uz: 'Ta’lim', en: 'Education', ru: 'Образование' },
    coverUrl: '/src/assets/images/gallery_spatial_orb_1796479353145.jpg',
  },
  portfolio: {
    label: { uz: 'Portfolio', en: 'Portfolio', ru: 'Портфолио' },
    coverUrl: '/src/assets/images/gallery_titanium_studio_1796479352263.jpg',
  },
  ijtimoiy: {
    label: { uz: 'Ijtimoiy', en: 'Social', ru: 'Социальное' },
    coverUrl: '/src/assets/images/wallpaper_aurora_glass_1796479350358.jpg',
  },
  utility: {
    label: { uz: 'Utility', en: 'Utility', ru: 'Утилиты' },
    coverUrl: '/src/assets/images/project_audio_concept_1796479353728.jpg',
  },
  'ai-tools': {
    label: { uz: 'AI-tools', en: 'AI Tools', ru: 'AI-инструменты' },
    coverUrl: '/src/assets/images/wallpaper_amethyst_prism_1796479351680.jpg',
  },
  event: {
    label: { uz: 'Event / Activity', en: 'Event / Activity', ru: 'События' },
    coverUrl: '/src/assets/images/liquid_glass_dark_wallpaper_1796475600132.jpg',
  },
  admin: {
    label: { uz: 'Admin', en: 'Admin', ru: 'Админ' },
    coverUrl: '/src/assets/images/liquid_glass_light_wallpaper_1796475601032.jpg',
  },
};

const CATEGORY_ARCHETYPES: Record<
  ProjectTemplateCategory,
  readonly {
    baseName: string;
    desc: string;
    projectType: ProjectBuildType;
    pages: readonly string[];
    stack: readonly string[];
    activityHint?: string;
  }[]
> = {
  biznes: [
    { baseName: 'SaaS Landing Page', desc: 'Tezkor konversiyali mahsulot taqdimot sahifasi', projectType: 'Website', pages: ['Home', 'Features', 'Pricing', 'FAQ', 'Contact'], stack: ['React', 'Tailwind', 'TypeScript'] },
    { baseName: 'Mini CRM Pipeline', desc: 'Mijozlar va bitimlar voronkasini boshqarish tizimi', projectType: 'Dashboard', pages: ['Pipeline', 'Leads', 'Tasks', 'Analytics'], stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'] },
    { baseName: 'Online Shop & Cart', desc: 'Mahsulot katalogi, savatcha va buyurtma oqimi', projectType: 'Website', pages: ['Catalog', 'Product', 'Cart', 'Checkout', 'Orders'], stack: ['React', 'TypeScript', 'Stripe'] },
    { baseName: 'Booking & Appointment', desc: 'Sana va vaqt band qilish kalendari', projectType: 'App', pages: ['Services', 'Calendar', 'Confirm', 'Profile'], stack: ['React', 'Tailwind', 'Express'] },
    { baseName: 'Restaurant QR Menu', desc: 'Stol buyurtmali raqamli menyu va chek', projectType: 'App', pages: ['Menu', 'Category', 'Order', 'Call Waiter'], stack: ['React', 'Vite', 'Tailwind'] },
    { baseName: 'Real Estate Showcase', desc: 'Xonadon filtrlari va ipoteka kalkulyatori', projectType: 'Website', pages: ['Listings', 'Map', 'Calculator', 'Contact'], stack: ['React', 'TypeScript', 'Leaflet'] },
    { baseName: 'B2B Invoice Studio', desc: 'Hisob-faktura tayyorlash va PDF eksport', projectType: 'Dashboard', pages: ['Invoices', 'Clients', 'Templates', 'Export'], stack: ['React', 'TypeScript', 'PDFKit'] },
    { baseName: 'Clinic Patient Portal', desc: 'Shifokor qabuli va tahlillar tarixi', projectType: 'App', pages: ['Doctors', 'Book', 'Records', 'Profile'], stack: ['React', 'Node.js', 'Auth'] },
    { baseName: 'Logistics Dispatch Tracker', desc: 'Kuryer va yuk yetkazib berish holati', projectType: 'Dashboard', pages: ['Fleet', 'Routes', 'Live Status', 'Reports'], stack: ['React', 'TypeScript', 'WebSocket'] },
    { baseName: 'Agency Retainer Hub', desc: 'Mijoz loyihalari va oylik sprint hisoboti', projectType: 'Website', pages: ['Cases', 'Sprints', 'Billing', 'Contact'], stack: ['React', 'Tailwind', 'Markdown'] },
    { baseName: 'Telegram Shop Bot Flow', desc: 'Telegram ichida mahsulot tanlash va to‘lov', projectType: 'Bot', pages: ['Start', 'Catalog', 'Cart', 'Receipt'], stack: ['Node.js', 'Grammy', 'SQLite'], activityHint: 'Telegram bot scenariy' },
    { baseName: 'Subscription Box Builder', desc: 'Haftalik to‘plam yig‘ish konfiguratori', projectType: 'Website', pages: ['Step 1', 'Customize', 'Plan', 'Checkout'], stack: ['React', 'TypeScript', 'Tailwind'] },
    { baseName: 'HR Candidate Board', desc: 'Vakansiyalar va nomzodlarni saralash', projectType: 'Dashboard', pages: ['Jobs', 'Candidates', 'Interviews', 'Notes'], stack: ['React', 'TypeScript', 'Express'] },
    { baseName: 'Auto Service Booking', desc: 'Avto ko‘rik va usta band qilish ilovasi', projectType: 'App', pages: ['Diagnostics', 'Time Slots', 'Estimate'], stack: ['React', 'Tailwind', 'Vite'] },
    { baseName: 'Digital Product Gumroad', desc: 'E-kitob va shablon sotish vitrinasi', projectType: 'Website', pages: ['Hero', 'Preview', 'Buy', 'Download'], stack: ['React', 'TypeScript', 'Stripe'] },
    { baseName: 'Coworking Seat Map', desc: 'Xona va ish o‘rnini soatlik band qilish', projectType: 'App', pages: ['Spaces', 'Seat Map', 'Pass', 'Billing'], stack: ['React', 'SVG', 'Tailwind'] },
    { baseName: 'Wholesale Quote Request', desc: 'Ulgurji narx so‘rash va katalog yuklash', projectType: 'Website', pages: ['Catalog', 'Bulk Cart', 'RFQ Form'], stack: ['React', 'TypeScript', 'Express'] },
  ],
  talim: [
    { baseName: 'Course Video Platform', desc: 'Dars modullari, video pleyer va progress', projectType: 'Website', pages: ['Courses', 'Lesson', 'Progress', 'Certificate'], stack: ['React', 'TypeScript', 'Tailwind'] },
    { baseName: 'Timed Quiz Arena', desc: 'Vaqtli testlar, tushuntirish va ball tizimi', projectType: 'Activity', pages: ['Topics', 'Quiz', 'Review', 'Scoreboard'], stack: ['React', 'TypeScript', 'XP Engine'], activityHint: 'Quiz' },
    { baseName: 'Spaced Flashcards Deck', desc: 'So‘z va formulalarni takrorlash kartochkalari', projectType: 'Activity', pages: ['Decks', 'Flip Study', 'Streak', 'Stats'], stack: ['React', 'LocalStorage', 'Tailwind'], activityHint: 'Flashcard' },
    { baseName: 'Student Progress Tracker', desc: 'IELTS, SAT va GPA o‘sish paneli', projectType: 'Dashboard', pages: ['Overview', 'Goals', 'XP Graph', 'Export'], stack: ['React', 'TypeScript', 'Charts'] },
    { baseName: 'IELTS Writing Evaluator', desc: 'Task 1/2 shablonlari va band mezonlari', projectType: 'App', pages: ['Prompts', 'Editor', 'Rubric', 'Samples'], stack: ['React', 'TypeScript', 'Gemini API'] },
    { baseName: 'Digital SAT Math Drill', desc: 'Desmos tipidagi mashqlar va formulalar', projectType: 'Activity', pages: ['Modules', 'Practice', 'Solutions'], stack: ['React', 'TypeScript', 'Math'], activityHint: 'Quiz' },
    { baseName: 'University Admissions Hub', desc: 'Grant oylari va kirish ehtimoli kalkulyatori', projectType: 'Website', pages: ['Directory', 'Calculator', 'Grants', 'Dossier'], stack: ['React', 'TypeScript', 'JSON'] },
    { baseName: 'Typing Speed Trainer', desc: 'WPM va aniqlikni oshiruvchi klaviatura mashqi', projectType: 'Activity', pages: ['Mode', 'Live Test', 'WPM History'], stack: ['React', 'TypeScript', 'Audio'], activityHint: 'Typing test' },
    { baseName: 'Code Lab Sandbox', desc: 'Interaktiv JS/HTML topshiriqlar maydoni', projectType: 'App', pages: ['Problems', 'Editor', 'Preview', 'Tests'], stack: ['React', 'TypeScript', 'Iframe'] },
    { baseName: 'Study Room Pomodoro', desc: 'Fokus taymer va birgalikda o‘qish xonasi', projectType: 'App', pages: ['Timer', 'Ambient Sound', 'Session Log'], stack: ['React', 'Web Audio', 'Tailwind'], activityHint: 'Pomodoro' },
    { baseName: 'STEM Formula Reference', desc: 'Fizika, kimyo va matematika formulalar bazasi', projectType: 'Website', pages: ['Subjects', 'Search', 'Solved Examples'], stack: ['React', 'TypeScript', 'Search'] },
    { baseName: 'Tutoring Class Scheduler', desc: 'Ustoz va o‘quvchi dars jadvali hamda uy vazifa', projectType: 'Dashboard', pages: ['Schedule', 'Homework', 'Grades', 'Notes'], stack: ['React', 'Node.js', 'Tailwind'] },
    { baseName: 'Vocabulary Builder Bot', desc: 'Telegram orqali kunlik 10 ta akademik so‘z', projectType: 'Bot', pages: ['Daily Word', 'Mini Quiz', 'Review'], stack: ['Node.js', 'Telegram Bot API'], activityHint: 'Telegram bot scenariy' },
    { baseName: 'Memory Match Terms', desc: 'Atama va ta’rifni juftlash o‘yini', projectType: 'Game', pages: ['Difficulty', 'Board', 'High Score'], stack: ['React', 'TypeScript', 'Motion'], activityHint: 'Memory mini-game' },
    { baseName: 'Scholarship Essay Library', desc: 'Muvaffaqiyatli insholar va tahlillar to‘plami', projectType: 'Website', pages: ['Library', 'Tags', 'Breakdown', 'Bookmarks'], stack: ['React', 'Markdown', 'Search'] },
    { baseName: 'Parent Report Digest', desc: 'Ota-onalar uchun haftalik o‘zlashtirish xati', projectType: 'Dashboard', pages: ['Summary', 'Attendance', 'Goals'], stack: ['React', 'Node.js', 'Email'] },
    { baseName: 'Certificate Verifier', desc: 'ID bo‘yicha bitiruvchi sertifikatini tekshirish', projectType: 'Website', pages: ['Lookup', 'Credential Card', 'QR'], stack: ['React', 'TypeScript', 'Crypto'] },
  ],
  portfolio: [
    { baseName: 'Designer Glass Portfolio', desc: 'Shaffof Prepare to University 2027-2035 uslubidagi dizayner sayti', projectType: 'Website', pages: ['Home', 'Case Studies', 'About', 'Contact'], stack: ['React', 'Tailwind', 'Motion'] },
    { baseName: 'Student Developer Resume', desc: 'IELTS, SAT, loyiha va tajribani ko‘rsatuvchi sayt', projectType: 'Website', pages: ['Bio', 'Skills', 'Experiences', 'Projects', 'CV'], stack: ['React', 'TypeScript', 'SEO'] },
    { baseName: 'Creative Agency Reel', desc: 'Katakli galereya va mijoz brendlari vitrinasi', projectType: 'Website', pages: ['Work', 'Studio', 'Clients', 'Inquiry'], stack: ['React', 'Tailwind', 'Grid'] },
    { baseName: 'Photographer Dark Gallery', desc: 'To‘liq ekran suratlar va albom filtrlari', projectType: 'Website', pages: ['Collections', 'Lightbox', 'Prints', 'Contact'], stack: ['React', 'LazyImg', 'Tailwind'] },
    { baseName: 'Minimalist Engineer Bio', desc: 'Bitta sahifali tez yuklanuvchi dasturchi sahifasi', projectType: 'Website', pages: ['Intro', 'Builds', 'Writing', 'Links'], stack: ['React', 'TypeScript', 'Vite'] },
    { baseName: '3D Product Showcase', desc: 'Interaktiv burchakli mahsulot taqdimoti', projectType: 'App', pages: ['Stage', 'Specs', 'Gallery', 'Order'], stack: ['React', 'Three.js', 'Tailwind'] },
    { baseName: 'UI Kit Documentation', desc: 'Komponentlar namunasi va kod nusxalash', projectType: 'Website', pages: ['Tokens', 'Components', 'Patterns'], stack: ['React', 'TypeScript', 'MDX'] },
    { baseName: 'Video Editor Showreel', desc: 'Loyiha roliklari va montaj tahlili sahifasi', projectType: 'Website', pages: ['Reel', 'Projects', 'Gear', 'Book'], stack: ['React', 'Video', 'Tailwind'] },
    { baseName: 'Architect Spatial Studio', desc: 'Binolar konsepsiyasi va chizma galereyasi', projectType: 'Website', pages: ['Projects', 'Blueprints', 'Awards', 'Studio'], stack: ['React', 'Tailwind', 'Grid'] },
    { baseName: 'Academic Researcher CV', desc: 'Maqolalar, konferensiyalar va grantlar ro‘yxati', projectType: 'Website', pages: ['Bio', 'Publications', 'Grants', 'Contact'], stack: ['React', 'TypeScript', 'PDF'] },
    { baseName: 'Link-in-Bio Hub', desc: 'Barcha ijtimoiy havolalar va tezkor aloqa kartasi', projectType: 'App', pages: ['Card', 'Featured Links', 'Message'], stack: ['React', 'Tailwind', 'Analytics'] },
    { baseName: 'Mentor & Coach Landing', desc: 'Dastur, natijalar va konsultatsiya band qilish', projectType: 'Website', pages: ['Story', 'Programs', 'Reviews', 'Call'], stack: ['React', 'Tailwind', 'Calendar'] },
    { baseName: 'Music Producer Beats', desc: 'Audio pleyer, litsenziya va treklar katalogi', projectType: 'App', pages: ['Tracks', 'Player', 'Licenses', 'Contact'], stack: ['React', 'Web Audio', 'Tailwind'] },
    { baseName: 'No-Code Builder Folio', desc: 'Avtomatlashtirish va zap/make keyslari vitrinasi', projectType: 'Website', pages: ['Automations', 'Stack', 'ROI Cases'], stack: ['React', 'TypeScript', 'Tailwind'] },
    { baseName: 'Startup Founder Memo', desc: 'Shaxsiy manifest, investitsiya va loyiha yo‘li', projectType: 'Website', pages: ['Thesis', 'Ventures', 'Timeline'], stack: ['React', 'Typography', 'SEO'] },
    { baseName: 'Illustration Sticker Shop', desc: 'Illyustratsiya portfoliyasi va yuklab olish', projectType: 'Website', pages: ['Art', 'Packs', 'License', 'About'], stack: ['React', 'SVG', 'Tailwind'] },
    { baseName: 'Interactive Terminal Bio', desc: 'CLI buyruqlari bilan boshqariladigan profil', projectType: 'App', pages: ['Terminal', 'Help', 'Projects', 'Resume'], stack: ['React', 'TypeScript', 'Keyboard'] },
  ],
  ijtimoiy: [
    { baseName: 'Editorial Tech Blog', desc: 'Maqolalar, teglar, o‘qish vaqti va izohlar', projectType: 'Website', pages: ['Feed', 'Article', 'Tags', 'Search'], stack: ['React', 'Markdown', 'SEO'] },
    { baseName: 'Q&A Developer Forum', desc: 'Savol-javob, ovoz berish va yechim belgilash', projectType: 'App', pages: ['Questions', 'Thread', 'Ask', 'Leaderboard'], stack: ['React', 'TypeScript', 'Express'] },
    { baseName: 'Real-Time Team Chat', desc: 'Kanallar, tezkor xabarlar va status belgilari', projectType: 'App', pages: ['Channels', 'Thread', 'Members', 'Search'], stack: ['React', 'WebSocket', 'Node.js'] },
    { baseName: 'Alumni Community Hub', desc: 'Bitiruvchilar katalogi va tadbir e’lonlari', projectType: 'Website', pages: ['Members', 'Stories', 'Events', 'Connect'], stack: ['React', 'TypeScript', 'Filter'] },
    { baseName: 'Book Club Discussions', desc: 'Oylik kitob tanlash va boblar muhokamasi', projectType: 'App', pages: ['Current Book', 'Notes', 'Polls'], stack: ['React', 'Tailwind', 'LocalStorage'] },
    { baseName: 'Micro-Journal Feed', desc: 'Qisqa kunlik yozuvlar va kayfiyat teglari', projectType: 'App', pages: ['Feed', 'Write', 'Archive'], stack: ['React', 'TypeScript', 'Tailwind'] },
    { baseName: 'Newsletter Archive', desc: 'Obuna formasi va oldingi sonlar arxivi', projectType: 'Website', pages: ['Subscribe', 'Issues', 'Topics'], stack: ['React', 'Email API', 'Tailwind'] },
    { baseName: 'Hackathon Team Finder', desc: 'Rol bo‘yicha jamoa izlash va g‘oya e’loni', projectType: 'App', pages: ['Teams', 'Post Idea', 'Skills Filter'], stack: ['React', 'TypeScript', 'Search'] },
    { baseName: 'Peer Feedback Board', desc: 'Dizayn va loyiha ustida ochiq ovoz hamda fikr', projectType: 'App', pages: ['Showcase', 'Vote', 'Comments'], stack: ['React', 'TypeScript', 'Express'] },
    { baseName: 'Creator Tip & Wall', desc: 'Obunachilar minnatdorchilik devori', projectType: 'Website', pages: ['Wall', 'Support', 'About'], stack: ['React', 'Tailwind', 'Card API'] },
    { baseName: 'Study Buddy Match', desc: 'IELTS/SAT sherik topish va maqsad ulashish', projectType: 'App', pages: ['Profiles', 'Goals', 'Match'], stack: ['React', 'TypeScript', 'Filter'] },
    { baseName: 'Open Poll & Survey', desc: 'Tezkor so‘rovnoma va jonli natija grafigi', projectType: 'App', pages: ['Vote', 'Results', 'Share Link'], stack: ['React', 'TypeScript', 'Charts'] },
    { baseName: 'Podcast Episode Hub', desc: 'Qismlar ro‘yxati, audio va vaqt belgilari', projectType: 'Website', pages: ['Episodes', 'Player', 'Guests'], stack: ['React', 'Audio API', 'Tailwind'] },
    { baseName: 'Volunteer Action Map', desc: 'Shahardagi volontyorlik tashabbuslari', projectType: 'Website', pages: ['Projects', 'Join', 'Impact Stats'], stack: ['React', 'TypeScript', 'Maps'] },
    { baseName: 'Changelog & Public Roadmap', desc: 'Foydalanuvchi ovoz beradigan yangilanishlar', projectType: 'Website', pages: ['Roadmap', 'Changelog', 'Suggest'], stack: ['React', 'Tailwind', 'Express'] },
    { baseName: 'Mentor Office Hours', desc: 'Savol yuborish va ochiq sessiyalar jadvali', projectType: 'App', pages: ['Queue', 'Ask', 'Recordings'], stack: ['React', 'TypeScript', 'Queue'] },
    { baseName: 'Telegram Digest Bot', desc: 'Hamjamiyat xabarlarini kunlik jamlovchi bot', projectType: 'Bot', pages: ['Digest', 'Tags', 'Settings'], stack: ['Node.js', 'Telegram Bot API'], activityHint: 'Telegram bot scenariy' },
  ],
  utility: [
    { baseName: 'Multi-Unit Converter', desc: 'Valyuta, uzunlik, og‘irlik va vaqt konvertori', projectType: 'App', pages: ['Converter', 'Presets', 'History'], stack: ['React', 'TypeScript', 'Math'] },
    { baseName: 'Smart Habit Tracker', desc: 'Kunlik odatlar, streak va haftalik katakcha', projectType: 'App', pages: ['Today', 'Heatmap', 'Streaks'], stack: ['React', 'LocalStorage', 'Tailwind'], activityHint: 'Habit tracker' },
    { baseName: 'Personal Budget Planner', desc: 'Kirim-chiqim, toifa limiti va jamg‘arma', projectType: 'Dashboard', pages: ['Overview', 'Add Expense', 'Categories'], stack: ['React', 'TypeScript', 'Charts'], activityHint: 'Budget tracker' },
    { baseName: 'Glass Pomodoro Timer', desc: '25/5 fokus taymeri va tinchlantiruvchi ovoz', projectType: 'App', pages: ['Timer', 'Tasks', 'Stats'], stack: ['React', 'Web Audio', 'Tailwind'], activityHint: 'Pomodoro' },
    { baseName: 'Kanban Todo Board', desc: 'Backlog, In Progress va Done ustunlari', projectType: 'App', pages: ['Board', 'Filters', 'Archive'], stack: ['React', 'TypeScript', 'DnD'] },
    { baseName: 'Markdown Notes Vault', desc: 'Ikki oynali yozuv va tezkor qidiruv', projectType: 'Desktop', pages: ['Notes', 'Preview', 'Tags', 'Export'], stack: ['React', 'Markdown', 'LocalStorage'] },
    { baseName: 'JSON & API Inspector', desc: 'So‘rov yuborish va JSON ni chiroyli ko‘rish', projectType: 'App', pages: ['Request', 'Headers', 'Response Tree'], stack: ['React', 'TypeScript', 'Fetch API'], activityHint: 'API + simple frontend' },
    { baseName: 'GPA & Grade Calculator', desc: 'Fan kreditlari asosida GPA 4.0 hisoblash', projectType: 'App', pages: ['Courses', 'Scale', 'Target GPA'], stack: ['React', 'TypeScript', 'Math'] },
    { baseName: 'QR & Short Link Studio', desc: 'URL qisqartirish va SVG QR yuklab olish', projectType: 'App', pages: ['Create', 'QR Style', 'Clicks'], stack: ['React', 'SVG', 'Tailwind'] },
    { baseName: 'Color & Glass Generator', desc: 'Tailwind CSS shisha va gradient kodi yaratish', projectType: 'App', pages: ['Controls', 'Preview', 'Copy CSS'], stack: ['React', 'Tailwind', 'Clipboard'] },
    { baseName: 'Tab Organizer Extension', desc: 'Ochiq tablar guruhini 1 klikda saqlash', projectType: 'App', pages: ['Popup', 'Groups', 'Search'], stack: ['TypeScript', 'Chrome API', 'React'], activityHint: 'Chrome extension idea' },
    { baseName: 'Password & Passphrase Check', desc: 'Parol mustahkamligi va entropiya tahlili', projectType: 'App', pages: ['Tester', 'Generator', 'Tips'], stack: ['React', 'Web Crypto', 'TypeScript'] },
    { baseName: 'Timezone Meeting Planner', desc: 'Toshkent, London, NY, Seul vaqt solishtirish', projectType: 'App', pages: ['Clocks', 'Overlap', 'Copy Invite'], stack: ['React', 'Intl API', 'Tailwind'] },
    { baseName: 'Regex Visual Tester', desc: 'Matnda qolip mosligini jonli ajratib ko‘rsatish', projectType: 'App', pages: ['Pattern', 'Flags', 'Match List'], stack: ['React', 'TypeScript', 'RegExp'] },
    { baseName: 'Clicker Focus Break Game', desc: 'Tanaffus uchun yengil XP clicker mini-o‘yin', projectType: 'Game', pages: ['Play', 'Upgrades', 'Score'], stack: ['React', 'TypeScript', 'State'], activityHint: 'Mini-game (clicker)' },
    { baseName: 'CSV Table Explorer', desc: 'CSV faylni yuklab saralash va filtrlash', projectType: 'Desktop', pages: ['Upload', 'Table', 'Stats', 'Export'], stack: ['React', 'FileReader', 'TypeScript'] },
    { baseName: 'Daily Checklist Widget', desc: 'Minimal tonggi va kechki 5 ta vazifa', projectType: 'App', pages: ['Morning', 'Evening', 'Reset'], stack: ['React', 'LocalStorage', 'Tailwind'] },
  ],
  'ai-tools': [
    { baseName: 'AI Support Chatbot UI', desc: 'Savol-javob oynasi, tezkor prompt va tarix', projectType: 'App', pages: ['Chat', 'Prompts', 'Export'], stack: ['React', 'TypeScript', 'Gemini API'] },
    { baseName: 'Article & PDF Summarizer', desc: 'Uzun matndan 5 ta asosiy xulosa chiqarish', projectType: 'App', pages: ['Input', 'Summary', 'Bullets', 'Save'], stack: ['React', 'TypeScript', 'NLP'] },
    { baseName: 'Image Prompt Architect', desc: 'Yorug‘lik, kamera va stil bo‘yicha prompt yig‘ish', projectType: 'App', pages: ['Builder', 'Presets', 'Library'], stack: ['React', 'Tailwind', 'TypeScript'] },
    { baseName: 'AI Startup Name Finder', desc: 'Domenga mos 10+ brend nomi va slogan', projectType: 'Website', pages: ['Keywords', 'Ideas', 'Favorites'], stack: ['React', 'TypeScript', 'Copy'] },
    { baseName: 'AI Essay Feedback Studio', desc: 'Insho tuzilishi, grammatika va kuchli iboralar', projectType: 'App', pages: ['Draft', 'Critique', 'Rewrite'], stack: ['React', 'TypeScript', 'Rubric'] },
    { baseName: 'Smart Email Drafter', desc: 'Professor yoki mijozga rasmiy xat shabloni', projectType: 'App', pages: ['Tone', 'Context', 'Draft', 'Copy'], stack: ['React', 'TypeScript', 'Templates'] },
    { baseName: 'AI SQL Query Helper', desc: 'Tabiiy tildan SQL so‘rov va tushuntirish', projectType: 'App', pages: ['Schema', 'Prompt', 'SQL Output'], stack: ['React', 'TypeScript', 'SQL'] },
    { baseName: 'Voice-to-Notes Cleaner', desc: 'Xom nutq matnini tartibli vazifalarga ajratish', projectType: 'App', pages: ['Transcript', 'Tasks', 'Summary'], stack: ['React', 'Web Speech', 'TypeScript'] },
    { baseName: 'AI Resume Bullet Improver', desc: 'Kuchsiz jumlani “Fe’l + Natija + %” ga aylantirish', projectType: 'App', pages: ['Input', 'Impact Variants', 'Export'], stack: ['React', 'TypeScript', 'Tailwind'] },
    { baseName: 'Grant Match Recommender', desc: 'GPA, IELTS va yutuqqa mos stipendiyalar', projectType: 'Website', pages: ['Profile', 'Matches', 'Checklist'], stack: ['React', 'TypeScript', 'Filter'] },
    { baseName: 'Code PR Review Assistant', desc: 'Diff tahlili va xavfsizlik tekshiruv ro‘yxati', projectType: 'Desktop', pages: ['Diff', 'Issues', 'Checklist'], stack: ['React', 'TypeScript', 'Git'] },
    { baseName: 'AI Flashcard Generator', desc: 'Matndan avtomatik savol-javob kartasi yaratish', projectType: 'Activity', pages: ['Paste Notes', 'Cards', 'Quiz Mode'], stack: ['React', 'TypeScript', 'Study'] },
    { baseName: 'YouTube Script Planner', desc: 'Hook, asosiy qism va CTA ssenariy tuzish', projectType: 'App', pages: ['Topic', 'Outline', 'Teleprompter'], stack: ['React', 'Tailwind', 'Timer'] },
    { baseName: 'Social Hook Generator', desc: 'Telegram va LinkedIn uchun jalb qiluvchi boshlanma', projectType: 'App', pages: ['Niche', 'Variants', 'Schedule'], stack: ['React', 'TypeScript', 'Copy'] },
    { baseName: 'AI Chrome Tab Summarizer', desc: 'Sahifa mazmunini yon panelda qisqartirish', projectType: 'App', pages: ['Sidepanel', 'Key Points', 'Save'], stack: ['TypeScript', 'Chrome API', 'React'], activityHint: 'Chrome extension idea' },
    { baseName: 'Telegram AI Tutor Bot', desc: 'Ingliz tili va matematika bo‘yicha qadam-baqadam yordam', projectType: 'Bot', pages: ['Start', 'Explain', 'Practice'], stack: ['Node.js', 'Telegram Bot API'], activityHint: 'Telegram bot scenariy' },
    { baseName: 'Mock Interview Coach', desc: 'Texnik va behavioral savollar mashqi', projectType: 'App', pages: ['Role', 'Question', 'Feedback'], stack: ['React', 'TypeScript', 'Timer'] },
  ],
  event: [
    { baseName: 'Hackathon Registration Hub', desc: 'Ishtirokchi ro‘yxati, qoidalar va jamoa tuzish', projectType: 'Website', pages: ['Hero', 'Schedule', 'Register', 'FAQ'], stack: ['React', 'TypeScript', 'Forms'] },
    { baseName: 'Conference Timetable App', desc: 'Spikerlar, zallar va shaxsiy seans tanlash', projectType: 'App', pages: ['Tracks', 'My Schedule', 'Speakers'], stack: ['React', 'Tailwind', 'Filter'] },
    { baseName: 'Live Contest Leaderboard', desc: 'Real-vaqt reyting jadvali va XP/ball o‘sishi', projectType: 'Dashboard', pages: ['Standings', 'Recent', 'Stats'], stack: ['React', 'TypeScript', 'Polling'] },
    { baseName: 'Workshop Ticket & QR Pass', desc: 'Joy band qilish va kirish QR bileti', projectType: 'App', pages: ['Workshop', 'Seat', 'QR Pass'], stack: ['React', 'SVG', 'Express'] },
    { baseName: 'University Open Day Guide', desc: 'Kampus xaritasi, sessiyalar va ro‘yxat', projectType: 'Website', pages: ['Map', 'Agenda', 'Check-in'], stack: ['React', 'Tailwind', 'Filter'] },
    { baseName: '30-Day Coding Challenge', desc: 'Kunlik topshiriqlar va ishtirokchi streaki', projectType: 'Activity', pages: ['Calendar', 'Submit', 'Leaderboard'], stack: ['React', 'LocalStorage', 'XP'] },
    { baseName: 'Sport Tournament Bracket', desc: 'Turnir setkasi, o‘yin hisoblari va final', projectType: 'Website', pages: ['Bracket', 'Matches', 'Teams'], stack: ['React', 'TypeScript', 'Grid'] },
    { baseName: 'Demo Day Voting Portal', desc: 'Startap taqdimotlariga tomoshabin ovozi', projectType: 'App', pages: ['Startups', 'Vote', 'Winners'], stack: ['React', 'Express', 'Charts'] },
    { baseName: 'Olympiad Prep Bootcamp', desc: 'Kunlik jadval, topshiriqlar va natijalar', projectType: 'Website', pages: ['Syllabus', 'Daily Drill', 'Ranks'], stack: ['React', 'TypeScript', 'Tailwind'] },
    { baseName: 'Book Swap Meetup App', desc: 'Tadbirda almashiladigan kitoblar ro‘yxati', projectType: 'App', pages: ['Books', 'Reserve', 'Venue'], stack: ['React', 'Tailwind', 'LocalStorage'] },
    { baseName: 'Live Quiz Kahoot-Style', desc: 'PIN kod orqali jamoaviy tezkor viktorina', projectType: 'Activity', pages: ['Host', 'Join', 'Answer', 'Podium'], stack: ['React', 'WebSocket', 'Motion'], activityHint: 'Quiz' },
    { baseName: 'Charity Run Tracker', desc: 'Masofa maqsadi, qatnashchilar va homiylar', projectType: 'Website', pages: ['Goal', 'Sign Up', 'Progress'], stack: ['React', 'Tailwind', 'Charts'] },
    { baseName: 'Reading Sprint Tracker', desc: 'Haftalik kitob o‘qish musobaqasi jadvali', projectType: 'Activity', pages: ['Log Pages', 'Ranks', 'Badges'], stack: ['React', 'TypeScript', 'XP'] },
    { baseName: 'Career Fair Booth Finder', desc: 'Kompaniyalar stendlari va rezyume topshirish', projectType: 'App', pages: ['Companies', 'Roles', 'Drop CV'], stack: ['React', 'Filter', 'Forms'] },
    { baseName: 'Music Fest Stage Guide', desc: 'Sahna vaqtlari va sevimlilar eslatmasi', projectType: 'App', pages: ['Stages', 'Lineup', 'Saved'], stack: ['React', 'Tailwind', 'Time'] },
    { baseName: 'Club Onboarding Flow', desc: 'Yangi a’zolarni kutib olish va guruhga ulash', projectType: 'Bot', pages: ['Welcome', 'Interests', 'Assign'], stack: ['Node.js', 'Telegram API'], activityHint: 'Telegram bot scenariy' },
    { baseName: 'Speed Networking Timer', desc: '5 daqiqalik tanishuv raundlari boshqaruvchisi', projectType: 'Activity', pages: ['Round', 'Pairs', 'Bell'], stack: ['React', 'Audio', 'Timer'] },
  ],
  admin: [
    { baseName: 'SaaS Admin Console', desc: 'Foydalanuvchilar, obunalar va daromad paneli', projectType: 'Dashboard', pages: ['Metrics', 'Users', 'Plans', 'Logs'], stack: ['React', 'TypeScript', 'Express'] },
    { baseName: 'Warehouse Inventory System', desc: 'Ombor qoldig‘i, kirim-chiqim va ogohlantirish', projectType: 'Dashboard', pages: ['Stock', 'Movements', 'Low Alerts'], stack: ['React', 'TypeScript', 'SQL'] },
    { baseName: 'Content Moderation Queue', desc: 'Yangi xabar va postlarni tasdiqlash oynasi', projectType: 'Dashboard', pages: ['Pending', 'Approved', 'Flagged'], stack: ['React', 'Express', 'Auth'] },
    { baseName: 'SEO & Sitemap Inspector', desc: 'Meta teglar, robots.txt va indeksatsiya holati', projectType: 'Dashboard', pages: ['Meta', 'Sitemap', 'IndexNow'], stack: ['React', 'TypeScript', 'XML'] },
    { baseName: 'Order Payouts Manager', desc: 'Karta cheklari va tasdiqlangan to‘lovlar tarixi', projectType: 'Dashboard', pages: ['Card Config', 'Orders', 'Revenue'], stack: ['React', 'Node.js', 'Security'] },
    { baseName: 'LMS Student Analytics', desc: 'Kurs bitirish foizi va test statistikasi', projectType: 'Dashboard', pages: ['Cohorts', 'Scores', 'Drop-offs'], stack: ['React', 'TypeScript', 'Charts'] },
    { baseName: 'Feature Flags Control', desc: 'Bo‘lim va funksiyalarni jonli yoqish/o‘chirish', projectType: 'Dashboard', pages: ['Flags', 'Envs', 'Audit'], stack: ['React', 'TypeScript', 'JSON'] },
    { baseName: 'Support Ticket Desk', desc: 'Kelgan murojaatlar, status va tezkor javob', projectType: 'Dashboard', pages: ['Inbox', 'Open', 'Resolved'], stack: ['React', 'Express', 'SMTP'] },
    { baseName: 'API Rate & Health Monitor', desc: 'Endpoint javob vaqti va xatolik kuzatuvi', projectType: 'Dashboard', pages: ['Status', 'Latency', 'Alerts'], stack: ['React', 'Node.js', 'Metrics'] },
    { baseName: 'Role & Access Matrix', desc: 'Admin, Mentor va Student ruxsatlar jadvali', projectType: 'Dashboard', pages: ['Roles', 'Permissions', 'Users'], stack: ['React', 'TypeScript', 'RBAC'] },
    { baseName: 'Scholarship Review Panel', desc: 'Ariza baholash va grant qarorlari jadvali', projectType: 'Dashboard', pages: ['Applicants', 'Rubric', 'Shortlist'], stack: ['React', 'TypeScript', 'Export'] },
    { baseName: 'Email Broadcast Studio', desc: 'A’zolarga xush kelibsiz va yangilik xatlari', projectType: 'Dashboard', pages: ['Audience', 'Template', 'Logs'], stack: ['React', 'Nodemailer', 'HTML'] },
    { baseName: 'Media Asset Library', desc: 'Rasm, video va SVG aktivlarni tartiblash', projectType: 'Dashboard', pages: ['Assets', 'Tags', 'Usage'], stack: ['React', 'TypeScript', 'Search'] },
    { baseName: 'Audit Trail Viewer', desc: 'Tizim amallarining xronologik jurnali', projectType: 'Dashboard', pages: ['Events', 'Filters', 'Export CSV'], stack: ['React', 'Express', 'CSV'] },
    { baseName: 'Multi-Branch POS Overview', desc: 'Filiallar kunlik savdosi va solishtirma', projectType: 'Dashboard', pages: ['Branches', 'Daily', 'Targets'], stack: ['React', 'TypeScript', 'Charts'] },
    { baseName: 'Desktop Admin Companion', desc: 'Tezkor buyruq palitrasi va kesh boshqaruvi', projectType: 'Desktop', pages: ['Command', 'Metrics', 'Quick Actions'], stack: ['React', 'TypeScript', 'Electron'] },
    { baseName: 'Webhook & Bot Monitor', desc: 'Telegram va to‘lov webhook loglari nazorati', projectType: 'Dashboard', pages: ['Webhooks', 'Retries', 'Payloads'], stack: ['React', 'Node.js', 'JSON'] },
  ],
};

const DOMAIN_VARIANTS = [
  { key: 'std', label: '' },
  { key: 'pro', label: 'Pro Edition' },
  { key: 'lite', label: 'Express Lite' },
] as const;

/**
 * Generates 8 categories * 17 archetypes * 3 domain editions = 408 structured templates.
 */
export const PROJECT_TEMPLATE_CATALOG: readonly ProjectTemplateSpec[] = (() => {
  const result: ProjectTemplateSpec[] = [];
  const categories = Object.keys(CATEGORY_ARCHETYPES) as ProjectTemplateCategory[];
  const styles: ProjectVisualStyle[] = ['glass', 'minimal', 'corporate'];

  for (const cat of categories) {
    const archetypes = CATEGORY_ARCHETYPES[cat];
    archetypes.forEach((arch, archIdx) => {
      DOMAIN_VARIANTS.forEach((variant, varIdx) => {
        const name = variant.label ? `${arch.baseName} · ${variant.label}` : arch.baseName;
        result.push({
          id: `tpl-${cat}-${archIdx + 1}-${variant.key}`,
          name,
          category: cat,
          projectType: arch.projectType,
          description:
            varIdx === 0
              ? arch.desc
              : varIdx === 1
                ? `${arch.desc} — kengaytirilgan analitika va jamoaviy boshqaruv bilan`
                : `${arch.desc} — tezkor 1 kunlik MVP ishga tushirish uchun`,
          pages:
            varIdx === 2 ? arch.pages.slice(0, 3) : [...arch.pages],
          stack: [...arch.stack],
          style: styles[(archIdx + varIdx) % styles.length],
          activityHint: arch.activityHint,
        });
      });
    });
  }
  return result;
})();

export function filterProjectTemplates(opts: {
  category: 'all' | ProjectTemplateCategory;
  projectType: 'all' | ProjectBuildType;
  query: string;
}): ProjectTemplateSpec[] {
  const q = opts.query.trim().toLowerCase();
  return PROJECT_TEMPLATE_CATALOG.filter((tpl) => {
    if (opts.category !== 'all' && tpl.category !== opts.category) return false;
    if (opts.projectType !== 'all' && tpl.projectType !== opts.projectType) return false;
    if (!q) return true;
    return (
      tpl.name.toLowerCase().includes(q) ||
      tpl.description.toLowerCase().includes(q) ||
      tpl.stack.some((s) => s.toLowerCase().includes(q)) ||
      (tpl.activityHint?.toLowerCase().includes(q) ?? false)
    );
  });
}

export function generateProjectNameVariants(topic: string, projectType: ProjectBuildType): string[] {
  const clean = topic.trim() || 'Smart';
  const words = clean.split(/\s+/).filter(Boolean);
  const root = words[0].replace(/[^A-Za-z0-9\u0400-\u04FF]/g, '') || 'Nova';
  const cap = root.charAt(0).toUpperCase() + root.slice(1);
  return [
    `${cap} Studio`,
    `${cap}Flow`,
    `${cap}Hub`,
    `Pulse ${cap}`,
    `${cap}OS`,
    `Glass ${cap}`,
    `${cap} Craft`,
    `Smart${cap} (${projectType})`,
    `${cap} Pilot`,
    `My${cap} AI`,
  ];
}

export function generateAiProjectBrief(input: {
  topic: string;
  goal: string;
  audience: string;
  projectType: ProjectBuildType;
  category: ProjectTemplateCategory;
  style: ProjectVisualStyle;
  pages: string[];
  stack?: string[];
  customName?: string;
}): AiProjectBrief {
  const cleanTopic = input.topic.trim() || 'Interactive Study & Productivity';
  const cleanGoal = input.goal.trim() || 'Foydalanuvchilar muammosini 2x tez hal qilish va natijani o‘lchash';
  const cleanAudience = input.audience.trim() || 'Talabalar, yosh mutaxassislar va kichik jamoalar';
  const nameVariants = generateProjectNameVariants(cleanTopic, input.projectType);
  const name = input.customName?.trim() || nameVariants[0];
  const pages = input.pages.length ? input.pages : ['Home', 'About', 'Features', 'Contact'];
  const stack =
    input.stack && input.stack.length
      ? input.stack
      : input.projectType === 'Bot'
        ? ['Node.js', 'TypeScript', 'Telegram Bot API', 'JSON Store']
        : input.projectType === 'Desktop'
          ? ['React', 'TypeScript', 'Vite', 'LocalStorage']
          : ['React', 'TypeScript', 'Tailwind CSS', 'Node.js'];

  const headline =
    name.toLowerCase() === cleanTopic.toLowerCase()
      ? `${name} — Zamonaviy ${input.projectType} Yechimi`
      : `${name} — ${cleanTopic} uchun zamonaviy ${input.projectType}`;
  const summary = `${cleanAudience} uchun mo‘ljallangan ${input.projectType.toLowerCase()}. Asosiy maqsad: ${cleanGoal}.`;
  const ctaText =
    input.projectType === 'Game' || input.projectType === 'Activity'
      ? 'Hozir boshlash'
      : 'Bepul sinab ko‘rish';
  const aboutCopy = `${name} ${input.style} dizayn tamoyillari asosida qurilgan bo‘lib, ${pages.length} ta asosiy sahifa (${pages.join(', ')}) orqali tezkor natija beradi.`;

  const mvpFeatures = [
    `${pages[0] || 'Asosiy'} sahifa: aniq qiymat taklifi va tezkor harakat (CTA)`,
    `Asosiy ${input.projectType} funksiyasi (${cleanTopic}) + localStorage saqlash`,
    'Qidiruv, filtrlash va mobil moslashuvchan interfeys',
    'Aloqa / qayta aloqa formasi va validatsiya',
  ];

  const proFeatures = [
    'Tashqi AI API (Grok / OpenAI / Gemini) orqali dinamik kontent va kod generatsiyasi',
    'Foydalanuvchi profili, XP reyting va bulutli sinxronizatsiya',
    'PDF / Markdown / JSON eksport va analitika paneli',
  ];

  const userStories = [
    `${cleanAudience} sifatida men "${cleanTopic}" bo‘yicha 30 soniyada birinchi natijani ko‘rishni xohlayman.`,
    `Foydalanuvchi sifatida kiritgan ma’lumotlarim brauzerda saqlanib qolishini va istalgan payt tahrirlashni xohlayman.`,
    `Admin / muallif sifatida foydalanish statistikasi va natijalarni bitta oynada kuzatishni xohlayman.`,
  ];

  const roadmap = [
    { phase: '1–3-kun (MVP Core)', tasks: `UI qobiq, ${pages.slice(0, 3).join(', ')} sahifalari va asosiy mantiq` },
    { phase: '4–7-kun (Data & UX)', tasks: 'Validatsiya, localStorage saqlash, mobil ekranlar va testlar' },
    { phase: '2-hafta (Polish & API)', tasks: 'AI API ulash, SEO meta teglar, tezlik optimizatsiyasi va reliz' },
  ];

  const risks = [
    'Scope kengayib ketishi — avval faqat 4 ta MVP funksiyani yakunlash kerak',
    'Mobil ekranda jadval va formalarning siqilishi — 1-ustunli moslashuvchan grid ishlatish',
    'Keyinchalik tashqi AI API kalitini serverda xavfsiz saqlash (.env / /api/* proxy)',
  ];

  const readmeMarkdown = `# ${name}

> ${headline}

**Tur:** ${input.projectType} | **Stil:** ${input.style} | **Auditoriya:** ${cleanAudience}

## Maqsad
${cleanGoal}

## Sahifalar
${pages.map((p) => `- ${p}`).join('\n')}

## MVP Funksiyalar
${mvpFeatures.map((f) => `- [x] ${f}`).join('\n')}

## Pro (Keyingi bosqich)
${proFeatures.map((f) => `- [ ] ${f}`).join('\n')}

## User Stories
${userStories.map((u, i) => `${i + 1}. ${u}`).join('\n')}

## Roadmap (1–2 hafta)
${roadmap.map((r) => `- **${r.phase}**: ${r.tasks}`).join('\n')}

## Stack
${stack.join(' · ')}
`;

  const bgCss =
    input.style === 'glass'
      ? 'linear-gradient(135deg,#0f172a,#1e293b);color:#f8fafc'
      : input.style === 'corporate'
        ? 'linear-gradient(135deg,#ffffff,#f1f5f9);color:#0f172a'
        : '#fafaf9;color:#18181b';

  const htmlPreview = `<!doctype html>
<html lang="uz">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name}</title></head>
<body style="margin:0;font-family:system-ui,sans-serif;padding:28px;background:${bgCss}">
  <header style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(148,163,184,.25);padding-bottom:12px">
    <strong>${name}</strong>
    <nav style="display:flex;gap:12px;font-size:13px">${pages.map((p) => `<span>${p}</span>`).join('')}</nav>
  </header>
  <main style="margin-top:28px;max-width:640px">
    <span style="font-size:12px;opacity:.75">${input.projectType} · ${input.style}</span>
    <h1 style="margin:8px 0 12px;font-size:28px">${headline}</h1>
    <p style="line-height:1.6;opacity:.88">${summary}</p>
    <button style="margin-top:16px;padding:10px 20px;border-radius:999px;border:none;background:#0ea5e9;color:#fff;font-weight:600">${ctaText}</button>
  </main>
</body>
</html>`;

  return {
    id: `ai-proj-${Date.now()}`,
    name,
    nameVariants,
    topic: cleanTopic,
    goal: cleanGoal,
    audience: cleanAudience,
    projectType: input.projectType,
    category: input.category,
    style: input.style,
    pages,
    stack,
    status: 'Idea',
    year: 2026,
    aiGenerated: true,
    favorite: false,
    headline,
    summary,
    ctaText,
    aboutCopy,
    mvpFeatures,
    proFeatures,
    userStories,
    roadmap,
    risks,
    readmeMarkdown,
    htmlPreview,
    coverImageUrl: TEMPLATE_CATEGORY_META[input.category].coverUrl,
    createdAt: new Date().toISOString().slice(0, 10),
  };
}

export const INITIAL_SAVED_AI_PROJECTS: AiProjectBrief[] = [
  {
    ...generateAiProjectBrief({
      topic: 'Prepare to University 2027-2035 Top-2000 Admissions & Study Portal',
      goal: 'Talabalarga universitet, IELTS/SAT va XP ni bitta joyda boshqarish imkonini berish',
      audience: 'Xalqaro universitetga topshiruvchi talabalar',
      projectType: 'Website',
      category: 'talim',
      style: 'glass',
      pages: ['Asosiy', 'Universities', 'Flags & Countries', 'Study Hub', 'Progress'],
      stack: ['React 19', 'TypeScript', 'Tailwind CSS', 'Express'],
      customName: 'Prepare to University 2027-2035',
    }),
    id: 'proj-glass-portal',
    status: 'Live',
    favorite: true,
    aiGenerated: false,
    liveUrl: 'https://github.com/azizbek-studio',
    githubUrl: 'https://github.com/azizbek-studio',
  },
  {
    ...generateAiProjectBrief({
      topic: 'EduPulse IELTS & SAT Mock Trainer',
      goal: 'Kunlik testlar va band hisoblagich bilan tayyorgarlikni +40% tezlashtirish',
      audience: 'IELTS va Digital SAT topshiruvchilar',
      projectType: 'App',
      category: 'talim',
      style: 'minimal',
      pages: ['Home', 'Practice Lab', 'IELTS Calc', 'SAT Estimator'],
      stack: ['React', 'TypeScript', 'Node.js'],
      customName: 'EduPulse Exam Trainer',
    }),
    id: 'proj-edupulse',
    status: 'Live',
    favorite: true,
    aiGenerated: false,
    githubUrl: 'https://github.com/azizbek-studio',
  },
  {
    ...generateAiProjectBrief({
      topic: 'Smart AI Project & Brief Architect',
      goal: '400+ shablon asosida g‘oyadan 1 daqiqada loyiha rejasi va README yaratish',
      audience: 'Dasturchilar, startaplar va talabalar',
      projectType: 'Dashboard',
      category: 'ai-tools',
      style: 'glass',
      pages: ['AI Generator', '400+ Templates', 'Constructor', 'Export'],
      stack: ['React', 'TypeScript', 'Markdown', 'JSON'],
      customName: 'AI Studio Brief Architect',
    }),
    id: 'proj-ai-studio',
    status: 'WIP',
    favorite: false,
    aiGenerated: true,
    githubUrl: 'https://github.com/azizbek-studio',
  },
];
