export type ContactMessageStatus = 'unread' | 'read' | 'replied';

export interface ContactInboxMessage {
  id: string;
  name: string;
  email: string;
  contactHandle: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  deliveredChannels: string[];
  createdAt: string;
  updatedAt: string;
}

export interface OwnerContactConfig {
  receiverEmail: string;
  telegramUsername: string;
  whatsappOrPhone: string;
  updatedAt?: string;
}

export interface ContactPublicConfigResponse extends OwnerContactConfig {
  emailForwardingEnabled: boolean;
  telegramForwardingEnabled: boolean;
}

export function isValidEmailAddress(raw: string): boolean {
  const trimmed = raw.trim();
  return trimmed.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function normalizeTelegramHandle(raw: string): string {
  const stripped = raw
    .trim()
    .replace(/^https?:\/\/t\.me\//i, '')
    .replace(/^@+/, '')
    .replace(/[^A-Za-z0-9_]/g, '')
    .slice(0, 32);
  if (stripped.length < 3) return '';
  return `@${stripped}`;
}

export function buildTelegramUserUrl(rawHandle: string): string {
  const normalized = normalizeTelegramHandle(rawHandle);
  if (!normalized) return '';
  return `https://t.me/${normalized.slice(1)}`;
}

export function buildMailtoReplyHref(
  toEmail: string,
  subject: string,
  body = '',
): string {
  if (!isValidEmailAddress(toEmail)) return '';
  const cleanEmail = toEmail.trim();
  const params = new URLSearchParams();
  if (subject.trim()) params.set('subject', subject.trim().slice(0, 120));
  if (body.trim()) params.set('body', body.trim().slice(0, 800));
  const qs = params.toString();
  return qs ? `mailto:${cleanEmail}?${qs}` : `mailto:${cleanEmail}`;
}

export function countUnreadInboxMessages(messages: readonly ContactInboxMessage[]): number {
  let count = 0;
  for (const m of messages) {
    if (m.status === 'unread') count += 1;
  }
  return count;
}
