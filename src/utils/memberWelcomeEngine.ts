export type MemberAccountProvider = 'gmail' | 'apple' | 'email';

export type WelcomeEmailDeliveryStatus = 'sent' | 'queued_missing_config' | 'failed';

export type WelcomeEmailChannel = 'smtp' | 'resend' | 'none';

export interface WelcomeTemplateConfig {
  siteName: string;
  senderName: string;
  senderEmail: string;
  subjectTemplate: string;
  headline: string;
  aboutSiteBody: string;
  updatedAt?: string;
}

export interface MemberJoinRecord {
  id: string;
  fullName: string;
  email: string;
  provider: MemberAccountProvider;
  deliveryStatus: WelcomeEmailDeliveryStatus;
  deliveryChannel: WelcomeEmailChannel;
  deliveryNote: string;
  welcomeSubject: string;
  welcomeBodyText: string;
  joinedAt: string;
}

export interface MemberWelcomePublicInfo {
  siteName: string;
  senderName: string;
  headline: string;
  aboutSiteBody: string;
  autoEmailConfigured: boolean;
  activeChannel: WelcomeEmailChannel;
  totalMembers: number;
}

export const DEFAULT_WELCOME_TEMPLATE: WelcomeTemplateConfig = {
  siteName: 'Prepare to University 2027-2035 Global Education & Portfolio Hub',
  senderName: 'Prepare to University 2027-2035 Portal Jamoasi',
  senderEmail: 'qxamidov047@gmail.com',
  subjectTemplate: 'Xush kelibsiz, {{name}}! {{siteName}} haqida to‘liq ma’lumot',
  headline: 'Saytimizga xush kelibsiz!',
  aboutSiteBody:
    'Siz Prepare to University 2027-2035 global ta’lim va shaxsiy ekotizimiga muvaffaqiyatli qo‘shildingiz. Platformada dunyoning Top 2,000 ta universiteti va grant kalkulyatori, 250 ta davlat ensiklopediyasi, IELTS/SAT/CEFR/AP amaliy laboratoriyasi, hamda Plus/Pro/Ultra kengaytirilgan imkoniyatlaridan foydalanishingiz mumkin.',
};

const APPLE_MAIL_DOMAINS = new Set([
  'icloud.com',
  'me.com',
  'mac.com',
  'privaterelay.appleid.com',
]);

const GMAIL_DOMAINS = new Set(['gmail.com', 'googlemail.com']);

export function detectAccountProvider(
  email: string,
  preferred?: MemberAccountProvider,
): MemberAccountProvider {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.lastIndexOf('@');
  if (atIndex === -1) {
    return preferred ?? 'email';
  }
  const domain = normalized.slice(atIndex + 1);
  if (GMAIL_DOMAINS.has(domain)) return 'gmail';
  if (APPLE_MAIL_DOMAINS.has(domain)) return 'apple';
  if (preferred === 'gmail' || preferred === 'apple') {
    return preferred;
  }
  return 'email';
}

export function formatProviderLabel(provider: MemberAccountProvider): string {
  if (provider === 'gmail') return 'Gmail Account';
  if (provider === 'apple') return 'Apple Account (iCloud)';
  return 'Email';
}

export function escapeHtml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function normalizeSafeSiteUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().replace(/\/$/, '');
    }
  } catch {
    // ignore invalid URL
  }
  return '';
}

export function buildWelcomeEmailContent(
  memberName: string,
  provider: MemberAccountProvider,
  template: WelcomeTemplateConfig,
  siteUrl: string,
): { subject: string; text: string; html: string } {
  const cleanName = memberName.trim() || 'Mehmon';
  const cleanSite = template.siteName.trim() || DEFAULT_WELCOME_TEMPLATE.siteName;
  const cleanHeadline = template.headline.trim() || DEFAULT_WELCOME_TEMPLATE.headline;
  const cleanBody = template.aboutSiteBody.trim() || DEFAULT_WELCOME_TEMPLATE.aboutSiteBody;
  const cleanSender = template.senderName.trim() || DEFAULT_WELCOME_TEMPLATE.senderName;
  const safeUrl = normalizeSafeSiteUrl(siteUrl);

  const subject = (template.subjectTemplate || DEFAULT_WELCOME_TEMPLATE.subjectTemplate)
    .replaceAll('{{name}}', cleanName)
    .replaceAll('{{siteName}}', cleanSite)
    .slice(0, 160);

  const providerLine =
    provider === 'gmail'
      ? 'Google / Gmail hisobingiz orqali ulanganingiz uchun rahmat.'
      : provider === 'apple'
        ? 'Apple Account (iCloud) hisobingiz orqali ulanganingiz uchun rahmat.'
        : 'Elektron pochtangiz orqali ulanganingiz uchun rahmat.';

  const textLines = [
    `Assalomu alaykum, ${cleanName}!`,
    '',
    `${cleanHeadline} — ${cleanSite}`,
    providerLine,
    '',
    'Saytimiz haqida:',
    cleanBody,
    '',
    'Asosiy bo‘limlar:',
    '• Universities (Top 2000 universitetlar, IELTS/SAT/AP va grant kalkulyatori)',
    '• Flags & Countries (250 davlat iqtisodiyoti, madaniyati, tarixi va xavfsizligi)',
    '• Study Hub & Practice Lab (IELTS, SAT, CEFR, AP, Math va Science)',
    '• Upgrade & Aloqa (Plus/Pro/Ultra rejalari va to‘g‘ridan-to‘g‘ri bog‘lanish)',
    safeUrl ? `\nSaytga o‘tish: ${safeUrl}` : '',
    `\nHurmat bilan,\n${cleanSender}`,
  ].filter(Boolean);

  const html = `<!doctype html>
<html lang="uz">
<body style="margin:0;padding:24px;background:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#e2e8f0;">
  <div style="max-width:580px;margin:0 auto;background:#1e293b;border:1px solid rgba(255,255,255,0.14);border-radius:20px;padding:28px;">
    <p style="margin:0 0 8px 0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#38bdf8;font-weight:700;">${escapeHtml(cleanSite)}</p>
    <h1 style="margin:0 0 12px 0;font-size:22px;color:#ffffff;">${escapeHtml(cleanHeadline)}</h1>
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#cbd5e1;">Assalomu alaykum, <strong>${escapeHtml(cleanName)}</strong>! ${escapeHtml(providerLine)}</p>
    <div style="background:rgba(15,23,42,0.55);border-radius:14px;padding:16px;margin:16px 0;font-size:14px;line-height:1.65;color:#e2e8f0;">
      ${escapeHtml(cleanBody)}
    </div>
    <ul style="margin:0 0 18px 18px;padding:0;font-size:13px;line-height:1.7;color:#cbd5e1;">
      <li><strong>Universities:</strong> Top 2,000 universitet, kirish talablari va grant kalkulyatori</li>
      <li><strong>Flags &amp; Countries:</strong> 250 davlat bayroqlari, iqtisodiyot, tarix va xavfsizlik maqolalari</li>
      <li><strong>Upgrade &amp; Aloqa:</strong> Plus/Pro/Ultra kuchaytirish rejalari va to‘g‘ridan-to‘g‘ri bog‘lanish</li>
    </ul>
    ${safeUrl ? `<p style="margin:18px 0 0 0;"><a href="${escapeHtml(safeUrl)}" style="display:inline-block;padding:10px 18px;background:#0284c7;color:#ffffff;text-decoration:none;border-radius:999px;font-size:13px;font-weight:600;">Saytga kirish</a></p>` : ''}
    <p style="margin:22px 0 0 0;font-size:12px;color:#94a3b8;">Hurmat bilan, ${escapeHtml(cleanSender)}</p>
  </div>
</body>
</html>`;

  return {
    subject,
    text: textLines.join('\n'),
    html,
  };
}

export function summarizeWelcomeDeliveries(members: readonly MemberJoinRecord[]): {
  totalCount: number;
  gmailCount: number;
  appleCount: number;
  sentCount: number;
  queuedCount: number;
} {
  let gmailCount = 0;
  let appleCount = 0;
  let sentCount = 0;
  let queuedCount = 0;

  for (const m of members) {
    if (m.provider === 'gmail') gmailCount += 1;
    if (m.provider === 'apple') appleCount += 1;
    if (m.deliveryStatus === 'sent') sentCount += 1;
    if (m.deliveryStatus === 'queued_missing_config') queuedCount += 1;
  }

  return {
    totalCount: members.length,
    gmailCount,
    appleCount,
    sentCount,
    queuedCount,
  };
}
