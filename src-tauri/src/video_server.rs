use std::{ fs::File, io::{ Read, Seek, SeekFrom, Write }, net::{ TcpListener, TcpStream } };

fn handle_client(mut stream: TcpStream) {
    let mut buffer = [0; 2048];
    if let Ok(size) = stream.read(&mut buffer) {
        let request = String::from_utf8_lossy(&buffer[..size]);

        if request.starts_with("GET /video") {
            let request_line = request.lines().next().unwrap_or("");
            let mut parts = request_line.split_whitespace();
            let _method = parts.next();
            let uri = parts.next().unwrap_or("/");
            let uri = uri.replacen("/video", "/", 1);

            let path = &uri[1..];
            println!("{}", path);
            let mut file = match File::open(path) {
                Ok(f) => f,
                Err(_) => {
                    let _ = stream.write_all(b"HTTP/1.1 404 Not Found\r\n\r\n");
                    return;
                }
            };

            let metadata = match file.metadata() {
                Ok(m) => m,
                Err(_) => {
                    return;
                }
            };
            let total_size = metadata.len();

            let mut start: u64 = 0;
            let mut end: u64 = total_size - 1;

            // Parse range header
            for line in request.lines() {
                if line.to_lowercase().starts_with("range: bytes=") {
                    if let Some(range_str) = line.split('=').nth(1) {
                        let parts: Vec<&str> = range_str.split('-').collect();
                        if let Ok(s) = parts[0].parse::<u64>() {
                            start = s;
                        }
                        if parts.len() > 1 && !parts[1].is_empty() {
                            if let Ok(e) = parts[1].parse::<u64>() {
                                end = e;
                            }
                        }
                    }
                }
            }

            let content_length = end - start + 1;
            if file.seek(SeekFrom::Start(start)).is_err() {
                return;
            }

            let mut buffer = vec![0; content_length as usize];
            if file.read_exact(&mut buffer).is_err() {
                return;
            }

            let mut response = String::new();
            if start > 0 || end < total_size - 1 {
                response.push_str("HTTP/1.1 206 Partial Content\r\n");
                response.push_str(
                    &format!("Content-Range: bytes {}-{}/{}\r\n", start, end, total_size)
                );
            } else {
                response.push_str("HTTP/1.1 200 OK\r\n");
            }

            response.push_str("Content-Type: video/mp4\r\n");
            response.push_str(&format!("Content-Length: {}\r\n", content_length));
            response.push_str("Accept-Ranges: bytes\r\n");
            response.push_str("\r\n");

            // Try sending headers + chunk, but ignore disconnects
            if stream.write_all(response.as_bytes()).is_err() {
                return;
            }
            let _ = stream.write_all(&buffer); // ignore error if client closed
        } else {
            let _ = stream.write_all(b"HTTP/1.1 404 Not Found\r\n\r\n");
        }
    }
}

pub fn start_server() -> std::io::Result<()> {
    let listener = TcpListener::bind("127.0.0.1:24584")?;
    println!("Video server running at http://127.0.0.1:24584/video");

    for stream in listener.incoming() {
        match stream {
            Ok(stream) => {
                std::thread::spawn(|| handle_client(stream));
            }
            Err(e) => eprintln!("Connection failed: {}", e),
        }
    }
    Ok(())
}
