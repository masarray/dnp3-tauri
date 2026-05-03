import React, { useMemo, useState } from "react";
import {
  Activity,
  BadgeCheck,
  Cable,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock3,
  Database,
  Download,
  FileText,
  Gauge,
  Link2,
  Network,
  Plus,
  RadioTower,
  RefreshCw,
  Search,
  Settings2,
  TerminalSquare,
  Trash2,
  Unplug,
  X,
  Zap,
} from "lucide-react";
import { soe, trace, values } from "./lib/mock";

import { invoke } from "@tauri-apps/api/core";

const connect = async () => {
  await invoke("connect_tcp", {
    endpoint: "127.0.0.1:20000",
    outstation: 1024,
  });
};

type TabId = "overview" | "command" | "values" | "soe" | "trace" | "report";
type Transport = "TCP" | "Serial";
type Health = "live" | "warn" | "offline";
type Device = {
  id: string;
  name: string;
  channelId: string;
  outstation: number;
  master: number;
  health: Health;
  latency: number;
  lastEvent: string;
  profile: string;
};
type Channel = {
  id: string;
  name: string;
  transport: Transport;
  endpoint?: string;
  port?: string;
  devices: string[];
  expanded: boolean;
};
type Toast = { id: number; text: string; tone: "ok" | "info" | "warn" };
type ConnectionDraft = {
  mode: "channel" | "device";
  transport: Transport;
  name: string;
  endpoint: string;
  port: string;
  master: string;
  outstation: string;
  profile: string;
};
type CommandDraft = {
  mode: string;
  operation: string;
  point: string;
  timeout: string;
};
type LifecycleRow = {
  time: string;
  stage: string;
  detail: string;
  tone?: "ok" | "active" | "warn";
};

const tabs: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
  { id: "overview", label: "Overview", icon: <Gauge size={16} /> },
  { id: "command", label: "Command Test", icon: <Zap size={16} /> },
  { id: "values", label: "Value Viewer", icon: <Database size={16} /> },
  { id: "soe", label: "SOE Audit", icon: <Clock3 size={16} /> },
  { id: "trace", label: "Link Trace", icon: <TerminalSquare size={16} /> },
  { id: "report", label: "Report", icon: <FileText size={16} /> },
];

const initialChannels: Channel[] = [
  {
    id: "ch-tcp-1",
    name: "TCP Bench Channel",
    transport: "TCP",
    endpoint: "127.0.0.1:20000",
    devices: ["dev-1024", "dev-1025"],
    expanded: true,
  },
  {
    id: "ch-ser-1",
    name: "Serial Multidrop COM3",
    transport: "Serial",
    port: "COM3",
    devices: ["dev-10"],
    expanded: true,
  },
];

const initialDevices: Device[] = [
  {
    id: "dev-1024",
    name: "Relay Bay 01",
    channelId: "ch-tcp-1",
    outstation: 1024,
    master: 1,
    health: "live",
    latency: 47,
    lastEvent: "Command feedback matched",
    profile: "Relay FAT",
  },
  {
    id: "dev-1025",
    name: "Relay Bay 02",
    channelId: "ch-tcp-1",
    outstation: 1025,
    master: 1,
    health: "warn",
    latency: 132,
    lastEvent: "Invalid SOE timestamp",
    profile: "Balanced SCADA",
  },
  {
    id: "dev-10",
    name: "Legacy RTU 10",
    channelId: "ch-ser-1",
    outstation: 10,
    master: 1,
    health: "offline",
    latency: 0,
    lastEvent: "No response",
    profile: "Strict Event",
  },
];

const baseLifecycle: LifecycleRow[] = [
  {
    time: "10:11:02.132",
    stage: "Command Prepared",
    detail: "Operator prepared DirectOperate / LatchOn.",
    tone: "ok",
  },
  {
    time: "10:11:02.184",
    stage: "Command Requested",
    detail: "Binary control requested to outstation.",
    tone: "ok",
  },
  {
    time: "10:11:02.229",
    stage: "Command Accepted",
    detail: "Outstation accepted command request.",
    tone: "ok",
  },
  {
    time: "10:11:02.301",
    stage: "Feedback Matched",
    detail: "Binary output status matched expected value.",
    tone: "ok",
  },
];

const cx = (...c: Array<string | false | undefined>) =>
  c.filter(Boolean).join(" ");
const timeNow = () =>
  new Date().toLocaleTimeString("en-GB", { hour12: false }) +
  "." +
  String(new Date().getMilliseconds()).padStart(3, "0");

function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = (text: string, tone: Toast["tone"] = "info") => {
    const id = Date.now() + Math.random();
    setToasts((x) => [...x, { id, text, tone }]);
    window.setTimeout(
      () => setToasts((x) => x.filter((t) => t.id !== id)),
      2600,
    );
  };
  return { toasts, push };
}

function Pill({
  children,
  tone = "neutral",
  pulse,
}: {
  children: React.ReactNode;
  tone?: "ok" | "warn" | "bad" | "neutral";
  pulse?: boolean;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1",
        tone === "ok" && "bg-emerald-50 text-emerald-700 ring-emerald-200",
        tone === "warn" && "bg-amber-50 text-amber-700 ring-amber-200",
        tone === "bad" && "bg-rose-50 text-rose-700 ring-rose-200",
        tone === "neutral" && "bg-slate-100 text-slate-600 ring-slate-200",
      )}
    >
      {pulse && (
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
      )}
      {children}
    </span>
  );
}

function ToolButton({
  icon,
  label,
  onClick,
  primary,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cx(
        "tooltip group relative inline-flex h-11 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 active:scale-[.97]",
        primary
          ? "bg-slate-950 text-white shadow-[0_18px_45px_rgba(15,23,42,.22)] hover:shadow-[0_22px_60px_rgba(15,23,42,.28)]"
          : "bg-white/80 text-slate-700 ring-1 ring-slate-200/80 hover:bg-white hover:shadow-lg",
      )}
    >
      {icon}
      <span className="hidden 2xl:inline">{label}</span>
      <span className="tooltip-bubble">{label}</span>
    </button>
  );
}

function TopNav({
  active,
  onTab,
  selected,
  onOpenManager,
  onGlobal,
}: {
  active: TabId;
  onTab: (t: TabId) => void;
  selected: Device;
  onOpenManager: () => void;
  onGlobal: (s: string) => void;
}) {
  const idx = tabs.findIndex((x) => x.id === active);
  return (
    <div className="sticky top-3 z-30 rounded-[1.6rem] border border-white/80 bg-white/78 p-2 shadow-[0_20px_70px_rgba(15,23,42,.10)] backdrop-blur-2xl">
      <div className="flex items-center gap-3">
        <div className="flex min-w-[260px] items-center gap-3 pl-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-glow">
            <RadioTower size={21} />
          </div>
          <div>
            <div className="font-semibold leading-tight">
              DNP3 Protocol Tester
            </div>
            <div className="text-xs text-slate-500">Multi-Outstation Audit</div>
          </div>
        </div>
        <div className="relative flex flex-1 overflow-hidden rounded-[1.25rem] bg-slate-100/80 p-1">
          <div
            className="absolute bottom-1 top-1 rounded-2xl bg-slate-950 shadow-[0_14px_42px_rgba(15,23,42,.28)] transition-all duration-300 ease-out"
            style={{
              width: `calc(100% / ${tabs.length})`,
              left: `calc(${idx} * (100% / ${tabs.length}))`,
            }}
          />
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTab(tab.id)}
              className={cx(
                "relative z-10 flex flex-1 items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all duration-300 active:scale-[0.98]",
                active === tab.id
                  ? "text-white"
                  : "text-slate-500 hover:bg-white/50 hover:text-slate-950",
              )}
            >
              {tab.icon}
              <span className="hidden xl:inline">{tab.label}</span>
            </button>
          ))}
        </div>
        <div className="hidden 2xl:flex items-center gap-2 pl-2">
          <ToolButton
            icon={<Plus size={16} />}
            label="Add Channel"
            primary
            onClick={onOpenManager}
          />
          <ToolButton
            icon={<Download size={16} />}
            label="Export Evidence"
            onClick={() => onGlobal(`export ${selected.name}`)}
          />
        </div>
      </div>
    </div>
  );
}

function DeviceNavigator({
  channels,
  devices,
  selectedId,
  onSelect,
  onToggle,
  onAdd,
  onRemove,
}: {
  channels: Channel[];
  devices: Device[];
  selectedId: string;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
}) {
  const deviceMap = new Map(devices.map((d) => [d.id, d]));
  const healthTone = (h: Health) =>
    h === "live" ? "ok" : h === "warn" ? "warn" : "bad";
  return (
    <aside className="hidden xl:block w-[340px] shrink-0">
      <div className="sticky top-[104px] space-y-4">
        <section className="panel dark-panel">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-white/45">Workspace</div>
              <div className="text-xl font-semibold">DNP3 Network</div>
            </div>
            <Pill tone="ok" pulse>
              {devices.filter((d) => d.health === "live").length} Live
            </Pill>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="metric-dark">
              <div>Channels</div>
              <b>{channels.length}</b>
            </div>
            <div className="metric-dark">
              <div>Devices</div>
              <b>{devices.length}</b>
            </div>
            <div className="metric-dark">
              <div>Warn</div>
              <b>{devices.filter((d) => d.health !== "live").length}</b>
            </div>
          </div>
          <button
            onClick={onAdd}
            className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-white text-sm font-semibold text-slate-950 transition-all hover:-translate-y-0.5 hover:shadow-xl active:scale-[.98]"
          >
            <Plus size={16} /> Add Channel / Device
          </button>
        </section>

        <section className="panel p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="font-semibold">Device Navigator</div>
            <Pill>{devices.length} Outstations</Pill>
          </div>
          <div className="space-y-3">
            {channels.map((ch) => (
              <div
                key={ch.id}
                className="rounded-3xl bg-slate-50/80 p-3 ring-1 ring-slate-200/70"
              >
                <button
                  onClick={() => onToggle(ch.id)}
                  className="flex w-full items-center justify-between text-left"
                >
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white ring-1 ring-slate-200">
                      {ch.transport === "TCP" ? (
                        <Network size={16} />
                      ) : (
                        <Cable size={16} />
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-semibold">{ch.name}</div>
                      <div className="text-xs text-slate-400">
                        {ch.transport === "TCP" ? ch.endpoint : ch.port}
                      </div>
                    </div>
                  </div>
                  {ch.expanded ? (
                    <ChevronDown size={16} />
                  ) : (
                    <ChevronRight size={16} />
                  )}
                </button>
                {ch.expanded && (
                  <div className="mt-3 space-y-2">
                    {ch.devices.map((id) => {
                      const d = deviceMap.get(id);
                      if (!d) return null;
                      return (
                        <button
                          key={id}
                          onClick={() => onSelect(id)}
                          className={cx(
                            "group flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-all duration-300 active:scale-[.98]",
                            selectedId === id
                              ? "bg-slate-950 text-white shadow-[0_18px_45px_rgba(15,23,42,.22)]"
                              : "bg-white/80 hover:-translate-y-0.5 hover:bg-white hover:shadow-md",
                          )}
                        >
                          <span
                            className={cx(
                              "h-2.5 w-2.5 rounded-full",
                              d.health === "live"
                                ? "bg-emerald-400"
                                : d.health === "warn"
                                  ? "bg-amber-400"
                                  : "bg-rose-400",
                            )}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-semibold">
                              {d.name}
                            </div>
                            <div
                              className={cx(
                                "text-xs",
                                selectedId === id
                                  ? "text-white/55"
                                  : "text-slate-400",
                              )}
                            >
                              Master {d.master} / Outstation {d.outstation}
                            </div>
                          </div>
                          <Pill tone={healthTone(d.health)}>{d.health}</Pill>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="panel compact-panel text-xs text-slate-500">
          <div className="mb-3 font-semibold text-slate-700">
            Selected Device
          </div>
          {devices.find((d) => d.id === selectedId) && (
            <div className="space-y-2">
              {(() => {
                const d = devices.find((x) => x.id === selectedId)!;
                const ch = channels.find((c) => c.id === d.channelId)!;
                return (
                  <>
                    <div className="flex justify-between gap-3">
                      <span>Channel</span>
                      <b className="truncate text-slate-700">
                        {ch.transport === "TCP" ? ch.endpoint : ch.port}
                      </b>
                    </div>
                    <div className="flex justify-between">
                      <span>Profile</span>
                      <b className="text-slate-700">{d.profile}</b>
                    </div>
                    <div className="flex justify-between">
                      <span>Latency</span>
                      <b className="text-slate-700">{d.latency || "-"} ms</b>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span>Last Event</span>
                      <b className="truncate text-slate-700">{d.lastEvent}</b>
                    </div>
                    <button
                      onClick={() => onRemove(d.id)}
                      className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-50 px-3 py-2 font-semibold text-rose-700 ring-1 ring-rose-100 hover:bg-rose-100"
                    >
                      <Trash2 size={14} /> Remove Mock Device
                    </button>
                  </>
                );
              })()}
            </div>
          )}
        </section>
      </div>
    </aside>
  );
}

function StatCard({
  icon,
  label,
  value,
  note,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note: string;
  active?: boolean;
}) {
  return (
    <div className="card-hover panel p-5">
      <div className="flex items-center justify-between">
        <div
          className={cx(
            "flex h-11 w-11 items-center justify-center rounded-2xl text-white transition-all duration-300 group-hover:scale-105",
            active
              ? "bg-blue-600 shadow-[0_12px_28px_rgba(37,99,235,.25)]"
              : "bg-slate-950 shadow-glow",
          )}
        >
          {icon}
        </div>
        <span className="text-[11px] uppercase tracking-[0.2em] text-slate-400">
          Live
        </span>
      </div>
      <div className="mt-5 text-sm text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-slate-950">{value}</div>
      <div className="mt-2 text-xs text-slate-400">{note}</div>
    </div>
  );
}

function MiniWave() {
  const points = Array.from(
    { length: 74 },
    (_, i) => `${i * 7},${44 + Math.sin(i / 2.4) * 18 + Math.sin(i / 7) * 6}`,
  ).join(" ");
  return (
    <div className="relative h-28 overflow-hidden rounded-3xl border border-slate-800 bg-slate-950">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#60a5fa,transparent_30%),radial-gradient(circle_at_80%_70%,#34d399,transparent_25%)] opacity-30" />
      <div className="absolute inset-y-0 left-0 w-24 animate-scan bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <svg
        viewBox="0 0 520 100"
        className="absolute inset-0 h-full w-[140%] animate-wave-pan"
      >
        <polyline
          points={points}
          fill="none"
          stroke="rgba(255,255,255,.9)"
          strokeWidth="2.5"
        />
        <line
          x1="250"
          y1="0"
          x2="250"
          y2="100"
          stroke="rgba(255,255,255,.28)"
          strokeDasharray="4 4"
        />
      </svg>
      <div className="absolute bottom-3 left-4 text-xs font-semibold text-white/55">
        Protocol activity density
      </div>
    </div>
  );
}

function Overview({
  device,
  channel,
  lifecycle,
}: {
  device: Device;
  channel: Channel;
  lifecycle: LifecycleRow[];
}) {
  return (
    <div className="space-y-4 animate-page-in">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-4">
        <StatCard
          icon={<Activity size={20} />}
          label="Active Device"
          value={device.name}
          note={`Master ${device.master} / Outstation ${device.outstation}`}
          active
        />
        <StatCard
          icon={<Network size={20} />}
          label="Channel"
          value={channel.transport}
          note={
            channel.transport === "TCP"
              ? (channel.endpoint ?? "-")
              : (channel.port ?? "-")
          }
        />
        <StatCard
          icon={<Clock3 size={20} />}
          label="Latency"
          value={device.latency ? `${device.latency} ms` : "-"}
          note={device.lastEvent}
        />
        <StatCard
          icon={<BadgeCheck size={20} />}
          label="Profile"
          value={device.profile}
          note="Polling and evidence mode"
        />
      </div>
      <div className="grid grid-cols-1 gap-4 2xl:grid-cols-[1fr_420px]">
        <section className="panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Network Health</h3>
              <p className="text-sm text-slate-500">
                Overview stays clean. Setup is handled by floating Connection
                Manager.
              </p>
            </div>
            <Pill
              tone={
                device.health === "live"
                  ? "ok"
                  : device.health === "warn"
                    ? "warn"
                    : "bad"
              }
              pulse={device.health === "live"}
            >
              {device.health}
            </Pill>
          </div>
          <MiniWave />
        </section>
        <section className="panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Latest Command Evidence</h3>
            <Pill tone="ok">Success</Pill>
          </div>
          <div className="space-y-3">
            {lifecycle.slice(-4).map((r) => (
              <div
                key={`${r.time}-${r.stage}`}
                className="flex gap-3 rounded-2xl bg-slate-50 p-3 animate-row-in"
              >
                <div className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <div>
                  <div className="text-sm font-semibold">{r.stage}</div>
                  <div className="text-xs text-slate-400">
                    {r.time} · {r.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function WorkspaceHeader({
  tab,
  device,
  channel,
  connected,
  onDisconnect,
  onPoll,
  onExport,
}: {
  tab: TabId;
  device: Device;
  channel: Channel;
  connected: boolean;
  onDisconnect: () => void;
  onPoll: () => void;
  onExport: () => void;
}) {
  return (
    <section className="panel px-5 py-4">
      <div className="flex flex-col gap-4 2xl:flex-row 2xl:items-center 2xl:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.28em] text-slate-400">
            {tabs.find((t) => t.id === tab)?.label}
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            {device.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {channel.transport} ·{" "}
            {channel.transport === "TCP" ? channel.endpoint : channel.port} ·
            Master {device.master} / Outstation {device.outstation}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone={connected ? "ok" : "bad"} pulse={connected}>
            {connected ? "Connected" : "Disconnected"}
          </Pill>
          <ToolButton
            icon={<RefreshCw size={16} />}
            label="Integrity Poll"
            onClick={onPoll}
          />
          <ToolButton
            icon={<Download size={16} />}
            label="Export"
            onClick={onExport}
          />
          <ToolButton
            icon={<Unplug size={16} />}
            label={connected ? "Disconnect" : "Connect"}
            onClick={onDisconnect}
          />
        </div>
      </div>
    </section>
  );
}

function CommandComposer({
  command,
  setCommand,
  onExecute,
}: {
  command: CommandDraft;
  setCommand: (c: CommandDraft) => void;
  onExecute: () => void;
}) {
  const set = (k: keyof CommandDraft, v: string) =>
    setCommand({ ...command, [k]: v });
  return (
    <section className="panel p-5 animate-page-in">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Command Composer</h3>
          <p className="text-sm text-slate-500">
            Prepare select-operate/direct-operate workflow.
          </p>
        </div>
        <Pill>Mock</Pill>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <select
          className="input"
          value={command.mode}
          onChange={(e) => set("mode", e.target.value)}
        >
          <option>DirectOperate</option>
          <option>SelectBeforeOperate</option>
        </select>
        <select
          className="input"
          value={command.operation}
          onChange={(e) => set("operation", e.target.value)}
        >
          <option>LatchOn</option>
          <option>LatchOff</option>
          <option>PulseOn</option>
          <option>PulseOff</option>
        </select>
        <input
          className="input"
          value={command.point}
          onChange={(e) => set("point", e.target.value)}
          placeholder="Binary Output index"
        />
        <select
          className="input"
          value={command.timeout}
          onChange={(e) => set("timeout", e.target.value)}
        >
          <option>3 s</option>
          <option>5 s</option>
          <option>10 s</option>
        </select>
      </div>
      <button
        onClick={onExecute}
        className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 text-sm font-semibold text-white shadow-[0_18px_45px_rgba(37,99,235,.24)] transition-all hover:-translate-y-0.5 hover:bg-blue-700 active:scale-[.98]"
      >
        <Zap size={16} /> Execute Mock Command
      </button>
    </section>
  );
}

function Lifecycle({ rows }: { rows: LifecycleRow[] }) {
  return (
    <section className="panel p-5 animate-page-in">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Command Lifecycle</h3>
          <p className="text-sm text-slate-500">
            Prepared → requested → accepted → feedback → final verdict.
          </p>
        </div>
        <Pill tone="ok">Audit Ready</Pill>
      </div>
      <div className="space-y-3">
        {rows.map((r, i) => (
          <div
            key={`${r.time}-${r.stage}-${i}`}
            className={cx(
              "animate-row-in rounded-3xl border p-4 transition-all",
              r.tone === "active"
                ? "border-blue-200 bg-blue-50 shadow-[0_16px_45px_rgba(37,99,235,.12)]"
                : "border-slate-100 bg-slate-50",
            )}
          >
            <div className="flex items-start gap-3">
              <div
                className={cx(
                  "mt-1 h-3 w-3 rounded-full",
                  r.tone === "warn"
                    ? "bg-amber-400"
                    : r.tone === "active"
                      ? "animate-pulse bg-blue-500"
                      : "bg-emerald-400",
                )}
              />
              <div>
                <div className="text-sm font-semibold">{r.stage}</div>
                <div className="mt-1 text-xs text-slate-400">{r.time}</div>
                <div className="mt-2 text-sm text-slate-600">{r.detail}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ValueTable() {
  return (
    <section className="panel p-5 animate-page-in">
      <h3 className="mb-4 font-semibold">Value Viewer</h3>
      <table className="w-full text-left text-sm">
        <thead className="text-xs text-slate-400">
          <tr>
            <th className="py-3">Point</th>
            <th>Value</th>
            <th>Quality</th>
            <th>Reason</th>
          </tr>
        </thead>
        <tbody>
          {values.map((v: any) => (
            <tr
              key={v.point}
              className="animate-row-in border-t border-slate-100"
            >
              <td className="py-3">
                <div className="font-semibold">{v.point}</div>
                <div className="text-xs text-slate-400">{v.label}</div>
              </td>
              <td>{v.value}</td>
              <td>
                <Pill tone="ok">ONLINE</Pill>
              </td>
              <td className="text-slate-500">{v.reason}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
function SoeTable() {
  return (
    <section className="panel p-5 animate-page-in">
      <h3 className="mb-4 font-semibold">SOE Audit</h3>
      <table className="w-full text-left text-sm">
        <thead className="text-xs text-slate-400">
          <tr>
            <th className="py-3">Received</th>
            <th>Point</th>
            <th>Value</th>
            <th>Time Quality</th>
          </tr>
        </thead>
        <tbody>
          {soe.map((s: any) => (
            <tr
              key={`${s.time}-${s.point}`}
              className="animate-row-in border-t border-slate-100"
            >
              <td className="font-mono text-xs">{s.time}</td>
              <td className="py-3">
                <div className="font-semibold">{s.point}</div>
                <div className="text-xs text-slate-400">{s.reason}</div>
              </td>
              <td>{s.value}</td>
              <td>
                <Pill tone={s.quality === "InvalidTime" ? "warn" : "ok"}>
                  {s.quality}
                </Pill>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
function TraceView() {
  return (
    <section className="panel p-5 animate-page-in">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold">Link Trace</h3>
        <Pill>{trace.length} Rows</Pill>
      </div>
      <div className="space-y-3">
        {trace.map((t: any) => (
          <div
            key={t.time}
            className="flex items-center justify-between rounded-2xl bg-slate-950 p-4 font-mono text-xs text-white animate-row-in"
          >
            <span>
              {t.time} [{t.direction}] {t.level}
            </span>
            <span className="text-white/60">{t.summary}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
function ReportView({ device }: { device: Device }) {
  return (
    <div className="grid grid-cols-1 gap-4 2xl:grid-cols-[1fr_360px] animate-page-in">
      <section className="panel p-8">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-8">
          <div className="text-xs tracking-[0.35em] text-slate-400">
            AUDIT SUMMARY
          </div>
          <h2 className="mt-4 text-3xl font-semibold">DNP3 FAT Evidence</h2>
          <p className="mt-3 max-w-2xl text-sm text-slate-500">
            Session captured command response, SOE timestamp, value state,
            source reason, and protocol trace evidence for {device.name}.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-emerald-50 p-4">
              <div className="text-xs text-emerald-700">Verdict</div>
              <b>PASS</b>
            </div>
            <div className="rounded-2xl bg-blue-50 p-4">
              <div className="text-xs text-blue-700">Values</div>
              <b>5 Captured</b>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="text-xs text-slate-500">Trace</div>
              <b>3 Rows</b>
            </div>
          </div>
        </div>
      </section>
      <section className="panel p-5">
        <h3 className="font-semibold">Export Options</h3>
        <div className="mt-4 space-y-3">
          <ToolButton icon={<FileText size={16} />} label="PDF Preview" />
          <ToolButton
            icon={<Download size={16} />}
            label="Save JSON Evidence"
          />
          <ToolButton icon={<Link2 size={16} />} label="Copy Audit Link" />
        </div>
      </section>
    </div>
  );
}

function ConnectionManagerModal({
  open,
  draft,
  setDraft,
  onClose,
  onAdd,
}: {
  open: boolean;
  draft: ConnectionDraft;
  setDraft: (d: ConnectionDraft) => void;
  onClose: () => void;
  onAdd: () => void;
}) {
  if (!open) return null;
  const set = (k: keyof ConnectionDraft, v: string) =>
    setDraft({ ...draft, [k]: v as any });
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-5 backdrop-blur-md animate-fade-in"
      onMouseDown={onClose}
    >
      <section
        className="modal-panel w-full max-w-3xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-100 p-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-blue-600">
              <Settings2 size={15} /> Connection Manager
            </div>
            <h2 className="mt-2 text-2xl font-semibold">
              Add Channel / Outstation
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Floating setup keeps Overview clean and lets engineers configure
              devices without losing workspace context.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-2xl bg-slate-100 p-3 text-slate-500 transition-all hover:bg-slate-200 hover:text-slate-950 active:scale-95"
          >
            <X size={18} />
          </button>
        </div>
        <div className="grid gap-5 p-6 lg:grid-cols-[260px_1fr]">
          <div className="space-y-3">
            <button
              onClick={() => set("mode", "channel")}
              className={cx(
                "w-full rounded-3xl p-4 text-left transition-all",
                draft.mode === "channel"
                  ? "bg-slate-950 text-white shadow-glow"
                  : "bg-slate-50 hover:bg-white hover:shadow-md",
              )}
            >
              <div className="flex items-center gap-2 font-semibold">
                <Plus size={16} /> New Channel
              </div>
              <p
                className={cx(
                  "mt-2 text-xs",
                  draft.mode === "channel" ? "text-white/55" : "text-slate-500",
                )}
              >
                Create TCP/Serial channel and first outstation.
              </p>
            </button>
            <button
              onClick={() => set("mode", "device")}
              className={cx(
                "w-full rounded-3xl p-4 text-left transition-all",
                draft.mode === "device"
                  ? "bg-slate-950 text-white shadow-glow"
                  : "bg-slate-50 hover:bg-white hover:shadow-md",
              )}
            >
              <div className="flex items-center gap-2 font-semibold">
                <RadioTower size={16} /> Add Outstation
              </div>
              <p
                className={cx(
                  "mt-2 text-xs",
                  draft.mode === "device" ? "text-white/55" : "text-slate-500",
                )}
              >
                Attach mock outstation to the first existing channel.
              </p>
            </button>
            <div className="rounded-3xl bg-blue-50 p-4 text-xs text-blue-700 ring-1 ring-blue-100">
              Next real version: select target channel, duplicate profile,
              import point database, then create association runtime.
            </div>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => set("transport", "TCP")}
                className={cx(
                  "rounded-2xl px-4 py-3 text-sm font-semibold ring-1 transition-all",
                  draft.transport === "TCP"
                    ? "bg-blue-600 text-white ring-blue-600 shadow-[0_16px_40px_rgba(37,99,235,.22)]"
                    : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50",
                )}
              >
                <Network size={16} className="mr-2 inline" />
                TCP Channel
              </button>
              <button
                onClick={() => set("transport", "Serial")}
                className={cx(
                  "rounded-2xl px-4 py-3 text-sm font-semibold ring-1 transition-all",
                  draft.transport === "Serial"
                    ? "bg-blue-600 text-white ring-blue-600 shadow-[0_16px_40px_rgba(37,99,235,.22)]"
                    : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50",
                )}
              >
                <Cable size={16} className="mr-2 inline" />
                Serial Channel
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                className="input"
                value={draft.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Device name"
              />
              <select
                className="input"
                value={draft.profile}
                onChange={(e) => set("profile", e.target.value)}
              >
                <option>Relay FAT</option>
                <option>Balanced SCADA</option>
                <option>Strict Event</option>
              </select>
              {draft.transport === "TCP" ? (
                <input
                  className="input col-span-2"
                  value={draft.endpoint}
                  onChange={(e) => set("endpoint", e.target.value)}
                  placeholder="127.0.0.1:20000"
                />
              ) : (
                <input
                  className="input col-span-2"
                  value={draft.port}
                  onChange={(e) => set("port", e.target.value)}
                  placeholder="COM3"
                />
              )}
              <input
                className="input"
                value={draft.master}
                onChange={(e) => set("master", e.target.value)}
                placeholder="Master address"
              />
              <input
                className="input"
                value={draft.outstation}
                onChange={(e) => set("outstation", e.target.value)}
                placeholder="Outstation address"
              />
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 p-5">
          <div className="text-xs text-slate-500">
            Mock only. Later this will create channel runtime + DNP3
            association.
          </div>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onAdd();
                onClose();
              }}
              className="rounded-2xl bg-slate-950 px-5 py-2 text-sm font-semibold text-white shadow-glow transition-all hover:-translate-y-0.5 active:scale-[.98]"
            >
              Create Mock
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const { toasts, push } = useToast();
  const [active, setActive] = useState<TabId>("overview");
  const [channels, setChannels] = useState(initialChannels);
  const [devices, setDevices] = useState(initialDevices);
  const [selectedId, setSelectedId] = useState("dev-1024");
  const [connected, setConnected] = useState(true);
  const [managerOpen, setManagerOpen] = useState(false);
  const [lifecycle, setLifecycle] = useState(baseLifecycle);
  const [command, setCommand] = useState<CommandDraft>({
    mode: "DirectOperate",
    operation: "LatchOn",
    point: "0",
    timeout: "5 s",
  });
  const [draft, setDraft] = useState<ConnectionDraft>({
    mode: "channel",
    transport: "TCP",
    name: "New Relay",
    endpoint: "127.0.0.1:20001",
    port: "COM4",
    master: "1",
    outstation: "1026",
    profile: "Relay FAT",
  });

  const selected = devices.find((d) => d.id === selectedId) ?? devices[0];
  const channel =
    channels.find((c) => c.id === selected.channelId) ?? channels[0];

  function toggleChannel(id: string) {
    setChannels((cs) =>
      cs.map((c) => (c.id === id ? { ...c, expanded: !c.expanded } : c)),
    );
  }
  function addMockDevice() {
    const id = `dev-${draft.outstation}-${Date.now()}`;
    let channelId = channels[0]?.id ?? "ch-tcp-1";
    if (draft.mode === "channel") {
      channelId = `ch-${Date.now()}`;
      const newChannel: Channel = {
        id: channelId,
        name:
          draft.transport === "TCP"
            ? `TCP ${draft.endpoint}`
            : `Serial ${draft.port}`,
        transport: draft.transport,
        endpoint: draft.transport === "TCP" ? draft.endpoint : undefined,
        port: draft.transport === "Serial" ? draft.port : undefined,
        devices: [id],
        expanded: true,
      };
      setChannels((cs) => [...cs, newChannel]);
    } else {
      setChannels((cs) =>
        cs.map((c, i) =>
          i === 0 ? { ...c, devices: [...c.devices, id], expanded: true } : c,
        ),
      );
      channelId = channels[0].id;
    }
    const dev: Device = {
      id,
      name: draft.name || "New Device",
      channelId,
      outstation: Number(draft.outstation) || 1,
      master: Number(draft.master) || 1,
      health: "live",
      latency: 39,
      lastEvent: "Mock device created",
      profile: draft.profile,
    };
    setDevices((ds) => [...ds, dev]);
    setSelectedId(id);
    push(`Added ${dev.name}`, "ok");
  }
  function removeDevice(id: string) {
    if (devices.length <= 1) return push("Keep at least one device", "warn");
    setDevices((ds) => ds.filter((d) => d.id !== id));
    setChannels((cs) =>
      cs.map((c) => ({ ...c, devices: c.devices.filter((x) => x !== id) })),
    );
    setSelectedId(devices.find((d) => d.id !== id)?.id ?? "");
    push("Mock device removed", "warn");
  }
  function executeCommand() {
    setActive("command");
    setLifecycle([
      {
        time: timeNow(),
        stage: "Command Prepared",
        detail: `${command.mode} ${command.operation} prepared for Binary Output ${command.point}.`,
        tone: "active",
      },
    ]);
    push("Command prepared", "info");
    const steps: LifecycleRow[] = [
      {
        time: timeNow(),
        stage: "Command Requested",
        detail: `${command.mode} / ${command.operation} requested.`,
        tone: "active",
      },
      {
        time: timeNow(),
        stage: "Command Accepted",
        detail: `${selected.name} accepted control request.`,
        tone: "ok",
      },
      {
        time: timeNow(),
        stage: "Feedback Matched",
        detail: "Binary output status changed to expected state.",
        tone: "ok",
      },
      {
        time: timeNow(),
        stage: "Transaction Completed",
        detail: "Final verdict: Success.",
        tone: "ok",
      },
    ];
    steps.forEach((s, i) =>
      window.setTimeout(
        () =>
          setLifecycle((r) => [
            ...r.map((x) => ({ ...x, tone: "ok" as const })),
            { ...s, time: timeNow() },
          ]),
        650 * (i + 1),
      ),
    );
    window.setTimeout(() => push("Command lifecycle completed", "ok"), 3200);
  }

  const content = useMemo(() => {
    if (active === "overview")
      return (
        <Overview device={selected} channel={channel} lifecycle={lifecycle} />
      );
    if (active === "command")
      return (
        <div className="grid grid-cols-1 gap-4 2xl:grid-cols-[1fr_360px] animate-page-in">
          <Lifecycle rows={lifecycle} />
          <div className="space-y-4">
            <CommandComposer
              command={command}
              setCommand={setCommand}
              onExecute={executeCommand}
            />
            <div className="rounded-[1.5rem] bg-slate-950 p-5 text-white shadow-soft">
              <div className="text-xs text-white/55">Final Verdict</div>
              <div className="mt-2 flex items-center gap-2 text-xl font-semibold text-emerald-300">
                <CheckCircle2 size={20} /> Success
              </div>
              <p className="mt-2 text-xs text-white/55">
                Feedback matched using Binary Output Status evidence.
              </p>
            </div>
          </div>
        </div>
      );
    if (active === "values") return <ValueTable />;
    if (active === "soe") return <SoeTable />;
    if (active === "trace") return <TraceView />;
    return <ReportView device={selected} />;
  }, [active, selected, channel, lifecycle, command]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_20%_0%,rgba(59,130,246,.12),transparent_28%),linear-gradient(135deg,#f8fafc,#eef2ff_55%,#f8fafc)] text-slate-900">
      <div className="mx-auto max-w-[1800px] px-4 py-3">
        <TopNav
          active={active}
          onTab={setActive}
          selected={selected}
          onOpenManager={() => setManagerOpen(true)}
          onGlobal={(x) => push(x, "info")}
        />
        <div className="mt-4 flex gap-4">
          <DeviceNavigator
            channels={channels}
            devices={devices}
            selectedId={selectedId}
            onSelect={(id) => {
              setSelectedId(id);
              push("Selected active outstation", "info");
            }}
            onToggle={toggleChannel}
            onAdd={() => setManagerOpen(true)}
            onRemove={removeDevice}
          />
          <main className="min-w-0 flex-1 space-y-4">
            <WorkspaceHeader
              tab={active}
              device={selected}
              channel={channel}
              connected={connected}
              onDisconnect={() => {
                setConnected((x) => !x);
                push(
                  connected ? "Device disconnected" : "Device connected",
                  connected ? "warn" : "ok",
                );
              }}
              onPoll={() =>
                push(`Integrity poll requested for ${selected.name}`, "info")
              }
              onExport={() => push(`Export report for ${selected.name}`, "ok")}
            />
            <div className="flex items-center justify-between px-1 text-[11px] text-slate-400">
              <span>
                Active workspace: {selected.name} /{" "}
                {tabs.find((t) => t.id === active)?.label}
              </span>
              <span>
                Mock V5 · floating connection manager · DNP3 engine not attached
              </span>
            </div>
            {content}
          </main>
        </div>
      </div>
      <ConnectionManagerModal
        open={managerOpen}
        draft={draft}
        setDraft={setDraft}
        onClose={() => setManagerOpen(false)}
        onAdd={addMockDevice}
      />
      <div className="fixed bottom-5 right-5 z-50 space-y-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cx(
              "animate-toast rounded-2xl border bg-white/90 px-4 py-3 text-sm font-semibold shadow-[0_18px_50px_rgba(15,23,42,.16)] backdrop-blur-xl",
              t.tone === "ok" && "border-emerald-200 text-emerald-700",
              t.tone === "warn" && "border-amber-200 text-amber-700",
              t.tone === "info" && "border-blue-200 text-blue-700",
            )}
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
