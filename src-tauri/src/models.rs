use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ConnectTcpRequest {
    pub endpoint: String,
    pub master_address: u16,
    pub outstation_address: u16,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ConnectionStateEvent {
    pub state: String,
    pub detail: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ValueRow {
    pub point_type: String,
    pub index: u16,
    pub value: String,
    pub flags: String,
    pub quality: String,
    pub source: String,
    pub received_at_local: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LinkTraceRow {
    pub timestamp_local: String,
    pub direction: String,
    pub level: String,
    pub summary: String,
}
