use dnp3::master::*;
use dnp3::tcp::*;
use dnp3::link::*;
use dnp3::app::*;

use tauri::AppHandle;
use crate::models::ValueRow;

pub struct Dnp3Manager {
    pub runtime: Option<Runtime>,
    pub app: Option<AppHandle>,
}

impl Dnp3Manager {
    pub fn new() -> Self {
        Self {
            runtime: None,
            app: None,
        }
    }

    pub async fn connect_tcp(
        &mut self,
        endpoint: String,
        outstation_addr: u16,
    ) -> Result<(), String> {

        let runtime = Runtime::new(RuntimeConfig::default());

        let endpoint = endpoint.parse().map_err(|e| e.to_string())?;

        let channel = MasterChannel::create_tcp_channel(
            &runtime,
            LinkErrorMode::Close,
            MasterChannelConfig::new(1),
            EndpointList::new(endpoint),
        ).map_err(|e| format!("{:?}", e))?;

        let app = self.app.clone().ok_or("AppHandle not set")?;

        let association = channel.add_association(
            outstation_addr,
            AssociationConfig::default(),
            Box::new(MyHandler { app }),
        ).map_err(|e| format!("{:?}", e))?;

        channel.enable().map_err(|e| format!("{:?}", e))?;

        self.runtime = Some(runtime);

        Ok(())
    }
}

// =======================
// READ HANDLER
// =======================

struct MyHandler {
    app: AppHandle,
}

impl ReadHandler for MyHandler {

    fn handle_binary_input(
        &mut self,
        _info: HeaderInfo,
        values: &[BinaryInput],
    ) {
        for v in values {
            println!("Binary Input {} = {}", v.index, v.value);

            let payload = ValueRow {
                point_type: "Binary Input".into(),
                index: v.index,
                value: v.value.to_string(),
            };

            let _ = self.app.emit("value-update", payload);
        }
    }

    fn handle_analog_input(
        &mut self,
        _info: HeaderInfo,
        values: &[AnalogInput],
    ) {
        for v in values {
            println!("Analog {} = {}", v.index, v.value);

            let payload = ValueRow {
                point_type: "Analog Input".into(),
                index: v.index,
                value: v.value.to_string(),
            };

            let _ = self.app.emit("value-update", payload);
        }
    }
}