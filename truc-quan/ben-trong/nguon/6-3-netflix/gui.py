# Gửi 4 GB từ file (đã nằm trong RAM) qua TCP thật trên 127.0.0.1, hai cách. In ra số giây CPU của bên gửi.
import os, socket, sys, tempfile, threading, resource
CO, LAN = 256 << 20, 16
f = tempfile.TemporaryFile(); f.write(os.urandom(1 << 20) * 256); f.flush()
def nhan(s):
    k = s.accept()[0]; b = bytearray(1 << 20)
    while k.recv_into(b): pass
def gui(cach):
    s = socket.create_server(('127.0.0.1', 0)); pid = os.fork()
    if pid == 0: nhan(s); os._exit(0)
    k = socket.create_connection(s.getsockname()); d = f.fileno(); a = resource.getrusage(resource.RUSAGE_SELF)
    for _ in range(LAN):
        v = 0
        while v < CO:
            if cach == 'chep': b = os.pread(d, 1 << 17, v); k.sendall(b); v += len(b)   # nhân -> chương trình -> nhân
            else: v += os.sendfile(k.fileno(), d, v, CO - v)                             # nhân tự đưa thẳng ra card mạng
    k.close(); os.waitpid(pid, 0); z = resource.getrusage(resource.RUSAGE_SELF); return z.ru_utime + z.ru_stime - a.ru_utime - a.ru_stime
print(min(gui('chep') for _ in range(3)), min(gui('thang') for _ in range(3)))
