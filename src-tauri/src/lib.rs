

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod video_server;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // Start video server in background
    std::thread::spawn(|| {
        if let Err(e) = video_server::start_server() {
            eprintln!("Video server error: {}", e);
        }
    });

    tauri::Builder
        ::default()
        .plugin(tauri_plugin_dialog::init())
        .run(tauri::generate_context!())
        .expect("error while running tauri app");
}
