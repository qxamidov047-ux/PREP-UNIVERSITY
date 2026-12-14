import { useState, type FormEvent } from 'react';
import { Activity, Bell, Check, CheckSquare, Disc, Flame, Mic, Moon, Plus, RotateCw, Snowflake, Sparkles } from 'lucide-react';
import { UI_COPY, t, type Locale } from '../../utils/i18n';
import { formatDurationMMSS, type IslandNotification } from '../../utils/island';
import type { WindStrength } from '../../utils/snowPhysics';

interface LiveActivityWidgetProps {
  locale: Locale;
  syncProgress: number;
  isSyncing: boolean;
  onTriggerSync: () => void;
  isScreenRecording: boolean;
  screenRecSeconds: number;
  onToggleScreenRecord: () => void;
  isVoiceMemoActive: boolean;
  voiceMemoSeconds: number;
  onToggleVoiceMemo: () => void;
  notifications: readonly IslandNotification[];
  onClearNotifications: () => void;
  onMarkRead: (id: string) => void;
  onPushTestNotification?: (customTitle?: string) => void;
  streakDays?: number;
  studyTasksDoneCount?: number;
  studyTasksTotalCount?: number;
  snowEnabled?: boolean;
  onToggleSnow?: () => void;
  windStrength?: WindStrength;
  isFocusOn?: boolean;
  onToggleFocus?: () => void;
}

export function LiveActivityWidget({
  locale,
  syncProgress,
  isSyncing,
  onTriggerSync,
  isScreenRecording,
  screenRecSeconds,
  onToggleScreenRecord,
  isVoiceMemoActive,
  voiceMemoSeconds,
  onToggleVoiceMemo,
  notifications,
  onClearNotifications,
  onMarkRead,
  onPushTestNotification,
  streakDays = 0,
  studyTasksDoneCount = 0,
  studyTasksTotalCount = 0,
  snowEnabled = true,
  onToggleSnow,
  windStrength = 'breeze',
  isFocusOn = false,
  onToggleFocus,
}: LiveActivityWidgetProps) {
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');
  const [customAlertText, setCustomAlertText] = useState('');

  const visibleNotifications =
    notifFilter === 'unread' ? notifications.filter((n) => n.unread) : notifications;

  const handleAddCustomReminder = (e: FormEvent) => {
    e.preventDefault();
    const clean = customAlertText.trim();
    if (!clean || !onPushTestNotification) return;
    onPushTestNotification(clean);
    setCustomAlertText('');
  };

  return (
    <div className="flex flex-col gap-2.5" data-testid="island-widget-live">
      {/* Live Workspace Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/8 border border-white/12 px-3 py-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-2 text-white/85">
          <span className="inline-flex items-center gap-1 font-semibold text-amber-300 tabular-nums">
            <Flame className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{streakDays}d</span>
          </span>
          <span className="text-white/30" aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 font-medium text-sky-200 tabular-nums">
            <CheckSquare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{studyTasksDoneCount}/{studyTasksTotalCount}</span>
          </span>

          {onToggleSnow ? (
            <button
              type="button"
              onClick={onToggleSnow}
              data-testid="live-snow-toggle-btn"
              aria-pressed={snowEnabled}
              className={`inline-flex items-center gap-1 min-h-[26px] px-2 rounded-full border font-medium cursor-pointer transition-colors ${
                snowEnabled
                  ? 'bg-cyan-500/20 border-cyan-300/35 text-cyan-200'
                  : 'bg-white/8 border-white/12 text-white/60 hover:bg-white/14'
              }`}
            >
              <Snowflake className="w-3 h-3" aria-hidden="true" />
              <span>{snowEnabled ? windStrength : 'Off'}</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 font-medium text-cyan-200">
              <Snowflake className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{snowEnabled ? windStrength : 'Off'}</span>
            </span>
          )}

          {onToggleFocus && (
            <button
              type="button"
              onClick={onToggleFocus}
              data-testid="live-focus-toggle-btn"
              aria-pressed={isFocusOn}
              className={`inline-flex items-center gap-1 min-h-[26px] px-2 rounded-full border font-medium cursor-pointer transition-colors ${
                isFocusOn
                  ? 'bg-violet-500/28 border-violet-300/40 text-violet-100'
                  : 'bg-white/8 border-white/12 text-white/65 hover:bg-white/14'
              }`}
            >
              <Moon className="w-3 h-3" aria-hidden="true" />
              <span>{t(UI_COPY.controlCenter.focus, locale)}</span>
            </button>
          )}
        </div>

        {onPushTestNotification && (
          <button
            type="button"
            onClick={() => onPushTestNotification()}
            data-testid="live-test-notif-btn"
            className="inline-flex items-center gap-1 min-h-[28px] px-2.5 rounded-full bg-sky-500/25 hover:bg-sky-500/35 border border-sky-400/35 text-[11px] font-semibold text-sky-100 cursor-pointer transition-colors"
          >
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            <span>
              {t({ uz: 'Live signal', en: 'Test alert', ru: 'Тест' }, locale)}
            </span>
          </button>
        )}
      </div>

      {/* Live Activities Grid: Screen Recording + Voice Memo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/8 border border-white/12 px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <Disc
              className={`w-4 h-4 shrink-0 ${
                isScreenRecording ? 'text-rose-400 animate-pulse' : 'text-white/75'
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">
                {t(UI_COPY.liveActivities.screenRecord, locale)}
              </p>
              <p className="text-[11px] text-white/65 tabular-nums">
                {isScreenRecording
                  ? formatDurationMMSS(screenRecSeconds)
                  : t(UI_COPY.timer.ready, locale)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleScreenRecord}
            data-testid="live-screenrec-btn"
            className={`min-h-[38px] px-3 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
              isScreenRecording
                ? 'bg-rose-500 text-white hover:bg-rose-400'
                : 'bg-white/14 hover:bg-white/22 text-white'
            }`}
          >
            {isScreenRecording
              ? t(UI_COPY.liveActivities.stop, locale)
              : t(UI_COPY.liveActivities.start, locale)}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/8 border border-white/12 px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <Mic
              className={`w-4 h-4 shrink-0 ${
                isVoiceMemoActive ? 'text-amber-300 animate-pulse' : 'text-white/75'
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">
                {t(UI_COPY.liveActivities.voiceMemo, locale)}
              </p>
              <p className="text-[11px] text-white/65 tabular-nums">
                {isVoiceMemoActive
                  ? formatDurationMMSS(voiceMemoSeconds)
                  : t(UI_COPY.timer.ready, locale)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleVoiceMemo}
            data-testid="live-voicememo-btn"
            className={`min-h-[38px] px-3 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
              isVoiceMemoActive
                ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                : 'bg-white/14 hover:bg-white/22 text-white'
            }`}
          >
            {isVoiceMemoActive
              ? t(UI_COPY.liveActivities.stop, locale)
              : t(UI_COPY.liveActivities.start, locale)}
          </button>
        </div>
      </div>

      {/* Live Sync Progress Card with Progress Track */}
      <div className="flex flex-col gap-2 rounded-2xl bg-white/8 border border-white/12 px-3 py-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Activity className={`w-4 h-4 text-sky-300 shrink-0 ${isSyncing ? 'animate-pulse' : ''}`} aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">
                {t(UI_COPY.live.syncLabel, locale)}
              </p>
              <p className="text-[11px] text-white/65 tabular-nums">
                {syncProgress >= 100
                  ? t(UI_COPY.live.completed, locale)
                  : `${syncProgress}%`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onTriggerSync}
            data-testid="live-sync-btn"
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-white/14 hover:bg-white/22 text-xs font-medium text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            {syncProgress >= 100 ? (
              <>
                <RotateCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t(UI_COPY.live.restartSync, locale)}</span>
              </>
            ) : isSyncing ? (
              <span>{syncProgress}%</span>
            ) : (
              <span>{t(UI_COPY.live.startSync, locale)}</span>
            )}
          </button>
        </div>

        <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300 transition-[width] duration-300"
            style={{ width: `${syncProgress}%` }}
          />
        </div>
      </div>

      {/* Notifications List + Unread Filter + Quick Reminder Composer */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between px-1 gap-2">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/65">
              <Bell className="w-3.5 h-3.5" aria-hidden="true" />
              {t(UI_COPY.live.notifications, locale)}
            </span>
            <button
              type="button"
              onClick={() => setNotifFilter((f) => (f === 'all' ? 'unread' : 'all'))}
              data-testid="live-notif-filter-btn"
              className="px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/18 text-[10px] font-medium text-sky-200 cursor-pointer"
            >
              {notifFilter === 'all'
                ? t({ uz: 'Barchasi', en: 'All', ru: 'Все' }, locale)
                : t({ uz: "O'qilmagan", en: 'Unread', ru: 'Новые' }, locale)}
            </button>
          </div>
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={onClearNotifications}
              data-testid="clear-notifications-btn"
              className="min-h-[28px] px-2 text-[11px] font-medium text-sky-300 hover:text-sky-200 cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              {t(UI_COPY.live.clearAll, locale)}
            </button>
          )}
        </div>

        {onPushTestNotification && (
          <form onSubmit={handleAddCustomReminder} className="flex items-center gap-1.5">
            <input
              type="text"
              value={customAlertText}
              onChange={(e) => setCustomAlertText(e.target.value)}
              placeholder={t({ uz: 'Tezkor eslatma qo‘shish...', en: 'Add custom alert...', ru: 'Добавить напоминание...' }, locale)}
              data-testid="live-custom-alert-input"
              className="flex-1 min-w-0 min-h-[32px] px-2.5 rounded-xl bg-white/8 border border-white/12 text-xs text-white placeholder:text-white/45 focus:outline-none focus:border-sky-400"
            />
            <button
              type="submit"
              data-testid="live-custom-alert-submit"
              aria-label="Add reminder"
              className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-sky-500/28 hover:bg-sky-500/40 text-sky-100 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </form>
        )}

        {visibleNotifications.length === 0 ? (
          <p className="text-xs text-white/60 text-center py-2">
            {t(UI_COPY.live.noNotifications, locale)}
          </p>
        ) : (
          <ul className="flex flex-col gap-1 max-h-[96px] overflow-y-auto">
            {visibleNotifications.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onMarkRead(item.id)}
                  className="w-full flex items-center justify-between gap-2 min-h-[40px] px-3 py-1.5 rounded-xl bg-white/6 hover:bg-white/12 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  <span
                    className={`text-xs truncate ${
                      item.unread ? 'font-semibold text-white' : 'text-white/65'
                    }`}
                  >
                    {item.title[locale]}
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0 text-[11px] text-white/60 tabular-nums">
                    <span>{item.timeLabel}</span>
                    {!item.unread && <Check className="w-3 h-3 text-sky-300" aria-hidden="true" />}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
