import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import nodemailer from 'nodemailer';
import { GoogleGenAI, Type } from '@google/genai';
import {
  buildProjectChatPrompt,
  buildProjectGenerationPrompt,
  normalizeAiProjectResponse,
  validateAiChatPayload,
  validateAiGeneratePayload,
} from './src/utils/aiProjectParser.ts';
import {
  buildCdiAnalyzeErrorsPrompt,
  buildCdiCheckWritingPrompt,
  validateAnalyzeErrorsPayload,
  validateCheckWritingPayload,
} from './src/utils/cdiLanguageEngine.ts';
import {
  isValidEmailAddress,
  normalizeTelegramHandle,
  type ContactInboxMessage,
  type ContactMessageStatus,
  type OwnerContactConfig,
} from './src/utils/contactEngine.ts';
import {
  DEFAULT_WELCOME_TEMPLATE,
  buildWelcomeEmailContent,
  detectAccountProvider,
  escapeHtml,
  normalizeSafeSiteUrl,
  type MemberAccountProvider,
  type MemberJoinRecord,
  type WelcomeEmailChannel,
  type WelcomeEmailDeliveryStatus,
  type WelcomeTemplateConfig,
} from './src/utils/memberWelcomeEngine.ts';
import {
  DEFAULT_SEO_CONFIG,
  buildRobotsTxt,
  buildSchemaOrgJsonLd,
  buildSitemapXml,
  getPublicIndexableRoutes,
  getRouteSeoMeta,
  resolveSectionFromLocation,
  sanitizeVerificationToken,
  type SeoConfig,
} from './src/utils/seoEngine.ts';
import {
  formatCardNumberGroups,
  getUpgradePrice,
  getUpgradeTier,
  isSafeHttpsUrl,
  maskCardNumber,
  validateCardNumberFormat,
  type BillingCycle,
  type OwnerPayoutConfig,
  type PaidUpgradeTierId,
  type PaymentMethodId,
  type UpgradeCurrency,
  type UpgradeOrderRecord,
} from './src/utils/upgradeEngine.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'portal-store.json');

if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path configuration');
}

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const LEGACY_STORE_PATH = path.resolve(DATA_DIR, 'upgrade-store.json');

interface AdminAuthRecord {
  salt: string;
  hash: string;
  createdAt: string;
}

interface PortalStoreState {
  adminAuth: AdminAuthRecord | null;
  payoutConfig: OwnerPayoutConfig;
  orders: UpgradeOrderRecord[];
  contactConfig: OwnerContactConfig;
  messages: ContactInboxMessage[];
  welcomeTemplate: WelcomeTemplateConfig;
  members: MemberJoinRecord[];
  seoConfig: SeoConfig;
}

const DEFAULT_RECEIVER_EMAIL =
  process.env.CONTACT_RECEIVER_EMAIL && isValidEmailAddress(process.env.CONTACT_RECEIVER_EMAIL)
    ? process.env.CONTACT_RECEIVER_EMAIL.trim()
    : 'qxamidov047@gmail.com';

const DEFAULT_PAYOUT_CONFIG: OwnerPayoutConfig = {
  cardHolderName: '',
  cardNumber: '',
  cardMasked: 'Karta biriktirilmagan',
  cardNetwork: 'UzCard',
  bankName: '',
  paymentLinkUrl: '',
  acceptManualCardTransfer: true,
  acceptCardLink: false,
  stripeConfigured: false,
};

const DEFAULT_STORE: PortalStoreState = {
  adminAuth: null,
  payoutConfig: { ...DEFAULT_PAYOUT_CONFIG },
  orders: [],
  contactConfig: {
    receiverEmail: DEFAULT_RECEIVER_EMAIL,
    telegramUsername: '',
    whatsappOrPhone: '',
  },
  messages: [],
  welcomeTemplate: {
    ...DEFAULT_WELCOME_TEMPLATE,
    senderEmail: DEFAULT_RECEIVER_EMAIL,
  },
  members: [],
  seoConfig: {
    ...DEFAULT_SEO_CONFIG,
  },
};

function readStore(): PortalStoreState {
  try {
    const activePath = fs.existsSync(STORE_PATH)
      ? STORE_PATH
      : fs.existsSync(LEGACY_STORE_PATH)
        ? LEGACY_STORE_PATH
        : null;
    if (!activePath) {
      return structuredClone(DEFAULT_STORE);
    }
    const raw = fs.readFileSync(activePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PortalStoreState>;
    const rawTpl = parsed.welcomeTemplate;
    const rawSeo = parsed.seoConfig;
    const rawPayout = parsed.payoutConfig;
    return {
      adminAuth: parsed.adminAuth ?? null,
      payoutConfig: {
        cardHolderName:
          typeof rawPayout?.cardHolderName === 'string' ? rawPayout.cardHolderName : '',
        cardNumber: typeof rawPayout?.cardNumber === 'string' ? rawPayout.cardNumber : '',
        cardMasked:
          typeof rawPayout?.cardMasked === 'string' && rawPayout.cardMasked
            ? rawPayout.cardMasked
            : 'Karta biriktirilmagan',
        cardNetwork:
          rawPayout?.cardNetwork === 'Humo' || rawPayout?.cardNetwork === 'Visa / Mastercard'
            ? rawPayout.cardNetwork
            : 'UzCard',
        bankName: typeof rawPayout?.bankName === 'string' ? rawPayout.bankName : '',
        paymentLinkUrl:
          typeof rawPayout?.paymentLinkUrl === 'string' && isSafeHttpsUrl(rawPayout.paymentLinkUrl)
            ? rawPayout.paymentLinkUrl
            : '',
        acceptManualCardTransfer: rawPayout?.acceptManualCardTransfer !== false,
        acceptCardLink: Boolean(rawPayout?.acceptCardLink),
        stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
        updatedAt: rawPayout?.updatedAt,
      },
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      contactConfig: {
        receiverEmail:
          typeof parsed.contactConfig?.receiverEmail === 'string' &&
          isValidEmailAddress(parsed.contactConfig.receiverEmail)
            ? parsed.contactConfig.receiverEmail
            : DEFAULT_RECEIVER_EMAIL,
        telegramUsername:
          typeof parsed.contactConfig?.telegramUsername === 'string'
            ? parsed.contactConfig.telegramUsername
            : '',
        whatsappOrPhone:
          typeof parsed.contactConfig?.whatsappOrPhone === 'string'
            ? parsed.contactConfig.whatsappOrPhone
            : '',
        updatedAt: parsed.contactConfig?.updatedAt,
      },
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      welcomeTemplate: {
        siteName:
          typeof rawTpl?.siteName === 'string' && rawTpl.siteName.trim()
            ? rawTpl.siteName.trim()
            : DEFAULT_WELCOME_TEMPLATE.siteName,
        senderName:
          typeof rawTpl?.senderName === 'string' && rawTpl.senderName.trim()
            ? rawTpl.senderName.trim()
            : DEFAULT_WELCOME_TEMPLATE.senderName,
        senderEmail:
          typeof rawTpl?.senderEmail === 'string' && isValidEmailAddress(rawTpl.senderEmail)
            ? rawTpl.senderEmail.trim()
            : DEFAULT_RECEIVER_EMAIL,
        subjectTemplate:
          typeof rawTpl?.subjectTemplate === 'string' && rawTpl.subjectTemplate.trim()
            ? rawTpl.subjectTemplate.trim()
            : DEFAULT_WELCOME_TEMPLATE.subjectTemplate,
        headline:
          typeof rawTpl?.headline === 'string' && rawTpl.headline.trim()
            ? rawTpl.headline.trim()
            : DEFAULT_WELCOME_TEMPLATE.headline,
        aboutSiteBody:
          typeof rawTpl?.aboutSiteBody === 'string' && rawTpl.aboutSiteBody.trim()
            ? rawTpl.aboutSiteBody.trim()
            : DEFAULT_WELCOME_TEMPLATE.aboutSiteBody,
        updatedAt: rawTpl?.updatedAt,
      },
      members: Array.isArray(parsed.members) ? parsed.members : [],
      seoConfig: {
        siteName:
          typeof rawSeo?.siteName === 'string' && rawSeo.siteName.trim()
            ? rawSeo.siteName.trim()
            : DEFAULT_SEO_CONFIG.siteName,
        defaultTitle:
          typeof rawSeo?.defaultTitle === 'string' && rawSeo.defaultTitle.trim()
            ? rawSeo.defaultTitle.trim()
            : DEFAULT_SEO_CONFIG.defaultTitle,
        defaultDescription:
          typeof rawSeo?.defaultDescription === 'string' && rawSeo.defaultDescription.trim()
            ? rawSeo.defaultDescription.trim()
            : DEFAULT_SEO_CONFIG.defaultDescription,
        keywords:
          typeof rawSeo?.keywords === 'string' && rawSeo.keywords.trim()
            ? rawSeo.keywords.trim()
            : DEFAULT_SEO_CONFIG.keywords,
        googleVerificationCode: sanitizeVerificationToken(rawSeo?.googleVerificationCode),
        yandexVerificationCode: sanitizeVerificationToken(rawSeo?.yandexVerificationCode),
        bingVerificationCode: sanitizeVerificationToken(rawSeo?.bingVerificationCode),
        indexNowKey:
          typeof rawSeo?.indexNowKey === 'string' && /^[a-f0-9]{16,64}$/.test(rawSeo.indexNowKey)
            ? rawSeo.indexNowKey
            : DEFAULT_SEO_CONFIG.indexNowKey,
        updatedAt: rawSeo?.updatedAt,
      },
    };
  } catch {
    return structuredClone(DEFAULT_STORE);
  }
}

function writeStore(next: PortalStoreState): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  if (!tmpPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Unsafe temp path');
  }
  fs.writeFileSync(tmpPath, JSON.stringify(next, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function constantTimeStringMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashAdminPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyAdminPassword(candidate: string, store: PortalStoreState): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    return constantTimeStringMatch(candidate, envPass);
  }
  if (!store.adminAuth) {
    return false;
  }
  const computed = crypto.scryptSync(candidate, store.adminAuth.salt, 64);
  const saved = Buffer.from(store.adminAuth.hash, 'hex');
  if (computed.length !== saved.length) return false;
  return crypto.timingSafeEqual(computed, saved);
}

function signAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'owner',
      iat: Date.now(),
      exp: Date.now() + 8 * 60 * 60 * 1000,
    }),
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (!constantTimeStringMatch(sig, expected)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'owner' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token || !verifyAdminToken(token)) {
    res.status(401).json({ error: 'Admin authorization required' });
    return;
  }
  next();
}

function sanitizeText(raw: unknown, maxLen = 120): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

function getActiveEmailChannel(): WelcomeEmailChannel {
  if (process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()) {
    return 'smtp';
  }
  if (process.env.RESEND_API_KEY?.trim()) {
    return 'resend';
  }
  return 'none';
}

async function dispatchTransactionalEmail(opts: {
  toEmail: string;
  senderName: string;
  replyToEmail: string;
  subject: string;
  text: string;
  html: string;
}): Promise<{
  status: WelcomeEmailDeliveryStatus;
  channel: WelcomeEmailChannel;
  note: string;
}> {
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();

  if (smtpUser && smtpPass) {
    const inferredGmail = smtpUser.toLowerCase().endsWith('@gmail.com');
    const smtpHost = process.env.SMTP_HOST?.trim() || (inferredGmail ? 'smtp.gmail.com' : '');
    const smtpPort = Number(process.env.SMTP_PORT || 465);
    if (smtpHost) {
      try {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: { user: smtpUser, pass: smtpPass },
        });
        const fromAddress = process.env.SMTP_FROM?.trim() || `${opts.senderName} <${smtpUser}>`;
        await transporter.sendMail({
          from: fromAddress,
          to: opts.toEmail,
          replyTo: isValidEmailAddress(opts.replyToEmail) ? opts.replyToEmail : undefined,
          subject: opts.subject,
          text: opts.text,
          html: opts.html,
        });
        return {
          status: 'sent',
          channel: 'smtp',
          note: `SMTP orqali ${opts.toEmail} manziliga avtomatik yuborildi`,
        };
      } catch (err) {
        const message = err instanceof Error ? err.message.slice(0, 120) : 'SMTP xatosi';
        return {
          status: 'failed',
          channel: 'smtp',
          note: `SMTP yuborishda xatolik: ${message}`,
        };
      }
    }
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const fromEmail =
        process.env.RESEND_FROM_EMAIL?.trim() || `${opts.senderName} <onboarding@resend.dev>`;
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [opts.toEmail],
          reply_to: isValidEmailAddress(opts.replyToEmail) ? opts.replyToEmail : undefined,
          subject: opts.subject,
          text: opts.text,
          html: opts.html,
        }),
      });
      if (resendRes.ok) {
        return {
          status: 'sent',
          channel: 'resend',
          note: `Resend orqali ${opts.toEmail} manziliga avtomatik yuborildi`,
        };
      }
      const errBody = (await resendRes.json().catch(() => null)) as { message?: string } | null;
      return {
        status: 'failed',
        channel: 'resend',
        note: `Resend xatosi (${resendRes.status}): ${errBody?.message || 'rad etildi'}`,
      };
    } catch {
      return {
        status: 'failed',
        channel: 'resend',
        note: 'Resend xizmatiga ulanib bo‘lmadi',
      };
    }
  }

  return {
    status: 'queued_missing_config',
    channel: 'none',
    note: 'A’zo saqlandi. Haqiqiy pochtaga avtomatik yuborish uchun SMTP yoki RESEND_API_KEY kalitini sozlang.',
  };
}

const PROJECT_BRIEF_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: 'Creative project name' },
    nameVariants: { type: Type.ARRAY, items: { type: Type.STRING } },
    headline: { type: Type.STRING },
    summary: { type: Type.STRING },
    ctaText: { type: Type.STRING },
    aboutCopy: { type: Type.STRING },
    pages: { type: Type.ARRAY, items: { type: Type.STRING } },
    stack: { type: Type.ARRAY, items: { type: Type.STRING } },
    mvpFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
    proFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
    userStories: { type: Type.ARRAY, items: { type: Type.STRING } },
    roadmap: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          phase: { type: Type.STRING },
          tasks: { type: Type.STRING },
        },
      },
    },
    risks: { type: Type.ARRAY, items: { type: Type.STRING } },
    readmeMarkdown: { type: Type.STRING },
    htmlPreview: {
      type: Type.STRING,
      description: 'Complete standalone single-file HTML5 + inline CSS + inline JS interactive app',
    },
  },
};

function getServerGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isTransientHighDemandError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return /503|UNAVAILABLE|high demand|overloaded|try again later/i.test(msg);
}

async function generateProjectJsonWithGemini(
  ai: GoogleGenAI,
  opts: {
    contents: string;
    systemInstruction: string;
    responseSchema: Record<string, unknown>;
  },
): Promise<{ rawText: string; modelUsed: string }> {
  const candidateModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
  let lastError: unknown;

  for (let i = 0; i < candidateModels.length; i += 1) {
    const modelName = candidateModels[i];
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: opts.contents,
        config: {
          systemInstruction: opts.systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: opts.responseSchema,
        },
      });
      return {
        rawText: (response.text ?? '').trim(),
        modelUsed: modelName,
      };
    } catch (err) {
      lastError = err;
      if (i < candidateModels.length - 1 && isTransientHighDemandError(err)) {
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

function handleGeminiRouteError(err: unknown, res: Response): void {
  const rawMessage = err instanceof Error ? err.message : String(err ?? '');
  if (rawMessage === 'MISSING_GEMINI_API_KEY') {
    res.status(503).json({
      error:
        'AI kaliti topilmadi. Settings > Secrets bo‘limidan GEMINI_API_KEY sozlanganini tekshiring.',
    });
    return;
  }
  if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(rawMessage)) {
    res.status(403).json({
      error:
        'Gemini API kaliti yaroqsiz yoki ruxsat berilmagan. Settings > Secrets bo‘limidan kalitni tekshiring.',
    });
    return;
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(rawMessage)) {
    res.status(429).json({
      error:
        'AI so‘rov limiti vaqtincha tugadi. Birozdan so‘ng qayta urinib ko‘ring yoki Settings > Secrets da billing kalit tanlang.',
    });
    return;
  }
  if (isTransientHighDemandError(err)) {
    res.status(503).json({
      error:
        'Gemini AI serverida hozir yuklama yuqori (vaqtinchalik band). Bir necha soniyadan so‘ng qayta urinib ko‘ring.',
    });
    return;
  }
  res.status(502).json({
    error: 'AI loyiha yaratishda vaqtinchalik tarmoq xatoligi yuz berdi. Qayta urinib ko‘ring.',
  });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()) });
  });

  // Admin auth status & first-run bootstrap setup
  app.get('/api/admin/status', (_req, res) => {
    const store = readStore();
    const envOverrideActive = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const hasClaimedAdmin = Boolean(store.adminAuth);
    res.json({
      envOverrideActive,
      hasClaimedAdmin,
      requiresSetup: !envOverrideActive && !hasClaimedAdmin,
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    if (process.env.ADMIN_PASSCODE?.trim()) {
      res.status(409).json({ error: 'Admin password is managed by server environment secret' });
      return;
    }
    const store = readStore();
    if (store.adminAuth) {
      res.status(409).json({ error: 'Admin access has already been claimed' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6 || password.length > 72) {
      res.status(400).json({ error: 'Password must be 6–72 characters long' });
      return;
    }

    const { salt, hash } = hashAdminPassword(password);
    store.adminAuth = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };
    writeStore(store);

    res.status(201).json({ token: signAdminToken() });
  });

  app.post('/api/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    const store = readStore();
    if (!password || !verifyAdminPassword(password, store)) {
      res.status(401).json({ error: 'Incorrect admin password' });
      return;
    }
    res.json({ token: signAdminToken() });
  });

  // Public Upgrade Payout Config & Order Checkout
  app.get('/api/upgrade/config', (_req, res) => {
    const store = readStore();
    res.json({
      ...store.payoutConfig,
      stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
    });
  });

  app.post('/api/upgrade/orders', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const tierId = body?.tierId as PaidUpgradeTierId;
    const billingCycle = body?.billingCycle as BillingCycle;
    const currency = body?.currency as UpgradeCurrency;
    const paymentMethod = body?.paymentMethod as PaymentMethodId;
    const buyerName = sanitizeText(body?.buyerName, 80);
    const buyerContact = sanitizeText(body?.buyerContact, 100);
    const receiptNote = sanitizeText(body?.receiptNote, 180);
    const senderLast4 = sanitizeText(body?.senderLast4, 10).replace(/\D/g, '').slice(0, 4);

    if (tierId !== 'plus' && tierId !== 'pro' && tierId !== 'ultra') {
      res.status(400).json({ error: 'Invalid upgrade tier' });
      return;
    }
    if (billingCycle !== 'monthly' && billingCycle !== 'annual') {
      res.status(400).json({ error: 'Invalid billing cycle' });
      return;
    }
    if (currency !== 'UZS' && currency !== 'USD') {
      res.status(400).json({ error: 'Invalid currency' });
      return;
    }
    if (paymentMethod !== 'card_transfer' && paymentMethod !== 'card_link') {
      res.status(400).json({ error: 'Invalid payment method' });
      return;
    }
    if (buyerName.length < 2 || buyerContact.length < 3 || receiptNote.length < 3) {
      res.status(400).json({
        error: 'Ism, aloqa (Telegram/email) va chek izohi to‘liq kiritilishi shart',
      });
      return;
    }

    // Server-side authoritative pricing (never trust client price)
    const { totalDue } = getUpgradePrice(tierId, billingCycle, currency);
    const now = new Date().toISOString();
    const record: UpgradeOrderRecord = {
      id: `ORD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      tierId,
      billingCycle,
      currency,
      amount: totalDue,
      buyerName,
      buyerContact,
      paymentMethod,
      receiptNote,
      senderLast4: senderLast4.length === 4 ? senderLast4 : undefined,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };

    const store = readStore();
    store.orders = [record, ...store.orders].slice(0, 500);
    writeStore(store);

    res.status(201).json({ order: record });
  });

  app.get('/api/upgrade/orders/:id', (req, res) => {
    const id = sanitizeText(req.params.id, 30).toUpperCase();
    const store = readStore();
    const found = store.orders.find((o) => o.id === id);
    if (!found) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    res.json({ order: found });
  });

  app.post('/api/upgrade/stripe-checkout', async (req, res) => {
    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
    if (!stripeKey) {
      res.status(400).json({ error: 'Stripe hali ulanmagan' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const tierId = body?.tierId as PaidUpgradeTierId;
    const billingCycle = body?.billingCycle as BillingCycle;
    const currency = body?.currency as UpgradeCurrency;
    const buyerName = sanitizeText(body?.buyerName, 80) || 'Guest';
    const buyerContact = sanitizeText(body?.buyerContact, 100) || '';

    if (
      (tierId !== 'plus' && tierId !== 'pro' && tierId !== 'ultra') ||
      (billingCycle !== 'monthly' && billingCycle !== 'annual') ||
      (currency !== 'UZS' && currency !== 'USD')
    ) {
      res.status(400).json({ error: 'Invalid checkout parameters' });
      return;
    }

    const { totalDue } = getUpgradePrice(tierId, billingCycle, currency);
    const tierDef = getUpgradeTier(tierId);
    const originHeader = req.get('origin');
    const cleanBase =
      (originHeader && /^https?:\/\//.test(originHeader) ? originHeader : '') ||
      process.env.APP_URL ||
      `http://localhost:${PORT}`;

    const stripeCurrency = currency === 'USD' ? 'usd' : 'uzs';
    const unitAmount = totalDue * 100;

    const form = new URLSearchParams();
    form.set('mode', 'payment');
    form.set('success_url', `${cleanBase}/upgrade?upgrade_session={CHECKOUT_SESSION_ID}`);
    form.set('cancel_url', `${cleanBase}/upgrade`);
    form.set('line_items[0][price_data][currency]', stripeCurrency);
    form.set('line_items[0][price_data][product_data][name]', `${tierDef.name} (${billingCycle})`);
    form.set('line_items[0][price_data][unit_amount]', String(unitAmount));
    form.set('line_items[0][quantity]', '1');
    form.set('metadata[tierId]', tierId);
    form.set('metadata[billingCycle]', billingCycle);
    form.set('metadata[buyerName]', buyerName);
    form.set('metadata[buyerContact]', buyerContact);

    try {
      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form.toString(),
      });
      const stripeJson = (await stripeRes.json()) as {
        id?: string;
        url?: string;
        error?: { message?: string };
      };
      if (!stripeRes.ok || !stripeJson.url) {
        res.status(400).json({ error: stripeJson.error?.message || 'Stripe error' });
        return;
      }
      res.json({ id: stripeJson.id, url: stripeJson.url });
    } catch {
      res.status(500).json({ error: 'Stripe checkout request failed' });
    }
  });

  app.post('/api/upgrade/verify-stripe', async (req, res) => {
    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
    const sessionId = sanitizeText((req.body as Record<string, unknown>)?.sessionId, 120);
    if (!stripeKey || !sessionId) {
      res.status(400).json({ error: 'Missing session or Stripe key' });
      return;
    }

    try {
      const stripeRes = await fetch(
        `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
        {
          headers: { Authorization: `Bearer ${stripeKey}` },
        },
      );
      const session = (await stripeRes.json()) as {
        id?: string;
        payment_status?: string;
        amount_total?: number;
        currency?: string;
        metadata?: {
          tierId?: PaidUpgradeTierId;
          billingCycle?: BillingCycle;
          buyerName?: string;
          buyerContact?: string;
        };
      };
      if (!stripeRes.ok || session.payment_status !== 'paid') {
        res.status(402).json({ error: 'Payment not completed' });
        return;
      }

      const store = readStore();
      const existing = store.orders.find((o) => o.stripeSessionId === session.id);
      if (existing) {
        res.json({ order: existing });
        return;
      }

      const tierId: PaidUpgradeTierId =
        session.metadata?.tierId === 'plus' ||
        session.metadata?.tierId === 'pro' ||
        session.metadata?.tierId === 'ultra'
          ? session.metadata.tierId
          : 'pro';
      const billingCycle: BillingCycle =
        session.metadata?.billingCycle === 'annual' ? 'annual' : 'monthly';
      const currency: UpgradeCurrency =
        session.currency?.toUpperCase() === 'USD' ? 'USD' : 'UZS';
      const now = new Date().toISOString();

      const record: UpgradeOrderRecord = {
        id: `ORD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        tierId,
        billingCycle,
        currency,
        amount: Math.round((session.amount_total || 0) / 100),
        buyerName: session.metadata?.buyerName || 'Stripe Customer',
        buyerContact: session.metadata?.buyerContact || 'stripe',
        paymentMethod: 'stripe',
        receiptNote: `Stripe ${session.id}`,
        stripeSessionId: session.id,
        status: 'approved',
        createdAt: now,
        updatedAt: now,
      };
      store.orders = [record, ...store.orders].slice(0, 500);
      writeStore(store);

      res.json({ order: record });
    } catch {
      res.status(500).json({ error: 'Stripe verification failed' });
    }
  });

  // Protected Admin Payout & Order Management
  app.get('/api/admin/orders', requireAdminAuth, (_req, res) => {
    const store = readStore();
    res.json({
      orders: store.orders,
      payoutConfig: store.payoutConfig,
    });
  });

  app.put('/api/admin/payout-config', requireAdminAuth, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const cardHolderName = sanitizeText(body?.cardHolderName, 80);
    const rawCardNumber = sanitizeText(body?.cardNumber, 32);
    const formattedCard = formatCardNumberGroups(rawCardNumber);
    const cardNetwork = body?.cardNetwork;
    const bankName = sanitizeText(body?.bankName, 80);
    const paymentLinkUrl = sanitizeText(body?.paymentLinkUrl, 240);

    if (cardHolderName.length < 2) {
      res.status(400).json({ error: 'Karta egasi ismi kamida 2 ta belgi bo‘lishi kerak' });
      return;
    }
    if (!validateCardNumberFormat(formattedCard)) {
      res.status(400).json({ error: 'Karta raqami 16–19 raqamdan iborat va Luhn tekshiruvidan o‘tishi kerak' });
      return;
    }
    if (!isSafeHttpsUrl(paymentLinkUrl)) {
      res.status(400).json({ error: 'To‘lov havolasi faqat https:// bilan boshlanishi shart' });
      return;
    }

    const store = readStore();
    store.payoutConfig = {
      cardHolderName,
      cardNumber: formattedCard,
      cardMasked: maskCardNumber(formattedCard),
      cardNetwork:
        cardNetwork === 'Humo' || cardNetwork === 'Visa / Mastercard'
          ? cardNetwork
          : 'UzCard',
      bankName,
      paymentLinkUrl,
      acceptManualCardTransfer: body?.acceptManualCardTransfer !== false,
      acceptCardLink: Boolean(paymentLinkUrl),
      stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
      updatedAt: new Date().toISOString(),
    };
    writeStore(store);

    res.json({ payoutConfig: store.payoutConfig });
  });

  app.post('/api/admin/orders/:id/decision', requireAdminAuth, (req, res) => {
    const id = sanitizeText(req.params.id, 30).toUpperCase();
    const decision = (req.body as Record<string, unknown>)?.decision;
    if (decision !== 'approved' && decision !== 'rejected') {
      res.status(400).json({ error: 'Decision must be approved or rejected' });
      return;
    }

    const store = readStore();
    const target = store.orders.find((o) => o.id === id);
    if (!target) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    target.status = decision;
    target.updatedAt = new Date().toISOString();
    writeStore(store);

    res.json({ order: target });
  });

  // Public Contact Configuration & Direct Inbox Submission
  app.get('/api/contact/config', (_req, res) => {
    const store = readStore();
    res.json({
      ...store.contactConfig,
      emailForwardingEnabled: Boolean(process.env.RESEND_API_KEY?.trim()),
      telegramForwardingEnabled: Boolean(
        process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_CHAT_ID?.trim(),
      ),
    });
  });

  app.post('/api/contact/messages', async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = sanitizeText(body?.name, 80);
    const email = sanitizeText(body?.email, 120);
    const contactHandle = sanitizeText(body?.contactHandle, 80);
    const subject = sanitizeText(body?.subject, 120) || 'Yangi xabar (Contact)';
    const rawMessage =
      typeof body?.message === 'string' ? body.message.trim().slice(0, 2000) : '';

    if (name.length < 2 || !isValidEmailAddress(email) || rawMessage.length < 8) {
      res.status(400).json({
        error: 'Ism (min 2 belgi), to‘g‘ri email va xabar (min 8 belgi) kiritilishi shart',
      });
      return;
    }

    const store = readStore();
    const now = new Date().toISOString();
    const deliveredChannels: string[] = ['inbox'];

    // Optional Resend Email Delivery to Owner Email
    const resendKey = process.env.RESEND_API_KEY?.trim();
    if (resendKey && isValidEmailAddress(store.contactConfig.receiverEmail)) {
      try {
        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Portfolio Contact <onboarding@resend.dev>',
            to: [store.contactConfig.receiverEmail],
            reply_to: email,
            subject: `[Contact] ${subject} — ${name}`,
            text: `Yangi xabar:\nIsm: ${name}\nEmail: ${email}\nAloqa: ${contactHandle || '-'}\n\n${rawMessage}`,
          }),
        });
        if (emailRes.ok) deliveredChannels.push('email');
      } catch {
        // Non-fatal: still persisted in server inbox
      }
    }

    // Optional Telegram Bot Instant Alert
    const tgToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const tgChatId = process.env.TELEGRAM_CHAT_ID?.trim();
    if (tgToken && tgChatId) {
      try {
        const tgRes = await fetch(
          `https://api.telegram.org/bot${encodeURIComponent(tgToken)}/sendMessage`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: tgChatId,
              text: `Yangi xabar (${subject})\nIsm: ${name}\nEmail: ${email}\nAloqa: ${contactHandle || '-'}\n\n${rawMessage}`,
            }),
          },
        );
        if (tgRes.ok) deliveredChannels.push('telegram');
      } catch {
        // Non-fatal: still persisted in server inbox
      }
    }

    const record: ContactInboxMessage = {
      id: `MSG-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      name,
      email,
      contactHandle,
      subject,
      message: rawMessage,
      status: 'unread',
      deliveredChannels,
      createdAt: now,
      updatedAt: now,
    };

    store.messages = [record, ...store.messages].slice(0, 500);
    writeStore(store);

    res.status(201).json({
      message: record,
      receiverEmail: store.contactConfig.receiverEmail,
    });
  });

  // Protected Admin Contact Inbox & Contact Settings
  app.get('/api/admin/messages', requireAdminAuth, (_req, res) => {
    const store = readStore();
    res.json({
      messages: store.messages,
      contactConfig: store.contactConfig,
    });
  });

  app.put('/api/admin/contact-config', requireAdminAuth, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const receiverEmail = sanitizeText(body?.receiverEmail, 120);
    const telegramUsername = normalizeTelegramHandle(
      typeof body?.telegramUsername === 'string' ? body.telegramUsername : '',
    );
    const whatsappOrPhone = sanitizeText(body?.whatsappOrPhone, 40);

    if (!isValidEmailAddress(receiverEmail)) {
      res.status(400).json({ error: 'Valid receiving email is required' });
      return;
    }

    const store = readStore();
    store.contactConfig = {
      receiverEmail,
      telegramUsername,
      whatsappOrPhone,
      updatedAt: new Date().toISOString(),
    };
    writeStore(store);

    res.json({ contactConfig: store.contactConfig });
  });

  app.post('/api/admin/messages/:id/status', requireAdminAuth, (req, res) => {
    const id = sanitizeText(req.params.id, 30).toUpperCase();
    const status = (req.body as Record<string, unknown>)?.status as ContactMessageStatus;
    if (status !== 'unread' && status !== 'read' && status !== 'replied') {
      res.status(400).json({ error: 'Invalid message status' });
      return;
    }

    const store = readStore();
    const target = store.messages.find((m) => m.id === id);
    if (!target) {
      res.status(404).json({ error: 'Message not found' });
      return;
    }
    target.status = status;
    target.updatedAt = new Date().toISOString();
    writeStore(store);

    res.json({ message: target });
  });

  app.delete('/api/admin/messages/:id', requireAdminAuth, (req, res) => {
    const id = sanitizeText(req.params.id, 30).toUpperCase();
    const store = readStore();
    const before = store.messages.length;
    store.messages = store.messages.filter((m) => m.id !== id);
    if (store.messages.length === before) {
      res.status(404).json({ error: 'Message not found' });
      return;
    }
    writeStore(store);
    res.json({ ok: true });
  });

  // Public Member Onboarding & Automated Gmail / Apple Welcome Email Dispatch
  app.get('/api/members/welcome-info', (_req, res) => {
    const store = readStore();
    const channel = getActiveEmailChannel();
    res.json({
      siteName: store.welcomeTemplate.siteName,
      senderName: store.welcomeTemplate.senderName,
      headline: store.welcomeTemplate.headline,
      aboutSiteBody: store.welcomeTemplate.aboutSiteBody,
      autoEmailConfigured: channel !== 'none',
      activeChannel: channel,
      totalMembers: store.members.length,
    });
  });

  app.post('/api/members/join', async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const fullName = sanitizeText(body?.fullName, 80);
    const email = sanitizeText(body?.email, 120).toLowerCase();
    const rawProvider = body?.preferredProvider;
    const preferredProvider: MemberAccountProvider | undefined =
      rawProvider === 'gmail' || rawProvider === 'apple' || rawProvider === 'email'
        ? rawProvider
        : undefined;

    if (fullName.length < 2 || !isValidEmailAddress(email)) {
      res.status(400).json({
        error: 'Ism (kamida 2 belgi) va to‘g‘ri Gmail / Apple (iCloud) manzili kiritilishi shart',
      });
      return;
    }

    const store = readStore();
    const provider = detectAccountProvider(email, preferredProvider);
    const originHeader = req.get('origin');
    const siteUrl =
      (originHeader && /^https?:\/\//.test(originHeader) ? originHeader : '') ||
      process.env.APP_URL ||
      `http://localhost:${PORT}`;

    const welcomeContent = buildWelcomeEmailContent(
      fullName,
      provider,
      store.welcomeTemplate,
      siteUrl,
    );

    const dispatchResult = await dispatchTransactionalEmail({
      toEmail: email,
      senderName: store.welcomeTemplate.senderName,
      replyToEmail: store.welcomeTemplate.senderEmail,
      subject: welcomeContent.subject,
      text: welcomeContent.text,
      html: welcomeContent.html,
    });

    const existingIdx = store.members.findIndex((m) => m.email.toLowerCase() === email);
    const now = new Date().toISOString();
    const record: MemberJoinRecord = {
      id: existingIdx >= 0 ? store.members[existingIdx].id : `MEM-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      fullName,
      email,
      provider,
      deliveryStatus: dispatchResult.status,
      deliveryChannel: dispatchResult.channel,
      deliveryNote: dispatchResult.note,
      welcomeSubject: welcomeContent.subject,
      welcomeBodyText: welcomeContent.text,
      joinedAt: now,
    };

    if (existingIdx >= 0) {
      store.members.splice(existingIdx, 1);
    }
    store.members = [record, ...store.members].slice(0, 1000);
    writeStore(store);

    res.status(existingIdx >= 0 ? 200 : 201).json({
      member: record,
      autoEmailConfigured: getActiveEmailChannel() !== 'none',
    });
  });

  // Protected Admin Members & Welcome Template Management
  app.get('/api/admin/members', requireAdminAuth, (_req, res) => {
    const store = readStore();
    const channel = getActiveEmailChannel();
    res.json({
      members: store.members,
      welcomeTemplate: store.welcomeTemplate,
      autoEmailConfigured: channel !== 'none',
      activeChannel: channel,
    });
  });

  app.put('/api/admin/welcome-template', requireAdminAuth, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const siteName = sanitizeText(body?.siteName, 100);
    const senderName = sanitizeText(body?.senderName, 80);
    const senderEmail = sanitizeText(body?.senderEmail, 120);
    const subjectTemplate = sanitizeText(body?.subjectTemplate, 160);
    const headline = sanitizeText(body?.headline, 120);
    const aboutSiteBody =
      typeof body?.aboutSiteBody === 'string' ? body.aboutSiteBody.trim().slice(0, 1500) : '';

    if (siteName.length < 2 || headline.length < 2 || aboutSiteBody.length < 15) {
      res.status(400).json({
        error: 'Sayt nomi, sarlavha va sayt haqida matn to‘liq kiritilishi shart',
      });
      return;
    }
    if (senderEmail && !isValidEmailAddress(senderEmail)) {
      res.status(400).json({ error: 'Yuboruvchi email manzili noto‘g‘ri' });
      return;
    }

    const store = readStore();
    store.welcomeTemplate = {
      siteName,
      senderName: senderName || store.welcomeTemplate.senderName,
      senderEmail: senderEmail || store.welcomeTemplate.senderEmail,
      subjectTemplate: subjectTemplate || store.welcomeTemplate.subjectTemplate,
      headline,
      aboutSiteBody,
      updatedAt: new Date().toISOString(),
    };
    writeStore(store);

    res.json({ welcomeTemplate: store.welcomeTemplate });
  });

  app.post('/api/admin/members/:id/resend', requireAdminAuth, async (req, res) => {
    const id = sanitizeText(req.params.id, 30).toUpperCase();
    const store = readStore();
    const target = store.members.find((m) => m.id === id);
    if (!target) {
      res.status(404).json({ error: 'Member not found' });
      return;
    }

    const originHeader = req.get('origin');
    const siteUrl =
      (originHeader && /^https?:\/\//.test(originHeader) ? originHeader : '') ||
      process.env.APP_URL ||
      `http://localhost:${PORT}`;

    const welcomeContent = buildWelcomeEmailContent(
      target.fullName,
      target.provider,
      store.welcomeTemplate,
      siteUrl,
    );

    const dispatchResult = await dispatchTransactionalEmail({
      toEmail: target.email,
      senderName: store.welcomeTemplate.senderName,
      replyToEmail: store.welcomeTemplate.senderEmail,
      subject: welcomeContent.subject,
      text: welcomeContent.text,
      html: welcomeContent.html,
    });

    target.deliveryStatus = dispatchResult.status;
    target.deliveryChannel = dispatchResult.channel;
    target.deliveryNote = dispatchResult.note;
    target.welcomeSubject = welcomeContent.subject;
    target.welcomeBodyText = welcomeContent.text;
    writeStore(store);

    res.json({ member: target });
  });

  app.delete('/api/admin/members/:id', requireAdminAuth, (req, res) => {
    const id = sanitizeText(req.params.id, 30).toUpperCase();
    const store = readStore();
    const before = store.members.length;
    store.members = store.members.filter((m) => m.id !== id);
    if (store.members.length === before) {
      res.status(404).json({ error: 'Member not found' });
      return;
    }
    writeStore(store);
    res.json({ ok: true });
  });

  // Search Engine Optimization (Google, Yandex, Bing, IndexNow) Helpers & Endpoints
  function resolveRequestBaseUrl(req: Request): string {
    const envAppUrl = process.env.APP_URL ? normalizeSafeSiteUrl(process.env.APP_URL) : '';
    const forwardedHost = sanitizeText(req.get('x-forwarded-host') || req.get('host'), 120);
    const cleanHost = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(forwardedHost) ? forwardedHost : '';
    const rawProto = sanitizeText(req.get('x-forwarded-proto') || req.protocol, 10).toLowerCase();
    const proto = rawProto === 'https' ? 'https' : 'http';
    if (cleanHost) {
      // Preserve localhost host during local verification; prefer APP_URL on cloud host mismatch
      if (cleanHost.startsWith('localhost:') || cleanHost.startsWith('127.0.0.1:')) {
        return `${proto}://${cleanHost}`;
      }
      if (envAppUrl) return envAppUrl;
      return `${proto}://${cleanHost}`;
    }
    return envAppUrl || `http://localhost:${PORT}`;
  }

  function getEffectiveSeoConfig(store: PortalStoreState): SeoConfig {
    const envGoogle = sanitizeVerificationToken(process.env.GOOGLE_SITE_VERIFICATION);
    const envYandex = sanitizeVerificationToken(process.env.YANDEX_VERIFICATION);
    const envBing = sanitizeVerificationToken(process.env.BING_VERIFICATION);
    const envIndexNow = sanitizeVerificationToken(process.env.INDEXNOW_KEY);
    return {
      ...store.seoConfig,
      googleVerificationCode: envGoogle || store.seoConfig.googleVerificationCode,
      yandexVerificationCode: envYandex || store.seoConfig.yandexVerificationCode,
      bingVerificationCode: envBing || store.seoConfig.bingVerificationCode,
      indexNowKey:
        envIndexNow && /^[a-f0-9]{16,64}$/.test(envIndexNow)
          ? envIndexNow
          : store.seoConfig.indexNowKey,
    };
  }

  function injectSeoIntoHtml(html: string, req: Request, store: PortalStoreState): string {
    const baseUrl = resolveRequestBaseUrl(req);
    const seo = getEffectiveSeoConfig(store);
    const sectionId = resolveSectionFromLocation(req.path, '');
    const meta = getRouteSeoMeta(sectionId, seo, baseUrl);
    const ogImageUrl = `${baseUrl}/src/assets/images/gallery_spatial_orb_1796479353145.jpg`;

    const dynamicHeadTags = [
      `<link rel="canonical" href="${escapeHtml(meta.canonicalUrl)}" />`,
      `<meta property="og:url" content="${escapeHtml(meta.canonicalUrl)}" />`,
      seo.googleVerificationCode
        ? `<meta name="google-site-verification" content="${escapeHtml(seo.googleVerificationCode)}" />`
        : '',
      seo.yandexVerificationCode
        ? `<meta name="yandex-verification" content="${escapeHtml(seo.yandexVerificationCode)}" />`
        : '',
      seo.bingVerificationCode
        ? `<meta name="msvalidate.01" content="${escapeHtml(seo.bingVerificationCode)}" />`
        : '',
    ]
      .filter(Boolean)
      .join('\n    ');

    const jsonLdTag = `<script type="application/ld+json">${buildSchemaOrgJsonLd(sectionId, seo, baseUrl)}</script>`;

    const navLinks = getPublicIndexableRoutes()
      .slice(0, 14)
      .map((r) => `<a href="${escapeHtml(r.path)}">${escapeHtml(r.label)}</a>`)
      .join(' · ');

    const ssrFallback = `<noscript><main style="max-width:760px;margin:40px auto;padding:20px;font-family:sans-serif;line-height:1.6;"><h1>${escapeHtml(meta.title)}</h1><p>${escapeHtml(meta.description)}</p><nav aria-label="Sayt bo‘limlari">${navLinks}</nav></main></noscript>`;

    return html
      .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(meta.title)}</title>`)
      .replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="description" content="${escapeHtml(meta.description)}" />`,
      )
      .replace(
        /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="keywords" content="${escapeHtml(seo.keywords)}" />`,
      )
      .replace(
        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
      )
      .replace(
        /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
      )
      .replace(
        /<meta\s+property="og:site_name"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:site_name" content="${escapeHtml(seo.siteName)}" />`,
      )
      .replace(
        /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:image" content="${escapeHtml(ogImageUrl)}" />`,
      )
      .replace(
        /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
      )
      .replace(
        /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
      )
      .replace(
        /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />`,
      )
      .replace('<!-- SEO_DYNAMIC_META -->', dynamicHeadTags)
      .replace('<!-- SEO_DYNAMIC_JSONLD -->', jsonLdTag)
      .replace('<!-- SEO_DYNAMIC_FALLBACK -->', ssrFallback);
  }

  app.get('/robots.txt', (req, res) => {
    const baseUrl = resolveRequestBaseUrl(req);
    res.type('text/plain; charset=utf-8').send(buildRobotsTxt(baseUrl));
  });

  app.get('/sitemap.xml', (req, res) => {
    const store = readStore();
    const baseUrl = resolveRequestBaseUrl(req);
    res
      .type('application/xml; charset=utf-8')
      .send(buildSitemapXml(baseUrl, store.seoConfig.updatedAt));
  });

  app.get('/site.webmanifest', (_req, res) => {
    const store = readStore();
    const seo = getEffectiveSeoConfig(store);
    res.type('application/manifest+json; charset=utf-8').json({
      name: seo.siteName,
      short_name: 'Prepare to University 2027-2035',
      description: seo.defaultDescription,
      start_url: '/',
      display: 'standalone',
      background_color: '#070b14',
      theme_color: '#0f172a',
      lang: 'uz',
      icons: [
        {
          src: '/src/assets/images/gallery_spatial_orb_1796479353145.jpg',
          sizes: '512x512',
          type: 'image/jpeg',
        },
      ],
    });
  });

  // IndexNow Ownership Verification File (Yandex & Bing Instant Indexing)
  app.get(/^\/([a-f0-9]{16,64})\.txt$/, (req, res, next) => {
    const store = readStore();
    const effective = getEffectiveSeoConfig(store);
    const requestedKey = req.path.replace(/^\/|\.txt$/g, '');
    if (requestedKey !== effective.indexNowKey) {
      next();
      return;
    }
    res.type('text/plain; charset=utf-8').send(effective.indexNowKey);
  });

  app.get('/api/seo/public', (req, res) => {
    const store = readStore();
    const seo = getEffectiveSeoConfig(store);
    const baseUrl = resolveRequestBaseUrl(req);
    res.json({
      baseUrl,
      siteName: seo.siteName,
      defaultTitle: seo.defaultTitle,
      defaultDescription: seo.defaultDescription,
      sitemapUrl: `${baseUrl}/sitemap.xml`,
      robotsUrl: `${baseUrl}/robots.txt`,
      routesCount: getPublicIndexableRoutes().length,
    });
  });

  app.get('/api/admin/seo-config', requireAdminAuth, (req, res) => {
    const store = readStore();
    const seo = getEffectiveSeoConfig(store);
    const baseUrl = resolveRequestBaseUrl(req);
    res.json({
      seoConfig: seo,
      baseUrl,
      sitemapUrl: `${baseUrl}/sitemap.xml`,
      robotsUrl: `${baseUrl}/robots.txt`,
      indexNowKeyUrl: `${baseUrl}/${seo.indexNowKey}.txt`,
      indexedRoutes: getPublicIndexableRoutes(),
    });
  });

  app.put('/api/admin/seo-config', requireAdminAuth, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const siteName = sanitizeText(body?.siteName, 80);
    const defaultTitle = sanitizeText(body?.defaultTitle, 90);
    const defaultDescription = sanitizeText(body?.defaultDescription, 220);
    const keywords = sanitizeText(body?.keywords, 300);
    const googleVerificationCode = sanitizeVerificationToken(body?.googleVerificationCode);
    const yandexVerificationCode = sanitizeVerificationToken(body?.yandexVerificationCode);
    const bingVerificationCode = sanitizeVerificationToken(body?.bingVerificationCode);

    if (siteName.length < 2 || defaultTitle.length < 10 || defaultDescription.length < 30) {
      res.status(400).json({
        error: 'Sayt nomi, SEO sarlavha (min 10 belgi) va tavsif (min 30 belgi) kiritilishi shart',
      });
      return;
    }

    const store = readStore();
    store.seoConfig = {
      ...store.seoConfig,
      siteName,
      defaultTitle,
      defaultDescription,
      keywords: keywords || store.seoConfig.keywords,
      googleVerificationCode,
      yandexVerificationCode,
      bingVerificationCode,
      updatedAt: new Date().toISOString(),
    };
    writeStore(store);

    res.json({ seoConfig: getEffectiveSeoConfig(store) });
  });

  app.post('/api/admin/seo-indexnow', requireAdminAuth, async (req, res) => {
    const store = readStore();
    const seo = getEffectiveSeoConfig(store);
    const baseUrl = resolveRequestBaseUrl(req);
    const parsed = new URL(baseUrl);
    if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
      res.json({
        ok: true,
        localMode: true,
        message:
          'IndexNow so‘rovi tayyor. Sayt ommaviy domenga chiqqanda Yandex va Bingga avtomatik yuboriladi.',
        submittedUrls: getPublicIndexableRoutes().map((r) => `${baseUrl}${r.path}`),
      });
      return;
    }

    const urlList = getPublicIndexableRoutes().map((r) => `${baseUrl}${r.path}`);
    const payload = {
      host: parsed.host,
      key: seo.indexNowKey,
      keyLocation: `${baseUrl}/${seo.indexNowKey}.txt`,
      urlList,
    };

    const results: Array<{ engine: string; status: number; ok: boolean }> = [];
    for (const target of [
      { engine: 'Yandex IndexNow', url: 'https://yandex.com/indexnow' },
      { engine: 'IndexNow Global (Bing/DuckDuckGo)', url: 'https://api.indexnow.org/indexnow' },
    ]) {
      try {
        const pingRes = await fetch(target.url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: JSON.stringify(payload),
        });
        results.push({ engine: target.engine, status: pingRes.status, ok: pingRes.ok });
      } catch {
        results.push({ engine: target.engine, status: 0, ok: false });
      }
    }

    res.json({
      ok: results.some((r) => r.ok),
      localMode: false,
      results,
      submittedUrls: urlList,
    });
  });

  // Built-in Server-Side Gemini AI Project Builder & Conversational Architect
  app.get('/api/ai/projects/status', (_req, res) => {
    res.json({
      configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      model: 'gemini-4-hydrogen',
    });
  });

  app.post('/api/ai/projects/generate', async (req, res) => {
    const validated = validateAiGeneratePayload(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }

    try {
      const ai = getServerGeminiClient();
      const { rawText, modelUsed } = await generateProjectJsonWithGemini(ai, {
        contents: buildProjectGenerationPrompt(validated.data),
        systemInstruction:
          'Sen sayt ichidagi professional Senior Full-Stack Architect va UI Designer AI san. Foydalanuvchi g‘oyasidan to‘liq loyiha rejasi (brief) va tashqi kutubxonalarsiz haqiqiy ishlaydigan interaktiv single-file HTML5+CSS+JS ilova yarat.',
        responseSchema: PROJECT_BRIEF_RESPONSE_SCHEMA,
      });

      if (!rawText) {
        res.status(502).json({ error: 'AI bo‘sh javob qaytardi. Qayta urinib ko‘ring.' });
        return;
      }

      const parsedJson = JSON.parse(rawText) as unknown;
      const project = normalizeAiProjectResponse(parsedJson, validated.data);
      res.json({ project, model: modelUsed });
    } catch (err) {
      handleGeminiRouteError(err, res);
    }
  });

  app.post('/api/ai/projects/chat', async (req, res) => {
    const validated = validateAiChatPayload(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }

    try {
      const ai = getServerGeminiClient();
      const { rawText, modelUsed } = await generateProjectJsonWithGemini(ai, {
        contents: buildProjectChatPrompt(validated.data),
        systemInstruction:
          'Sen sayt ichidagi interaktiv AI Loyiha Yaratuvchisan. Foydalanuvchi bilan suhbatlashib, uning talabiga ko‘ra loyiha tuzilmasini va ishlaydigan HTML5+CSS+JS kodini yaratasan yoki yangilaysan. Har doim JSON formatda { reply, project } qaytar.',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: 'Friendly concise response in Uzbek explaining what was built or updated',
            },
            project: PROJECT_BRIEF_RESPONSE_SCHEMA,
          },
        },
      });

      if (!rawText) {
        res.status(502).json({ error: 'AI javob bera olmadi. Qayta urinib ko‘ring.' });
        return;
      }

      const parsed = JSON.parse(rawText) as { reply?: unknown; project?: unknown };
      const cp = validated.data.currentProject;
      const fallbackInput = {
        topic: cp?.topic || validated.data.message.slice(0, 80),
        goal: cp?.goal || validated.data.message,
        audience: cp?.audience || 'Talabalar va foydalanuvchilar',
        projectType: cp?.projectType || 'App',
        category: cp?.category || 'talim',
        style: cp?.style || 'glass',
        pages: cp?.pages?.length ? cp.pages : ['Home', 'Workspace', 'About'],
        stack: cp?.stack?.length ? cp.stack : ['HTML5', 'CSS3', 'JavaScript'],
      };
      const project = normalizeAiProjectResponse(parsed.project, fallbackInput);
      const reply =
        typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply.trim()
          : `${project.name} loyihasi yaratildi va Preview oynasiga yuklandi.`;

      res.json({ reply, project, model: modelUsed });
    } catch (err) {
      handleGeminiRouteError(err, res);
    }
  });

  // Server-Side Gemini AI: CDI Test Post-Exam Error Analyzer
  app.post('/api/ai/cdi/analyze-errors', async (req, res) => {
    const validated = validateAnalyzeErrorsPayload(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }

    try {
      const ai = getServerGeminiClient();
      const { rawText, modelUsed } = await generateProjectJsonWithGemini(ai, {
        contents: buildCdiAnalyzeErrorsPrompt(validated.data),
        systemInstruction:
          "Sen IELTS, HSK, TRKI, TÖMER, DELF va Milliy Sertifikat bo'yicha tajribali pedagog va CDI imtihon mentorisan. Foydalanuvchining xato javoblarini matn kontekstiga tayangan holda iliq, tushunarli va aniq O'ZBEK tilida tahlil qilib ber.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallFeedbackUz: {
              type: Type.STRING,
              description: 'Encouraging summary in Uzbek explaining performance patterns',
            },
            strengthsUz: {
              type: Type.STRING,
              description: 'Positive strengths noticed in Uzbek',
            },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  questionId: { type: Type.STRING },
                  whyWrongUz: {
                    type: Type.STRING,
                    description: 'Why the user answer was wrong in Uzbek',
                  },
                  ruleUz: {
                    type: Type.STRING,
                    description: 'Exact grammar, reading, or vocabulary rule in Uzbek',
                  },
                  tipUz: {
                    type: Type.STRING,
                    description: 'Actionable tip in Uzbek to avoid this mistake next time',
                  },
                },
              },
            },
          },
        },
      });

      if (!rawText) {
        res.status(502).json({ error: 'Gemini AI bo‘sh javob qaytardi. Qayta urinib ko‘ring.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        overallFeedbackUz?: unknown;
        strengthsUz?: unknown;
        items?: unknown;
      };
      const items = Array.isArray(parsed.items)
        ? parsed.items.map((item, idx) => {
            const entry = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
            const fallbackQid = validated.data.mistakes[idx]?.questionId ?? `q-${idx + 1}`;
            return {
              questionId:
                typeof entry.questionId === 'string' && entry.questionId.trim()
                  ? entry.questionId.trim()
                  : fallbackQid,
              whyWrongUz:
                typeof entry.whyWrongUz === 'string' ? entry.whyWrongUz.trim() : '',
              ruleUz: typeof entry.ruleUz === 'string' ? entry.ruleUz.trim() : '',
              tipUz: typeof entry.tipUz === 'string' ? entry.tipUz.trim() : '',
            };
          })
        : [];

      res.json({
        analysis: {
          overallFeedbackUz:
            typeof parsed.overallFeedbackUz === 'string'
              ? parsed.overallFeedbackUz.trim()
              : 'Xatolar tahlili tayyor.',
          strengthsUz:
            typeof parsed.strengthsUz === 'string' ? parsed.strengthsUz.trim() : '',
          items,
        },
        model: modelUsed,
      });
    } catch (err) {
      handleGeminiRouteError(err, res);
    }
  });

  // Server-Side Gemini AI: 7-Language CDI Writing Checker & Corrector
  app.post('/api/ai/cdi/check-writing', async (req, res) => {
    const validated = validateCheckWritingPayload(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }

    try {
      const ai = getServerGeminiClient();
      const { rawText, modelUsed } = await generateProjectJsonWithGemini(ai, {
        contents: buildCdiCheckWritingPrompt(validated.data),
        systemInstruction:
          "Sen xalqaro til eksperti va IELTS/CEFR Writing ekzaminatorisan. Talabaning yozgan matnini tekshir: baholash va xato izohlarini O'ZBEK tilida yoz, to'g'irlangan mukammal variantni (correctedVersion) esa maqsadli tilning o'zida (jumladan arab tili bo'lsa to'g'ri arab imlosida) taqdim et.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            cefrLevel: {
              type: Type.STRING,
              description: 'CEFR level A1, A2, B1, B2, C1, or C2',
            },
            ieltsBand: {
              type: Type.STRING,
              description: 'Equivalent band score from 1.0 to 9.0',
            },
            overallScorePct: {
              type: Type.NUMBER,
              description: 'Numeric percentage score 0-100',
            },
            overallFeedbackUz: {
              type: Type.STRING,
              description: 'Encouraging structured feedback in Uzbek',
            },
            mistakes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: {
                    type: Type.STRING,
                    description: 'One of Grammar, Spelling, Vocabulary, Coherence',
                  },
                  original: { type: Type.STRING },
                  correction: { type: Type.STRING },
                  explanationUz: { type: Type.STRING },
                },
              },
            },
            correctedVersion: {
              type: Type.STRING,
              description: 'Cleanly rewritten and improved essay in the target language',
            },
            improvements: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phrase: { type: Type.STRING },
                  reasonUz: { type: Type.STRING },
                },
              },
            },
          },
        },
      });

      if (!rawText) {
        res.status(502).json({ error: 'Gemini AI bo‘sh javob qaytardi. Qayta urinib ko‘ring.' });
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      const validCats = new Set(['Grammar', 'Spelling', 'Vocabulary', 'Coherence']);
      const mistakes = Array.isArray(parsed.mistakes)
        ? parsed.mistakes.map((raw) => {
            const m = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
            const rawCat = typeof m.category === 'string' ? m.category.trim() : 'Grammar';
            const category = validCats.has(rawCat)
              ? (rawCat as 'Grammar' | 'Spelling' | 'Vocabulary' | 'Coherence')
              : 'Grammar';
            return {
              category,
              original: typeof m.original === 'string' ? m.original.trim() : '',
              correction: typeof m.correction === 'string' ? m.correction.trim() : '',
              explanationUz: typeof m.explanationUz === 'string' ? m.explanationUz.trim() : '',
            };
          })
        : [];
      const improvements = Array.isArray(parsed.improvements)
        ? parsed.improvements.map((raw) => {
            const imp = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
            return {
              phrase: typeof imp.phrase === 'string' ? imp.phrase.trim() : '',
              reasonUz: typeof imp.reasonUz === 'string' ? imp.reasonUz.trim() : '',
            };
          })
        : [];

      res.json({
        report: {
          cefrLevel: typeof parsed.cefrLevel === 'string' ? parsed.cefrLevel.trim() : 'B2',
          ieltsBand: typeof parsed.ieltsBand === 'string' ? parsed.ieltsBand.trim() : '6.5',
          overallScorePct:
            typeof parsed.overallScorePct === 'number'
              ? Math.max(0, Math.min(100, Math.round(parsed.overallScorePct)))
              : 72,
          overallFeedbackUz:
            typeof parsed.overallFeedbackUz === 'string'
              ? parsed.overallFeedbackUz.trim()
              : 'Matn tahlili yakunlandi.',
          mistakes,
          correctedVersion:
            typeof parsed.correctedVersion === 'string'
              ? parsed.correctedVersion.trim()
              : validated.data.essayText,
          improvements,
        },
        model: modelUsed,
      });
    } catch (err) {
      handleGeminiRouteError(err, res);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        const rawHtml = fs.readFileSync(indexPath, 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const store = readStore();
        const finalHtml = injectSeoIntoHtml(transformed, req, store);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(finalHtml);
      } catch (e) {
        next(e);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res) => {
      const indexPath = path.resolve(distDir, 'index.html');
      const rawHtml = fs.readFileSync(indexPath, 'utf8');
      const store = readStore();
      const finalHtml = injectSeoIntoHtml(rawHtml, req, store);
      res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).send(finalHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void createServer();
