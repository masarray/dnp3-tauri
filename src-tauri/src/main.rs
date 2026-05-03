mod dnp3_manager;
mod models;
mod tauri_commands;

use dnp3_manager::Dnp3Manager;
use tauri_commands::*;

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            app.manage(BackendState {
                manager: tokio::sync::Mutex::new(Dnp3Manager::new()),
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            dnp3_connect_tcp,
            dnp3_disconnect,
            dnp3_integrity_poll,
            dnp3_event_poll,
            dnp3_check_link
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri app");
}
