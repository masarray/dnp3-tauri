# DNP3 Rust Backend Patch V1

Patch kecil ini menambahkan backend Rust/Tauri untuk:

- TCP connect ke 1 DNP3 outstation
- Disconnect
- Manual Integrity Poll
- Manual Event Poll
- Check Link Status
- Emit event ke React:
  - `dnp3-value-update`
  - `dnp3-link-trace`
  - `dnp3-connection-state`

## Cara pasang

Copy file berikut ke project:

```text
src-tauri/src/main.rs
src-tauri/src/models.rs
src-tauri/src/dnp3_manager.rs
src-tauri/src/tauri_commands.rs
src/Dnp3BackendBridge.ts
```

Tambahkan dependency dari:

```text
Cargo.toml.dependency.patch
```

ke:

```text
src-tauri/Cargo.toml
```

## Cara pakai di App.tsx

Import helper:

```ts
import {
  connectTcp,
  disconnectDnp3,
  integrityPoll,
  eventPoll,
  checkLink,
  wireDnp3Events,
} from "./Dnp3BackendBridge";
```

Pasang listener di component:

```ts
useEffect(() => {
  let cleanup: undefined | (() => void);

  wireDnp3Events({
    onValue: (row) => {
      console.log("VALUE", row);
      // TODO: upsert ke Value Viewer state
    },
    onTrace: (row) => {
      console.log("TRACE", row);
      // TODO: prepend ke Link Trace state
    },
    onConnection: (state) => {
      console.log("CONNECTION", state);
      // TODO: update connection badge
    },
  }).then((fn) => (cleanup = fn));

  return () => cleanup?.();
}, []);
```

Bind button:

```ts
await connectTcp("127.0.0.1:20000", 1, 1024);
await integrityPoll();
await eventPoll();
await checkLink();
await disconnectDnp3();
```

## Catatan penting

Patch ini mengikuti API Rust Step Function DNP3 1.6/1.7 style: `spawn_master_tcp_client`, `MasterChannel.add_association`, `AssociationHandle.read`, dan `ReadHandler` iterator callback.

Kalau muncul compile error karena API minor berubah di `1.7.0-RC1`, kirim error-nya saja. Biasanya patch-nya kecil di signature trait/import.
