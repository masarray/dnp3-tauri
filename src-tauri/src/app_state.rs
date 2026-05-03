// src-tauri/src/app_state.rs

use std::collections::HashMap;
use std::sync::{Arc, Mutex};

#[derive(Default)]
pub struct AppState {
    pub channels: Arc<Mutex<HashMap<String, ChannelRuntime>>>,
}

pub struct ChannelRuntime {
    pub endpoint: String,
}