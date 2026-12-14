import type { StudyLanguageCode } from './communityExperienceEngine';

export type IntegrationHubCategory =
  | 'ALL'
  | 'Messaging & Alerts'
  | 'AI & Grading'
  | 'Calendar & Events'
  | 'Data & Backup';

export type HubConnectorStatus = 'Connected' | 'Ready' | 'Disabled';

export interface TelegramConnectorSettings {
  botToken: string;
  chatId: string;
  enabled: boolean;
  forwardContact: boolean;
  forwardEvents: boolean;
  forwardMilestones: boolean;
  lastTestedAt: string;
  lastTestResult: string;
}

export interface AiConnectorSettings {
  providerName: string;
  endpointUrl: string;
  apiKey: string;
  enabled: boolean;
  useFallbackWhenEmpty: boolean;
  lastCheckedAt: string;
  lastStatus: string;
}

export interface WebhookConnectorSettings {
  webhookUrl: string;
  secretHeader: string;
  enabled: boolean;
  lastPingAt: string;
  lastPingStatus: string;
}

export interface IntegrationActivityLog {
  id: string;
  connector: 'Telegram' | 'AI Engine' | 'Calendar' | 'Webhook' | 'Backup';
  message: string;
  status: 'ok' | 'simulated' | 'error';
  timestamp: string;
}

export interface IntegrationsHubState {
  languageCode: StudyLanguageCode;
  telegram: TelegramConnectorSettings;
  ai: AiConnectorSettings;
  webhook: WebhookConnectorSettings;
  logs: IntegrationActivityLog[];
}

export const INTEGRATIONS_HUB_STORAGE_KEY = 'ios27_integrations_hub_v1';

export const INITIAL_INTEGRATIONS_HUB_STATE: IntegrationsHubState = {
  languageCode: 'UZ',
  telegram: {
    botToken: '',
    chatId: '',
    enabled: false,
    forwardContact: true,
    forwardEvents: true,
    forwardMilestones: true,
    lastTestedAt: '—',
    lastTestResult: 'Bot token va Chat ID kiritilgach test yuborish mumkin.',
  },
  ai: {
    providerName: 'Gemini / Custom LLM Hook',
    endpointUrl: 'https://generativelanguage.googleapis.com/v1beta',
    apiKey: '',
    enabled: true,
    useFallbackWhenEmpty: true,
    lastCheckedAt: '2026-12-12 10:00',
    lastStatus: 'Built-in Fallback Ready (Writing/Speaking & Activity AI)',
  },
  webhook: {
    webhookUrl: '',
    secretHeader: '',
    enabled: false,
    lastPingAt: '—',
    lastPingStatus: 'Webhook URL hali sozlanmagan.',
  },
  logs: [
    {
      id: 'intlog-1',
      connector: 'AI Engine',
      message: 'Built-in AI grading fallback faollashtirildi.',
      status: 'ok',
      timestamp: '2026-12-12 10:00',
    },
    {
      id: 'intlog-2',
      connector: 'Calendar',
      message: '.ics eksport generatori Timeline va Trips bilan ulandi.',
      status: 'ok',
      timestamp: '2026-12-12 11:15',
    },
  ],
};

export function resolveTelegramStatus(cfg: TelegramConnectorSettings): HubConnectorStatus {
  if (!cfg.enabled) return 'Disabled';
  if (cfg.botToken.trim().length >= 12 && cfg.chatId.trim().length >= 3) return 'Connected';
  return 'Ready';
}

export function resolveAiStatus(cfg: AiConnectorSettings): HubConnectorStatus {
  if (!cfg.enabled) return 'Disabled';
  if (cfg.apiKey.trim().length >= 8) return 'Connected';
  return 'Ready';
}

export function resolveWebhookStatus(cfg: WebhookConnectorSettings): HubConnectorStatus {
  if (!cfg.enabled) return 'Disabled';
  if (isSafeWebhookUrl(cfg.webhookUrl)) return 'Connected';
  return 'Ready';
}

export function isSafeWebhookUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function maskSecretValue(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 8) return '••••••••';
  return `${trimmed.slice(0, 4)}••••${trimmed.slice(-4)}`;
}

export interface CalendarExportEvent {
  uid: string;
  title: string;
  dateIso: string; // YYYY-MM-DD or freeform fallback
  description: string;
  location?: string;
}

function normalizeIcsDate(dateStr: string): string {
  const digits = dateStr.replace(/[^0-9]/g, '');
  if (digits.length >= 8) return digits.slice(0, 8);
  if (digits.length === 6) return `${digits}01`;
  return '20261220';
}

function escapeIcsText(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export function buildIcsCalendarFile(events: readonly CalendarExportEvent[]): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Prepare to University 2027-2035 Hub//Calendar Sync//EN',
    'CALSCALE:GREGORIAN',
  ];

  for (const ev of events) {
    const dt = normalizeIcsDate(ev.dateIso);
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${ev.uid}@edtech-workspace`);
    lines.push(`DTSTART;VALUE=DATE:${dt}`);
    lines.push(`SUMMARY:${escapeIcsText(ev.title)}`);
    lines.push(`DESCRIPTION:${escapeIcsText(ev.description)}`);
    if (ev.location) {
      lines.push(`LOCATION:${escapeIcsText(ev.location)}`);
    }
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function buildGoogleCalendarQuickUrl(ev: CalendarExportEvent): string {
  const dt = normalizeIcsDate(ev.dateIso);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: ev.title,
    dates: `${dt}/${dt}`,
    details: ev.description,
    location: ev.location ?? 'Online / Campus Hub',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export interface WorkspaceBackupPayload {
  schemaVersion: 1;
  exportedAt: string;
  app: 'edtech-liquid-glass';
  entries: Record<string, string>;
}

export function createWorkspaceBackupPayload(
  storageEntries: Record<string, string>,
): WorkspaceBackupPayload {
  const safeEntries: Record<string, string> = {};
  for (const [k, v] of Object.entries(storageEntries)) {
    if (k.startsWith('ios27_') && typeof v === 'string' && k !== '__proto__' && k !== 'constructor') {
      safeEntries[k] = v;
    }
  }
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    app: 'edtech-liquid-glass',
    entries: safeEntries,
  };
}

export function validateAndParseWorkspaceBackup(
  rawJson: string,
): { ok: true; payload: WorkspaceBackupPayload; restoredKeysCount: number } | { ok: false; error: string } {
  if (!rawJson.trim() || rawJson.length > 2_000_000) {
    return { ok: false, error: 'Backup JSON fayli bo‘sh yoki ruxsat etilgan hajmdan (2 MB) katta.' };
  }
  try {
    const parsed = JSON.parse(rawJson) as Partial<WorkspaceBackupPayload>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.app !== 'edtech-liquid-glass' ||
      !parsed.entries ||
      typeof parsed.entries !== 'object' ||
      Array.isArray(parsed.entries)
    ) {
      return { ok: false, error: 'Backup formati noto‘g‘ri (app = edtech-liquid-glass bo‘lishi kerak).' };
    }

    const sanitizedEntries: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed.entries)) {
      if (
        typeof k === 'string' &&
        k.startsWith('ios27_') &&
        k !== '__proto__' &&
        k !== 'constructor' &&
        k !== 'prototype' &&
        typeof v === 'string'
      ) {
        sanitizedEntries[k] = v;
      }
    }

    const count = Object.keys(sanitizedEntries).length;
    if (count === 0) {
      return { ok: false, error: 'Tiklash uchun mos ios27_* kalitlari topilmadi.' };
    }

    return {
      ok: true,
      payload: {
        schemaVersion: 1,
        exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
        app: 'edtech-liquid-glass',
        entries: sanitizedEntries,
      },
      restoredKeysCount: count,
    };
  } catch {
    return { ok: false, error: 'JSON sintaksisi yaroqsiz.' };
  }
}
