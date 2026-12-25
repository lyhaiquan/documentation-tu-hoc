# -*- coding: utf-8 -*-
"""Thêm mục lục 8 sách (môn PRO, MSA) vào toc.json.
   Các sách này không nằm trong D:\\Documentation mà ở sach/ của repo, nên mktoc.py không quét tới.
   LL không có bookmark, bookmark của NETSEC là chú thích hình: dùng mục lục cấp chương soạn tay."""
import sys, os, json
sys.stdout.reconfigure(encoding='utf-8')
import fitz

HERE = os.path.dirname(os.path.abspath(__file__))
SACH = os.path.join(HERE, '..', 'sach')
BOOKS = [
    ('LL', 'OS-Linux-Networking/Linkers and Loaders (John Levine).pdf'),
    ('HTTPG', 'OS-Linux-Networking/HTTP The Definitive Guide (Gourley, Totty).pdf'),
    ('NETSEC', 'OS-Linux-Networking/Network Security 3rd Ed (Kaufman, Perlman, Speciner, Perlner).pdf'),
    ('EIP', 'System-Design-Architecture/Enterprise Integration Patterns (Hohpe, Woolf).pdf'),
    ('KAFKA', 'System-Design-Architecture/Kafka The Definitive Guide 2nd Ed (Shapira, Palino, Sivaram, Petty).pdf'),
    ('MSP', 'System-Design-Architecture/Microservices Patterns (Chris Richardson).pdf'),
    ('CD', 'System-Design-Architecture/Continuous Delivery (Humble, Farley).pdf'),
    ('OBS', 'System-Design-Architecture/Observability Engineering 2nd Ed (Majors, Fong-Jones, Miranda).pdf'),
    ('SP', 'OS-Linux-Networking/Systems Performance 2nd Ed (Brendan Gregg).pdf'),
    ('HLW', 'OS-Linux-Networking/How Linux Works 3rd Ed (Brian Ward).pdf'),
    ('LKP', 'OS-Linux-Networking/Linux Kernel Programming 2nd Ed (Kaiwan Billimoria).pdf'),
    ('LKP2', 'OS-Linux-Networking/Linux Kernel Programming Part 2 (Kaiwan Billimoria).pdf'),
    ('ADV', 'OS-Linux-Networking/Adventures with the Linux Command Line (William Shotts) - free.pdf'),
]
MANUAL = {
    # HLW: PDF không có bookmark; trang chương = trang sách + 24 (đo 21/12/2026)
    'HLW': [(1, 'Chapter 1: The Big Picture', 25), (1, 'Chapter 2: Basic Commands and Directory Hierarchy', 35), (1, 'Chapter 3: Devices', 71), (1, 'Chapter 4: Disks and Filesystems', 93), (1, 'Chapter 5: How the Linux Kernel Boots', 141), (1, 'Chapter 6: How User Space Starts', 161), (1, 'Chapter 7: System Configuration: Logging, System Time, Batch Jobs, and Users', 191), (1, 'Chapter 8: A Closer Look at Processes and Resource Utilization', 223), (1, 'Chapter 9: Understanding Your Network and Its Configuration', 247), (1, 'Chapter 10: Network Applications and Services', 293), (1, 'Chapter 11: Introduction to Shell Scripts', 315), (1, 'Chapter 12: Network File Transfer and Sharing', 339), (1, 'Chapter 13: User Environments', 359), (1, 'Chapter 14: A Brief Survey of the Linux Desktop and Printing', 371), (1, 'Chapter 15: Development Tools', 387), (1, 'Chapter 16: Introduction to Compiling Software from C Source Code', 409), (1, 'Chapter 17: Virtualization', 425), (1, 'Bibliography', 443), (1, 'Index', 447)],
    'LL': [(1, 'Chapter 1: Linking and Loading', 16), (1, 'Chapter 2: Architectural Issues', 36),
           (1, 'Chapter 3: Object Files', 68), (1, 'Chapter 4: Storage allocation', 127),
           (1, 'Chapter 5: Symbol management', 156), (1, 'Chapter 6: Libraries', 176),
           (1, 'Chapter 7: Relocation', 190), (1, 'Chapter 8: Loading and overlays', 207),
           (1, 'Chapter 9: Shared libraries', 232), (1, 'Chapter 10: Dynamic Linking and Loading', 251),
           (1, 'Chapter 11: Advanced techniques', 277), (1, 'Chapter 12: References', 296)],
    'NETSEC': [(1, 'Chapter 1: Introduction', 1), (1, 'Chapter 2: Introduction to Cryptography', 31),
               (1, 'Chapter 3: Secret Key Cryptography', 61), (1, 'Chapter 4: Modes of Operation', 85),
               (1, 'Chapter 5: Cryptographic Hashes', 105), (1, 'Chapter 6: First-Generation Public Key Algorithms', 135),
               (1, 'Chapter 7: Quantum Computing', 169), (1, 'Chapter 8: Post-Quantum Cryptography', None),
               (1, 'Chapter 9: Authentication of People', 249), (1, 'Chapter 10: Trusted Intermediaries', 281),
               (1, 'Chapter 11: Communication Session Establishment', 313), (1, 'Chapter 12: IPsec', 349),
               (1, 'Chapter 13: SSL/TLS and SSH', 367), (1, 'Chapter 14: Electronic Mail Security', 379),
               (1, 'Chapter 15: Electronic Money', 401), (1, 'Chapter 16: Cryptographic Tricks', 417),
               (1, 'Chapter 17: Folklore', 437)],
}
tp = os.path.join(HERE, 'toc.json')
out = json.load(open(tp, encoding='utf-8'))
for code, rel in BOOKS:
    d = fitz.open(os.path.join(SACH, rel.split('/')[-1]))
    if code in MANUAL:
        toc = []
        for l, t, p in MANUAL[code]:
            if p is None:  # tìm trang mở chương 8 (trang có chữ "8 POST-QUANTUM" ở đầu)
                p = next(i + 1 for i in range(201, 210) if ' '.join(d[i].get_text().split()).startswith('8 POST-QUANTUM'))
            toc.append([l, t, p])
    else:
        toc = [[l, t.strip(), p] for l, t, p in d.get_toc()]
    out[code] = {'path': rel, 'pages': len(d), 'toc': toc}
    print('%-7s pages=%4d toc=%4d' % (code, len(d), len(toc)))
json.dump(out, open(tp, 'w', encoding='utf-8'), ensure_ascii=False)
