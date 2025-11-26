// use std::{ fs::File, io::{ Read, Seek, SeekFrom } };
// use tauri::http;
// use mime_guess::from_path;

// #[cfg_attr(mobile, tauri::mobile_entry_point)]
// pub fn run() {
//     tauri::Builder
//         ::default()
//         .plugin(tauri_plugin_dialog::init())
//         .register_uri_scheme_protocol("app-files", |_ctx, request| {
//             let uri = request.uri().to_string();
//             println!("Incoming URI: {}", uri);

//             // FIX: correct prefix stripping
//             let path = uri.trim_start_matches("app-files:/");
//             println!("Resolved path: {}", path);

//             if !std::path::Path::new(path).exists() {
//                 println!("File not found: {}", path);
//                 return http::Response
//                     ::builder()
//                     .status(http::StatusCode::NOT_FOUND)
//                     .header("Content-Type", "text/plain")
//                     .header("Access-Control-Allow-Origin", "*")
//                     .header("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS")
//                     .header("Access-Control-Allow-Headers", "*")
//                     .body(b"file not found".to_vec())
//                     .unwrap();
//             }

//             let mut file = File::open(path).unwrap();
//             let file_size = file.metadata().unwrap().len();
//             let mime_type = from_path(path)
//                 .first()
//                 .map(|m| m.essence_str().to_string())
//                 .unwrap_or_else(|| "application/octet-stream".into());

//             println!("Serving {} ({} bytes) as {}", path, file_size, mime_type);

//             // --- Handle Range requests ---
//             if let Some(range_header) = request.headers().get("range") {
//                 if let Ok(range_str) = range_header.to_str() {
//                     println!("Range header: {}", range_str);

//                     if let Some(range) = range_str.strip_prefix("bytes=") {
//                         let mut parts = range.split('-');
//                         let start: u64 = parts.next().unwrap_or("0").parse().unwrap_or(0);
//                         let end: u64 = parts
//                             .next()
//                             .and_then(|v| if v.is_empty() { None } else { v.parse().ok() })
//                             .unwrap_or(file_size - 1);

//                         let end = end.min(file_size - 1);
//                         let length = (end - start + 1) as usize;

//                         let mut buffer = vec![0; length];
//                         file.seek(SeekFrom::Start(start)).unwrap();
//                         let n = file.read(&mut buffer).unwrap(); // may be < length

//                         let content_range = format!(
//                             "bytes {}-{}/{}",
//                             start,
//                             start + (n as u64) - 1,
//                             file_size
//                         );

//                         return http::Response
//                             ::builder()
//                             .status(http::StatusCode::PARTIAL_CONTENT)
//                             .header("Content-Type", mime_type)
//                             .header("Content-Length", n.to_string())
//                             .header("Accept-Ranges", "bytes")
//                             .header("Content-Range", content_range)

//                             .header("Access-Control-Allow-Origin", "*")
//                             .header("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS")
//                             .header("Access-Control-Allow-Headers", "*")
//                             .body(buffer[..n].to_vec()) // only the part we actually read
//                             .unwrap();
//                     }
//                 }
//             }

//             // --- No Range: send full file ---
//             let data = std::fs::read(path).unwrap();
//             println!("Sending full file ({} bytes)", data.len());

//             http::Response
//                 ::builder()
//                 .status(http::StatusCode::OK)
//                 .header("Content-Type", mime_type)
//                 .header("Content-Length", data.len().to_string())
//                 .header("Accept-Ranges", "bytes") // required for audio/video

//                 // 🔑 Add CORS headers here too
//                 .header("Access-Control-Allow-Origin", "*")
//                 .header("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS")
//                 .header("Access-Control-Allow-Headers", "*")
//                 .body(data)
//                 .unwrap()
//         })
//         .run(tauri::generate_context!())
//         .expect("error while running tauri application");
// }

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
