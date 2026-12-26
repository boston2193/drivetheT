"""Local dev server: serves the game folder, and saves screenshots the page posts to /shot/<name>."""
import http.server,os,base64,re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
    def do_POST(self):
        n=re.sub(r'[^\w-]','',self.path.split('/')[-1]) or 'shot';d=self.rfile.read(int(self.headers['Content-Length']))
        os.makedirs('shots',exist_ok=True);open(f'shots/{n}.png','wb').write(base64.b64decode(d.split(b',',1)[1]));self.send_response(204);self.end_headers()
    def log_message(self,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128
http.server.ThreadingHTTPServer(('127.0.0.1',int(os.environ.get('PORT',8123))),H).serve_forever()
