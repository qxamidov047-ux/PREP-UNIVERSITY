import { Activity, ArrowDown, ArrowUp, Check, Copy, Headphones, Navigation, Radio, ShieldCheck, Wifi, X } from 'lucide-react';
import { useState } from 'react';
import { UI_COPY, t, type Locale } from '../utils/i18n';
import type { NetworkBadge } from '../utils/sections';
import { getNetworkTelemetry } from '../utils/topBarTelemetry';

interface NetworkPopoverProps {
  locale: Locale;
  isOpen: boolean;
  onClose: () => void;
  isWifiOn: boolean;
  onToggleWifi: () => void;
  isCellularOn: boolean;
  onToggleCellular: () => void;
  networkType: NetworkBadge;
  onChangeNetworkType: (type: NetworkBadge) => void;
  isBluetoothOn: boolean;
  onToggleBluetooth: () => void;
  isLocationOn: boolean;
  onToggleLocation: () => void;
}

export function NetworkPopover({
  locale,
  isOpen,
  onClose,
  isWifiOn,
  onToggleWifi,
  isCellularOn,
  onToggleCellular,
  networkType,
  onChangeNetworkType,
  isBluetoothOn,
  onToggleBluetooth,
  isLocationOn,
  onToggleLocation,
}: NetworkPopoverProps) {
  const [isPrivateRelay, setIsPrivateRelay] = useState(true);
  const [pingHistory, setPingHistory] = useState<number[]>([14, 12, 16, 11, 13, 12]);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const lastPingOffset = (pingHistory[pingHistory.length - 1] ?? 12) - 12;
  const telemetry = getNetworkTelemetry(
    isCellularOn,
    isWifiOn,
    networkType,
    isPrivateRelay,
    lastPingOffset,
  );

  const handleRunPingTest = () => {
    const sample = Math.max(8, Math.round(10 + Math.random() * 11));
    setPingHistory((prev) => [...prev.slice(-5), sample]);
  };

  const handleCopySummary = () => {
    const summary = `${telemetry.bandLabel} · Down ${telemetry.downMbps} Mbps · Ping ${telemetry.pingMs} ms · ${telemetry.edgeNode}`;
    try {
      void navigator.clipboard?.writeText(summary);
    } catch {
      // ignore
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-label={t({ uz: '5G va Tarmoq markazi', en: '5G & Connectivity', ru: '5G и сеть' }, locale)}
      data-testid="network-popover-panel"
      className="liquid-glass-shell animate-glass-in absolute right-1.5 sm:right-3 top-[78px] sm:top-[84px] z-40 w-[min(348px,calc(100vw-1.5rem))] max-h-[calc(100vh-6.5rem)] overflow-y-auto rounded-[28px] bg-slate-950/94 text-white border border-white/22 p-4 shadow-[0_28px_72px_rgba(0,0,0,0.68)] flex flex-col gap-3"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex items-center justify-center w-9 h-9 rounded-2xl bg-sky-500/20 border border-sky-300/30 text-sky-200 shrink-0">
            <Radio className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">{telemetry.bandLabel}</p>
            <p className="text-[11px] text-white/65 truncate">{telemetry.edgeNode}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          data-testid="network-popover-close"
          aria-label={t(UI_COPY.sectionsContent.closeLabel, locale)}
          className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* 1. Downlink / Uplink Speedometer & Ping Telemetry */}
      <div className="grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded-xl bg-white/6 border border-white/10 p-2">
          <p className="inline-flex items-center justify-center gap-0.5 text-[10px] text-white/60">
            <ArrowDown className="w-3 h-3 text-emerald-300" aria-hidden="true" />
            <span>Down</span>
          </p>
          <p className="text-xs font-bold text-white tabular-nums mt-0.5">{telemetry.downMbps} Mb/s</p>
        </div>

        <div className="rounded-xl bg-white/6 border border-white/10 p-2">
          <p className="inline-flex items-center justify-center gap-0.5 text-[10px] text-white/60">
            <ArrowUp className="w-3 h-3 text-sky-300" aria-hidden="true" />
            <span>Up</span>
          </p>
          <p className="text-xs font-bold text-white tabular-nums mt-0.5">{telemetry.upMbps} Mb/s</p>
        </div>

        <div className="rounded-xl bg-white/6 border border-white/10 p-2">
          <p className="inline-flex items-center justify-center gap-0.5 text-[10px] text-white/60">
            <Activity className="w-3 h-3 text-amber-300" aria-hidden="true" />
            <span>Ping</span>
          </p>
          <p data-testid="network-ping-readout" className="text-xs font-bold text-amber-200 tabular-nums mt-0.5">
            {telemetry.pingMs} ms
          </p>
        </div>
      </div>

      {/* 2. Live Latency Ping Tester & Jitter Sparkline */}
      <div className="rounded-2xl bg-white/6 border border-white/10 p-2.5 flex items-center justify-between gap-2">
        <div className="flex items-end gap-1.5 h-8 px-1" aria-hidden="true">
          {pingHistory.map((val, idx) => (
            <span
              key={idx}
              className="w-2.5 rounded-t bg-gradient-to-t from-sky-500 to-cyan-300 transition-[height] duration-200"
              style={{ height: `${Math.min(100, Math.max(24, val * 4))}%` }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleRunPingTest}
          data-testid="network-ping-btn"
          className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full bg-sky-500/24 hover:bg-sky-500/35 border border-sky-300/35 text-xs font-medium text-sky-100 cursor-pointer shrink-0"
        >
          <Activity className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t({ uz: 'Ping tekshirish', en: 'Ping Test', ru: 'Пинг-тест' }, locale)}</span>
        </button>
      </div>

      {/* 3. Network Mode Selector (Wi-Fi / 5G / LTE / Cellular Off) */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={onToggleWifi}
          data-testid="network-wifi-toggle"
          aria-pressed={isWifiOn}
          className={`inline-flex items-center justify-center gap-1 min-h-[36px] rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
            isWifiOn
              ? 'bg-sky-500/28 border-sky-300/40 text-sky-100'
              : 'bg-white/8 border-white/10 text-white/70'
          }`}
        >
          <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Wi-Fi</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (!isCellularOn) onToggleCellular();
            onChangeNetworkType('5G');
          }}
          data-testid="network-mode-5g"
          aria-pressed={isCellularOn && networkType === '5G'}
          className={`min-h-[36px] rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
            isCellularOn && networkType === '5G'
              ? 'bg-emerald-500/28 border-emerald-300/40 text-emerald-100'
              : 'bg-white/8 border-white/10 text-white/75'
          }`}
        >
          5G
        </button>

        <button
          type="button"
          onClick={() => {
            if (!isCellularOn) onToggleCellular();
            onChangeNetworkType('LTE');
          }}
          data-testid="network-mode-lte"
          aria-pressed={isCellularOn && networkType === 'LTE'}
          className={`min-h-[36px] rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
            isCellularOn && networkType === 'LTE'
              ? 'bg-emerald-500/28 border-emerald-300/40 text-emerald-100'
              : 'bg-white/8 border-white/10 text-white/75'
          }`}
        >
          LTE
        </button>
      </div>

      {/* 4 & 5. Encrypted DNS / Private Relay + Quick Wireless Toggles + Copy */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => setIsPrivateRelay((p) => !p)}
          data-testid="network-dns-toggle"
          aria-pressed={isPrivateRelay}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[36px] px-2.5 rounded-xl border text-[11px] font-medium cursor-pointer transition-colors ${
            isPrivateRelay
              ? 'bg-indigo-500/28 border-indigo-300/40 text-indigo-100'
              : 'bg-white/8 border-white/10 text-white/75'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{isPrivateRelay ? 'Private Relay ON' : 'DNS Standard'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleBluetooth}
          aria-pressed={isBluetoothOn}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[36px] px-2.5 rounded-xl border text-[11px] font-medium cursor-pointer transition-colors ${
            isBluetoothOn
              ? 'bg-sky-500/22 border-sky-300/35 text-sky-100'
              : 'bg-white/8 border-white/10 text-white/70'
          }`}
        >
          <Headphones className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>AirPods {isBluetoothOn ? 'ON' : 'OFF'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleLocation}
          aria-pressed={isLocationOn}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[36px] px-2.5 rounded-xl border text-[11px] font-medium cursor-pointer transition-colors ${
            isLocationOn
              ? 'bg-sky-500/22 border-sky-300/35 text-sky-100'
              : 'bg-white/8 border-white/10 text-white/70'
          }`}
        >
          <Navigation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>GPS {isLocationOn ? 'ON' : 'OFF'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopySummary}
          data-testid="network-copy-btn"
          className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-2.5 rounded-xl border bg-white/10 hover:bg-white/18 border-white/12 text-[11px] font-medium text-white cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? t({ uz: 'Nusxalandi', en: 'Copied', ru: 'Скопировано' }, locale) : t({ uz: 'Holatni nusxalash', en: 'Copy info', ru: 'Копировать' }, locale)}</span>
        </button>
      </div>
    </div>
  );
}
