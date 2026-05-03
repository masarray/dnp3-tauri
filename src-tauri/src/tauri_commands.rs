use crate::dnp3_manager::Dnp3Manager;
use crate::models::ConnectTcpRequest;
use tauri::{AppHandle, State};
use tokio::sync::Mutex;

pub struct BackendState {
    pub manager: Mutex<Dnp3Manager>,
}

#[tauri::command]
pub async fn dnp3_connect_tcp(
    app: AppHandle,
    state: State<'_, BackendState>,
    request: ConnectTcpRequest,
) -> Result<(), String> {
    let mut manager = state.manager.lock().await;
    manager
        .connect_tcp(
            app,
            request.endpoint,
            request.master_address,
            request.outstation_address,
        )
        .await
}

#[tauri::command]
pub async fn dnp3_disconnect(app: AppHandle, state: State<'_, BackendState>) -> Result<(), String> {
    let mut manager = state.manager.lock().await;
    manager.disconnect(app).await
}

#[tauri::command]
pub async fn dnp3_integrity_poll(app: AppHandle, state: State<'_, BackendState>) -> Result<(), String> {
    let mut manager = state.manager.lock().await;
    manager.run_integrity_poll(app).await
}

#[tauri::command]
pub async fn dnp3_event_poll(app: AppHandle, state: State<'_, BackendState>) -> Result<(), String> {
    let mut manager = state.manager.lock().await;
    manager.run_event_poll(app).await
}

#[tauri::command]
pub async fn dnp3_check_link(app: AppHandle, state: State<'_, BackendState>) -> Result<(), String> {
    let mut manager = state.manager.lock().await;
    manager.check_link_status(app).await
}
