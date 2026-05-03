import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

export type Dnp3ValueRow = {
  pointType: string;
  index: number;
  value: string;
  flags: string;
  quality: string;
  source: string;
  receivedAtLocal: string;
};

export type Dnp3TraceRow = {
  timestampLocal: string;
  direction: string;
  level: string;
  summary: string;
};

export type Dnp3ConnectionState = {
  state: string;
  detail: string;
};

export async function connectTcp(endpoint = "127.0.0.1:20000", masterAddress = 1, outstationAddress = 1024) {
  return invoke("dnp3_connect_tcp", {
    request: {
      endpoint,
      masterAddress,
      outstationAddress,
    },
  });
}

export async function disconnectDnp3() {
  return invoke("dnp3_disconnect");
}

export async function integrityPoll() {
  return invoke("dnp3_integrity_poll");
}

export async function eventPoll() {
  return invoke("dnp3_event_poll");
}

export async function checkLink() {
  return invoke("dnp3_check_link");
}

export async function wireDnp3Events(handlers: {
  onValue?: (row: Dnp3ValueRow) => void;
  onTrace?: (row: Dnp3TraceRow) => void;
  onConnection?: (state: Dnp3ConnectionState) => void;
}) {
  const unlistenValue = await listen<Dnp3ValueRow>("dnp3-value-update", (event) => handlers.onValue?.(event.payload));
  const unlistenTrace = await listen<Dnp3TraceRow>("dnp3-link-trace", (event) => handlers.onTrace?.(event.payload));
  const unlistenConnection = await listen<Dnp3ConnectionState>("dnp3-connection-state", (event) => handlers.onConnection?.(event.payload));

  return () => {
    unlistenValue();
    unlistenTrace();
    unlistenConnection();
  };
}
