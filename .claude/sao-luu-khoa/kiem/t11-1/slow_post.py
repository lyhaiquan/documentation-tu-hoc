from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import time

class H(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/hang":
            time.sleep(60)
            return
        self.send_response(200)
        self.send_header("Content-Length", "20")
        self.end_headers()
        try:
            for _ in range(20):
                self.wfile.write(b".")
                self.wfile.flush()
                time.sleep(1)
        except OSError:
            print("client đã bỏ đi")          # server chỉ biết khi nó thử ghi

H.do_POST = H.do_GET
ThreadingHTTPServer(("127.0.0.1", 8081), H).serve_forever()