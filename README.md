📘 DNP3 Protocol Tester – Premium Tauri Edition
🧠 Project Context Summary

This project is a DNP3 Master-side Protocol Tester & Audit Platform built for:

FAT (Factory Acceptance Test)
Relay interoperability testing
SCADA behavior validation
Protocol diagnostics & troubleshooting
SOE (Sequence of Events) forensic analysis

It is NOT a simple tester.
Target end-state:

A professional-grade DNP3 interoperability & audit workspace with premium UI/UX.

🎯 Core Philosophy
Protocol correctness first (Step Function IO engine)
Audit-grade evidence (SOE, timestamps, source reason)
Operator-friendly visualization
Modern premium UI (Tauri + Tailwind + React)
Multi-device / multi-channel architecture
🏗️ Project Structure
dnp3-tauri/
├─ src/
│ ├─ App.tsx # Main UI (React)
│ ├─ components/
│ │ ├─ DeviceTree.tsx
│ │ ├─ ConnectionModal.tsx
│ │ ├─ CommandComposer.tsx
│ │ ├─ ValueViewer.tsx
│ │ ├─ SoeAudit.tsx
│ │ ├─ LinkTrace.tsx
│ │ └─ ReportView.tsx
│ │
│ ├─ store/
│ │ ├─ appState.ts
│ │ ├─ deviceStore.ts
│ │ └─ eventStore.ts
│ │
│ ├─ styles.css # Tailwind + custom UI tokens
│ └─ main.tsx
│
├─ src-tauri/
│ ├─ src/
│ │ └─ main.rs # Tauri backend (future Rust DNP3)
│ ├─ tauri.conf.json
│ └─ icons/
│
├─ package.json
└─ README.md
⚙️ Architecture Overview
Current Hybrid Direction
Frontend (Tauri React)
↓
State Store (JS)
↓
[Future]
Rust DNP3 Engine (Step Function)
OR
C# DNP3 Service (existing)
🔄 Data Flow
High-Level
DNP3 Engine (Step Function)
↓
Event Stream (Value / SOE / Trace / Command)
↓
App State Store
↓
UI Components
Detailed Flow
User Action (UI)
→ Command Composer
→ Send Command

↓
Backend (Rust/C#)
→ ExecuteBinaryControl
→ Track lifecycle

↓
Engine Callback
→ ValueReceived
→ SoeEventReceived
→ EventLogReceived
→ LinkTraceReceived

↓
State Store Update

↓
UI Update

- Value Viewer
- SOE Audit
- Command Lifecycle
- Trace Panel
  🧩 Core Data Models

1. Value Viewer
   Latest state per point
   Not historical
   Fast update
2. SOE Audit
   Full forensic log
   Timestamp + quality
   Source reason
3. Event Log (SCADA View)
   Operator-friendly
   Only meaningful events
4. Link Trace
   Protocol diagnostics
   Debug-level info
5. Command Transaction
   Prepared → Requested → Accepted → Feedback → Verdict
   🌐 Multi-Device Design
   Channel-Based Architecture
   Channel (TCP / Serial)
   ├─ Outstation 1
   ├─ Outstation 2
   └─ Outstation N
   UI Layout
   Topbar
   ├─ Add Channel
   ├─ Global Actions

Left Panel (Device Tree)
├─ Channels
│ ├─ Outstations

Center Workspace
├─ Overview
├─ Command Test
├─ Value Viewer
├─ SOE Audit
├─ Link Trace
└─ Report

Floating Modal
├─ Connection Manager
🧠 UX Strategy
Key Decisions
❌ No “one device = one app”
✅ Multi-device workspace
❌ No cluttered dashboard
✅ Dedicated workspace tabs
❌ Connection UI in Overview
✅ Floating modal setup
🎨 UI Design Principles
Current Direction
Clean, modern
Tailwind-based
Card layout
Segmented navbar
Target (Premium)
Depth (shadow, glow, layering)
Micro-interaction
Real-time animation
Instrument feel (not website)
🚀 Project Roadmap
✅ Phase 1 – Foundation (DONE)
WPF DNP3 tester (existing)
Core protocol logic
Command lifecycle
SOE audit model
✅ Phase 2 – Tauri Shell (DONE)
Basic UI
Navigation
Mock interaction
Multi-panel layout
✅ Phase 3 – UX Upgrade (V3–V5 DONE)
Top navbar
Animated tabs
Command composer
Connection modal
Device tree
Consistent layout spacing
🔄 Phase 4 – Multi-Device Architecture (IN PROGRESS)
Channel + Outstation model
Device switching context
State isolation per device
🔜 Phase 5 – Backend Integration

Option A:

Integrate existing C# service

Option B:

Port to Rust (Step Function DNP3)
🔜 Phase 6 – Real-Time Features
Live update animation
Value change highlight
SOE streaming
Trace streaming
🔜 Phase 7 – Signature Visual
Protocol activity graph
Latency visualization
Event density timeline
🔜 Phase 8 – Reporting Engine
Export PDF
Export JSON/CSV
FAT report template
Evidence packaging
🔜 Phase 9 – Advanced Features
Relay profile presets
Polling profile editor
Multi-session workspace
TLS support
Offline replay
🎯 Final Vision
DNP3 Interoperability Audit Platform

Comparable to:

Omicron Test Universe
Wireshark (protocol side)
SCADA validation tools

But with:

better UX
clearer lifecycle
audit-focused design
📍 Current Progress Status
UI/UX ██████████ 80%
Architecture ████████░░ 70%
Backend ███░░░░░░░ 30%
Integration ██░░░░░░░░ 20%
Product Level █████░░░░░ 50%
⚠️ Known Gaps
Backend not connected yet
No real DNP3 data stream
No persistence
No report export
No performance tuning
🧭 Next Immediate Focus
Connect to real DNP3 engine
Implement device-based state store
Improve real-time rendering
Add report generator
Polish micro-interactions
🧠 One-Line Mental Model

This is a modern DNP3 master-side audit workspace, combining protocol correctness, operator UX, and premium application design.

🛠️ Dev Workflow

# UI only

npm run dev

# Full app

npm run tauri dev

# Production

npm run tauri build

=================================================

Backend Integration Rust Plan

Catatan versi: public product page masih menampilkan current version 1.6.0, sementara GitHub release sudah ada 1.7.0-RC1 pre-release per 14 November 2025.

Target Architecture
Tauri React UI
↓ invoke / event listen
Rust AppState
↓
Dnp3Manager
├─ ChannelRuntime TCP
│ ├─ Association / Outstation 1024
│ └─ Association / Outstation 1025
├─ ChannelRuntime Serial COM3
│ ├─ Outstation 10
│ └─ Outstation 11
↓
Step Function IO DNP3 Engine
Rust Backend Module Plan
src-tauri/src/
├─ main.rs
├─ app_state.rs
├─ models.rs
├─ dnp3_manager.rs
├─ channel_runtime.rs
├─ association_runtime.rs
├─ command_service.rs
├─ event_mapper.rs
├─ report_store.rs
└─ tauri_commands.rs
Core Principle

Jangan langsung bikin “connect satu device”. Backend harus dari awal pakai konsep:

channels: HashMap<ChannelId, ChannelRuntime>
devices: HashMap<DeviceId, DeviceRuntime>
selected_device_id: Option<DeviceId>

Karena app ini targetnya multi-channel + multi-outstation, bukan single tester.

Integration Phases
Phase 1 — Rust Data Contract

Port model C# ke Rust:

ConnectionSettings
CommandTransaction
ValueViewerRow
EventLogEntry
SoeEventRow
LinkTraceEntry
PollingProfileDefinition
SourceReason
SourceTimestampKind

Output semua harus Serialize supaya bisa dikirim ke React via Tauri event.

Phase 2 — Tauri Commands

Expose command dari frontend:

create_channel(settings)
add_outstation(channel_id, outstation)
connect_channel(channel_id)
disconnect_channel(channel_id)
run_integrity_poll(device_id)
run_event_poll(device_id)
check_link_status(device_id)
execute_binary_command(device_id, index, mode, operation)
Phase 3 — Event Bridge

Backend jangan menunggu UI polling. Pakai event push:

app.emit("value-updated", row)
app.emit("soe-event", row)
app.emit("event-log", row)
app.emit("link-trace", row)
app.emit("command-transaction", tx)
app.emit("connection-state", state)

Frontend tinggal listen() dan update store.

Phase 4 — DNP3 Engine Adapter

Buat adapter khusus Step Function:

Step Function callback
→ event_mapper
→ internal model
→ emit to UI
→ store evidence

Jangan campur logic DNP3 langsung di command Tauri. Tauri command hanya masuk ke Dnp3Manager.

Phase 5 — Command Lifecycle

Pertahankan behavior dari WPF:

Prepared
Requested
Accepted
Feedback Matched / Mismatch
Feedback Timeout
Transaction Completed

Ini killer feature. Jangan hilang saat pindah Rust.

Phase 6 — Per-Device State Isolation

Setiap device harus punya state sendiri:

DeviceRuntime
├─ latest_values
├─ soe_events
├─ event_logs
├─ link_trace
├─ latest_command
├─ health
└─ polling_profile

Jadi saat user pindah device, UI tidak tercampur antar relay.

Design Decision Penting

Untuk Step Function 1.7.0-RC1, saya sarankan:

Mulai dari TCP + non-TLS dulu.
Setelah stabil, tambah:

Serial
TLS
Advanced connection failover
DirectWriteAbsTime time sync

1.7.0-RC1 menambahkan beberapa fitur baru seperti outstation connection manager, direct write absolute time sync, dan opsi TLS backend AWS libcrypto, tapi sebagian besar rilis RC itu lebih relevan untuk outstation/client dan advanced behavior; untuk master tester, jangan langsung pakai semua.

Roadmap Praktis
Milestone 1:
Rust models + Tauri commands mock

Milestone 2:
Real TCP connect to one outstation

Milestone 3:
Value viewer from real callbacks

Milestone 4:
SOE + source timestamp + quality mapping

Milestone 5:
Command execute + lifecycle

Milestone 6:
Multi-device channels

Milestone 7:
Serial support

Milestone 8:
Report export
