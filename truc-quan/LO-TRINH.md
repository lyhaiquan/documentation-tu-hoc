# Lộ trình trang trực quan

File này do `truc-quan/lap-lo-trinh.py` sinh ra. Sửa danh sách trang trong script rồi chạy lại, đừng sửa tay.

- Bám đúng giáo án `giao-an-theo-mon.html`: **13 chương** (mỗi môn một chương), **258 ngày học**.
- Gom thành **163 trang trực quan**, mỗi trang 1–3 ngày học liền mạch, dự kiến 6–11 bước như trang Thay trang.
- Script đã kiểm: cả 258 ngày đều thuộc đúng một trang, không ngày nào bị sót hay trùng.
- "Nội dung phải có" lấy tự động từ mục lục PDF, đúng các trang sách mà giáo án giao đọc. Khi làm trang, mỗi mục phải có mặt ở ít nhất một bước.
- Link sách mở thẳng file PDF trong `sach/` trên ổ, đúng trang.
- Thứ tự làm đề xuất: theo tuần học trong giáo án (cột "Tuần").

## Tổng quan theo chương

| Chương | Môn | Ngày học | Số trang | Đã xong |
|---|---|---|---|---|
| 1 | LIN · Linux thực hành | 5 | 2 | 0 |
| 2 | SYS · Lập trình hệ thống | 23 | 14 | 0 |
| 3 | KER · Hệ điều hành và nội tại kernel | 22 | 16 | 1 |
| 4 | NET · Mạng chuyên sâu | 25 | 15 | 0 |
| 5 | PRO · Chuyên đề kinh điển: liên kết, HTTP, bảo mật mạng | 18 | 10 | 0 |
| 6 | GOL · Lập trình Go | 19 | 13 | 0 |
| 7 | CON · Container và Docker | 12 | 10 | 0 |
| 8 | K8S · Kubernetes | 12 | 9 | 0 |
| 9 | DBS · Database internals | 22 | 14 | 0 |
| 10 | DIS · Hệ phân tán | 19 | 15 | 0 |
| 11 | MSA · Kiến trúc microservice và tích hợp | 31 | 17 | 0 |
| 12 | AIS · AI infrastructure | 26 | 16 | 0 |
| 13 | PRF · Hiệu năng hệ thống | 24 | 12 | 0 |
| | **Tổng** | **258** | **163** | **1** |

## Chương 1. Linux thực hành (LIN): 2 trang, 5 ngày

Dùng Linux trôi chảy như công cụ hằng ngày và kiểm máy trước khi vào các môn sâu. Môn đã rút gọn vì bạn có nền: ngày đầu có bài tự kiểm đầu vào, chỗ nào đạt thì bỏ qua đọc, chỉ làm thực hành.

### 1.1 Shell: mở rộng, chuyển hướng, ống và quyền ⬜

`lin-shell` · tuần 1 · ngày LIN-1, LIN-2

- **LIN-1: Kiểm máy và bài tự kiểm đầu vào**
  - Đọc [TLCL tr.37–49](../sach/The%20Linux%20Command%20Line%207th%20Internet%20Ed%20%28William%20Shotts%29%20-%20free.pdf#page=37): Ch.3: Exploring the System (chỉ đọc nếu bài tự kiểm bên dưới trượt)
    - 3 – Exploring the System (tr.37)
      - More Fun with ls (tr.37)
      - Determining a File's Type with file (tr.40)
      - Viewing File Contents with less (tr.41)
      - Taking a Guided Tour (tr.43)
      - Symbolic Links (tr.47)
      - Hard Links (tr.48)
      - Summing Up (tr.48)
      - Further Reading (tr.49)
- **LIN-2: Shell sâu: mở rộng, chuyển hướng, quyền**
  - Đọc [TLCL tr.80–107](../sach/The%20Linux%20Command%20Line%207th%20Internet%20Ed%20%28William%20Shotts%29%20-%20free.pdf#page=80): Ch.6–7: Redirection; Seeing the World as the Shell Sees It
    - 6 – Redirection (tr.80)
      - Standard Input, Output, and Error (tr.80)
      - Redirecting Standard Output (tr.81)
      - Group Commands (tr.83)
      - Redirecting Standard Error (tr.83)
      - Redirecting Standard Input (tr.85)
      - Pipelines (tr.87)
      - Summing Up (tr.93)
    - 7 – Seeing the World as the Shell Sees It (tr.95)
      - Expansion (tr.95)
      - Quoting (tr.102)
      - Summing Up (tr.107)
      - Further Reading (tr.107)
  - Đọc [TLCL tr.117–136](../sach/The%20Linux%20Command%20Line%207th%20Internet%20Ed%20%28William%20Shotts%29%20-%20free.pdf#page=117): Ch.9: Permissions
    - 9 – Permissions (tr.117)
      - Users, Group Members, and Everybody Else (tr.118)
      - Reading, Writing, and Executing (tr.119)
      - Changing Identities (tr.128)
      - Exercising Our Privileges (tr.133)
      - Changing Your Password (tr.135)
      - Summing Up (tr.136)
      - Further Reading (tr.136)

### 1.2 Tiến trình, đĩa, mạng và xử lý văn bản trên dòng lệnh ⬜

`lin-cong-cu` · tuần 1 · ngày LIN-3, LIN-4, LIN-5

- **LIN-3: Tiến trình, đĩa và hệ thống file thực dụng**
  - Đọc [TLCL tr.137–156](../sach/The%20Linux%20Command%20Line%207th%20Internet%20Ed%20%28William%20Shotts%29%20-%20free.pdf#page=137): Ch.10: Processes
    - 10 – Processes (tr.137)
      - How a Process Works (tr.137)
      - Viewing Processes (tr.138)
      - Controlling Processes (tr.143)
      - Signals (tr.148)
      - Shutting Down the System (tr.153)
      - More Process-Related Commands (tr.153)
      - Summing Up (tr.154)
  - Đọc [TLCL tr.217–239](../sach/The%20Linux%20Command%20Line%207th%20Internet%20Ed%20%28William%20Shotts%29%20-%20free.pdf#page=217): Ch.15: Storage Media
    - 15 – Storage Media (tr.217)
      - Mounting and Unmounting Storage Devices (tr.217)
      - Creating New Filesystems (tr.227)
      - Testing and Repairing Filesystems (tr.233)
      - Moving Data Directly to and from Devices (tr.234)
      - Creating CD-ROM Images (tr.235)
      - Writing CD-ROM Images (tr.236)
      - Verifying Data (tr.237)
      - Summing Up (tr.238)
      - Further Reading (tr.238)
- **LIN-4: Mạng, văn bản và tìm kiếm: bộ công cụ điều tra**
  - Đọc [TLCL tr.240–255](../sach/The%20Linux%20Command%20Line%207th%20Internet%20Ed%20%28William%20Shotts%29%20-%20free.pdf#page=240): Ch.16: Networking
    - 16 – Networking (tr.240)
      - Examining and Monitoring a Network (tr.241)
      - Transporting Files Over a Network (tr.245)
      - Secure Communication with Remote Hosts (tr.249)
      - Summing Up (tr.255)
      - Further Reading (tr.255)
  - Đọc [TLCL tr.291–312](../sach/The%20Linux%20Command%20Line%207th%20Internet%20Ed%20%28William%20Shotts%29%20-%20free.pdf#page=291): Ch.19: Regular Expressions
    - 19 – Regular Expressions (tr.291)
      - What are Regular Expressions? (tr.291)
      - grep (tr.291)
      - Metacharacters and Literals (tr.294)
      - The Any Character (tr.294)
      - Anchors (tr.295)
      - Bracket Expressions and Character Classes (tr.296)
      - POSIX Basic vs. Extended Regular Expressions (tr.302)
      - Alternation (tr.303)
      - Quantifiers (tr.304)
      - Putting Regular Expressions to Work (tr.307)
      - Summing Up (tr.311)
      - Further Reading (tr.312)
- **LIN-5: Kịch bản thật: công cụ health.sh và tổng kết**
  - Đọc [TLCL tr.406–452](../sach/The%20Linux%20Command%20Line%207th%20Internet%20Ed%20%28William%20Shotts%29%20-%20free.pdf#page=406): Ch.24–27: First Script; Starting a Project; Top-Down Design; Flow Control with if
    - 24 – Writing Your First Script (tr.406)
      - What are Shell Scripts? (tr.406)
      - How to Write a Shell Script (tr.406)
      - Script File Format (tr.407)
      - Executable Permissions (tr.408)
      - Script File Location (tr.408)
      - More Formatting Tricks (tr.410)
      - Summing Up (tr.412)
      - Further Reading (tr.412)
    - 25 – Starting a Project (tr.413)
      - First Stage: Minimal Document (tr.413)
      - Second Stage: Adding a Little Data (tr.415)
      - Variables and Constants (tr.416)
      - Here Documents (tr.421)
      - Summing Up (tr.424)
      - Further Reading (tr.424)
    - … và 17 mục nữa trong mục lục

## Chương 2. Lập trình hệ thống (SYS): 14 trang, 23 ngày

Hiểu một chương trình C trở thành tiến trình thế nào: mã máy, ngăn xếp, cache, liên kết, bộ nhớ ảo, tiến trình, tín hiệu, I/O, luồng. Đây là tầng ngay dưới kernel.

### 2.1 Từ hello.c tới tiến trình đang chạy ⬜

`sys-tu-ma-den-tien-trinh` · tuần 3 · ngày SYS-1

- **SYS-1: Từ hello.c tới tiến trình đang chạy**
  - Đọc [CSAPP tr.31–58](../sach/CSAPP_2016.pdf#page=31): Ch.1: A Tour of Computer Systems
    - Tour of Computer Systems (tr.31)
    - Information Is Bits + Context (tr.33)
    - Programs Are Translated by Other Programs into Different Forms (tr.34)
    - It Pays to Understand How Compilation Systems Work (tr.36)
    - Processors Read and Interpret Instructions Stored in Memory (tr.37)
    - Caches Matter (tr.41)
    - Storage Devices Form a Hierarchy (tr.44)
    - The Operating System Manages the Hardware (tr.44)
    - Systems Communicate with Other Systems Using Networks (tr.49)
    - Important Themes (tr.52)
    - Summary (tr.57)

### 2.2 Bit, byte, endian và số bù hai ⬜

`sys-bieu-dien-so` · tuần 3 · ngày SYS-2

- **SYS-2: Thông tin là bit: lưu trữ và số nguyên**
  - Đọc [CSAPP tr.60–98](../sach/CSAPP_2016.pdf#page=60): Ch.2 mở đầu; 2.1–2.2: Information Storage; Integer Representations
    - Representing & Manipulating Information (tr.60)
    - Information Storage (tr.63)
    - Integer Representations (tr.88)

### 2.3 Mã máy x86-64: thanh ghi, rẽ nhánh, ngăn xếp gọi hàm ⬜

`sys-assembly` · tuần 3 · ngày SYS-3, SYS-4, SYS-5

- **SYS-3: Mã máy x86-64: mã hoá, thanh ghi, phép tính**
  - Đọc [CSAPP tr.197–227](../sach/CSAPP_2016.pdf#page=197): 3.2–3.5: Program Encodings, Accessing Information, Arithmetic
    - Program Encodings (tr.197)
    - Data Formats (tr.205)
    - Accessing Information (tr.207)
    - Arithmetic and Logical Operations (tr.219)
- **SYS-4: Điều khiển luồng trong assembly**
  - Đọc [CSAPP tr.228–265](../sach/CSAPP_2016.pdf#page=228): 3.6: Control
    - Control (tr.228)
- **SYS-5: Thủ tục và mảng: ngăn xếp, đối số, địa chỉ phần tử**
  - Đọc [CSAPP tr.266–292](../sach/CSAPP_2016.pdf#page=266): 3.7–3.8: Procedures, Array Allocation and Access
    - Procedures (tr.266)
    - Array Allocation and Access (tr.283)

### 2.4 Căn chỉnh struct và tràn bộ đệm ⬜

`sys-tran-bo-dem` · tuần 4 · ngày SYS-6

- **SYS-6: Căn chỉnh cấu trúc, tràn bộ đệm, và khái niệm hệ thống**
  - Đọc [CSAPP tr.293–320](../sach/CSAPP_2016.pdf#page=293): 3.9–3.10: Heterogeneous Data Structures (căn chỉnh); Combining Control and Data (tràn bộ đệm)
    - Heterogeneous Data Structures (tr.293)
    - Combining Control and Data in Machine-Level Programs (tr.304)
  - Đọc [TLPI tr.87–96](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=87): Ch.3: System Programming Concepts (đoạn đầu: syscall, thư viện)
    - 3: System Programming Concepts (tr.87)
    - 3.1 System Calls (tr.87)
    - 3.2 Library Functions (tr.90)
    - 3.3 The Standard C Library; The GNU C Library ( glibc) (tr.91)
    - 3.4 Handling Errors from System Calls and Library Functions (tr.92)
    - 3.5 Notes on the Example Programs in This Book (tr.94)
      - 3.5.1 Command-Line Options and Arguments (tr.94)
      - 3.5.2 Common Functions and Header Files (tr.95)

### 2.5 Phân cấp bộ nhớ và cache ⬜

`sys-cache` · tuần 5 · ngày SYS-7, SYS-8

- **SYS-7: Phân cấp bộ nhớ: cục bộ và bộ nhớ đệm**
  - Đọc [CSAPP tr.632–660](../sach/CSAPP_2016.pdf#page=632): 6.2–6.4: Locality, The Memory Hierarchy, Cache Memories
    - Locality (tr.632)
    - The Memory Hierarchy (tr.637)
    - Cache Memories (tr.642)
- **SYS-8: Viết code thân thiện với cache; bắt đầu liên kết**
  - Đọc [CSAPP tr.661–675](../sach/CSAPP_2016.pdf#page=661): 6.5–6.6: Writing Cache-Friendly Code; Impact of Caches
    - Writing Cache-Friendly Code (tr.661)
    - Putting It Together: The Impact of Caches on Program Performance (tr.667)
  - Đọc [CSAPP tr.698–715](../sach/CSAPP_2016.pdf#page=698): 7.1–7.5: Compiler Drivers, Static Linking, Object Files, Symbols
    - Compiler Drivers (tr.698)
    - Static Linking (tr.699)
    - Object Files (tr.700)
    - Relocatable Object Files (tr.701)
    - Symbols and Symbol Tables (tr.702)
    - Symbol Resolution (tr.706)

### 2.6 Liên kết, tái định vị và nạp chương trình ⬜

`sys-lien-ket` · tuần 5 · ngày SYS-9

- **SYS-9: Tái định vị, file thực thi, nạp chương trình, thư viện chia sẻ**
  - Đọc [CSAPP tr.716–746](../sach/CSAPP_2016.pdf#page=716): 7.7–7.12: Relocation, Executables, Loading, Dynamic Linking, PIC, Interpositioning
    - Relocation (tr.716)
    - Executable Object Files (tr.722)
    - Loading Executable Object Files (tr.724)
    - Dynamic Linking with Shared Libraries (tr.725)
    - Loading and Linking Shared Libraries from Applications (tr.728)
    - Position-Independent Code (PIC) (tr.731)
    - Library Interpositioning (tr.734)
    - Tools for Manipulating Object Files (tr.740)
    - Summary (tr.740)

### 2.7 Ngoại lệ, fork, exec, wait ⬜

`sys-tien-trinh` · tuần 6 · ngày SYS-10, SYS-11, SYS-12

- **SYS-10: Ngoại lệ và tiến trình**
  - Đọc [CSAPP tr.747–763](../sach/CSAPP_2016.pdf#page=747): Ch.8 mở đầu; 8.1–8.3: Exceptions, Processes
    - Exceptional Control Flow (tr.747)
    - Exceptions (tr.749)
    - Processes (tr.758)
    - System Call Error Handling (tr.763)
  - Đọc [TLPI tr.157–170](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=157): Ch.6: Processes (đoạn đầu)
    - 6: Processes (tr.157)
    - 6.1 Processes and Programs (tr.157)
    - 6.2 Process ID and Parent Process ID (tr.158)
    - 6.3 Memory Layout of a Process (tr.159)
    - 6.4 Virtual Memory Management (tr.162)
    - 6.5 The Stack and Stack Frames (tr.165)
    - 6.6 Command-Line Arguments (argc, argv) (tr.166)
    - 6.7 Environment List (tr.169)
- **SYS-11: Điều khiển tiến trình: fork và exec**
  - Đọc [CSAPP tr.764–781](../sach/CSAPP_2016.pdf#page=764): 8.4: Process Control
    - Process Control (tr.764)
  - Đọc [TLPI tr.557–574](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=557): Ch.24: Process Creation
    - 24: Process Creation (tr.557)
    - 24.1 Overview of fork(), exit(), wait(), and execve() (tr.557)
    - 24.2 Creating a New Process: fork() (tr.559)
      - 24.2.1 File Sharing Between Parent and Child (tr.561)
      - 24.2.2 Memory Semantics of fork() (tr.564)
    - 24.3 The vfork() System Call (tr.566)
    - 24.4 Race Conditions After fork() (tr.569)
    - 24.5 Avoiding Race Conditions by Synchronizing with Signals (tr.571)
    - 24.6 Summary (tr.573)
    - 24.7 Exercises (tr.574)
- **SYS-12: Theo dõi tiến trình con và thực thi chương trình**
  - Đọc [TLPI tr.585–606](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=585): Ch.26: Monitoring Child Processes
    - 26: Monitoring Child Processes (tr.585)
    - 26.1 Waiting on a Child Process (tr.585)
      - 26.1.1 The wait() System Call (tr.585)
      - 26.1.2 The waitpid() System Call (tr.588)
      - 26.1.3 The Wait Status Value (tr.589)
      - 26.1.4 Process Termination from a Signal Handler (tr.593)
      - 26.1.5 The waitid() System Call (tr.594)
      - 26.1.6 The wait3() and wait4() System Calls (tr.596)
    - 26.2 Orphans and Zombies (tr.597)
    - 26.3 The SIGCHLD Signal (tr.599)
      - 26.3.1 Establishing a Handler for SIGCHLD (tr.599)
      - 26.3.2 Delivery of SIGCHLD for Stopped Children (tr.603)
      - 26.3.3 Ignoring Dead Child Processes (tr.603)
    - 26.4 Summary (tr.605)
    - 26.5 Exercises (tr.606)
  - Đọc [TLPI tr.607–620](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=607): Ch.27: Program Execution (mở đầu)
    - 27: Program Execution (tr.607)
    - 27.1 Executing a New Program: execve() (tr.607)
    - 27.2 The exec() Library Functions (tr.611)
      - 27.2.1 The PATH Environment Variable (tr.612)
      - 27.2.2 Specifying Program Arguments as a List (tr.614)
      - 27.2.3 Passing the Caller’s Environment to the New Program (tr.614)
      - 27.2.4 Executing a File Referred to by a Descriptor: fexecve() (tr.615)
    - 27.3 Interpreter Scripts (tr.616)
    - 27.4 File Descriptors and exec() (tr.619)

### 2.8 Tín hiệu ⬜

`sys-tin-hieu` · tuần 7 · ngày SYS-13

- **SYS-13: Tín hiệu**
  - Đọc [CSAPP tr.782–806](../sach/CSAPP_2016.pdf#page=782): 8.5: Signals
    - Signals (tr.782)
  - Đọc [TLPI tr.465–475](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=465): Ch.21: Signal Handlers (đoạn đầu)
    - 21: Signals: Signal Handlers (tr.465)
    - 21.1 Designing Signal Handlers (tr.466)
      - 21.1.1 Signals Are Not Queued (Revisited) (tr.466)
      - 21.1.2 Reentrant and Async-Signal-Safe Functions (tr.466)
      - 21.1.3 Global Variables and the sig_atomic_t Data Type (tr.472)
    - 21.2 Other Methods of Terminating a Signal Handler (tr.472)
      - 21.2.1 Performing a Nonlocal Goto from a Signal Handler (tr.473)

### 2.9 Bộ nhớ ảo: dịch địa chỉ từ đầu đến cuối ⬜

`sys-dich-dia-chi` · tuần 7 · ngày SYS-14

- **SYS-14: Bộ nhớ ảo (1): dịch địa chỉ**
  - Đọc [CSAPP tr.826–849](../sach/CSAPP_2016.pdf#page=826): 9.1–9.6: VM, Address Translation
    - Virtual Memory (tr.826)
    - Physical and Virtual Addressing (tr.828)
    - Address Spaces (tr.829)
    - VM as a Tool for Caching (tr.830)
    - VM as a Tool for Memory Management (tr.836)
    - VM as a Tool for Memory Protection (tr.837)
    - Address Translation (tr.838)
  - Đọc [CSAPP tr.850–857](../sach/CSAPP_2016.pdf#page=850): 9.7: Case Study Intel Core i7/Linux
    - Case Study: The Intel Core i7/Linux Memory System (tr.850)

### 2.10 mmap và bộ cấp phát động (malloc) ⬜

`sys-mmap-malloc` · tuần 7 · ngày SYS-15, SYS-16

- **SYS-15: Bộ nhớ ảo (2): ánh xạ bộ nhớ và cấp phát động**
  - Đọc [CSAPP tr.858–889](../sach/CSAPP_2016.pdf#page=858): 9.8–9.9: Memory Mapping; Dynamic Memory Allocation
    - Memory Mapping (tr.858)
    - Dynamic Memory Allocation (tr.864)
- **SYS-16: Cấp phát bộ nhớ và `mmap` ở mặt Linux**
  - Đọc [TLPI tr.183–196](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=183): Ch.7: Memory Allocation
    - 7: Memory Allocation (tr.183)
    - 7.1 Allocating Memory on the Heap (tr.183)
      - 7.1.1 Adjusting the Program Break: brk() and sbrk() (tr.183)
      - 7.1.2 Allocating Memory on the Heap: malloc() and free() (tr.184)
      - 7.1.3 Implementation of malloc() and free() (tr.188)
      - 7.1.4 Other Methods of Allocating Memory on the Heap (tr.191)
    - 7.2 Allocating Memory on the Stack: alloca() (tr.194)
    - 7.3 Summary (tr.195)
    - 7.4 Exercises (tr.196)
  - Đọc [TLPI tr.1061–1078](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=1061): Ch.49: Memory Mappings (đến hết mmap file)
    - 49: Memory Mappings (tr.1061)
    - 49.1 Overview (tr.1061)
    - 49.2 Creating a Mapping: mmap() (tr.1064)
    - 49.3 Unmapping a Mapped Region: munmap() (tr.1067)
    - 49.4 File Mappings (tr.1068)
      - 49.4.1 Private File Mappings (tr.1068)
      - 49.4.2 Shared File Mappings (tr.1069)
      - 49.4.3 Boundary Cases (tr.1073)
      - 49.4.4 Memory Protection and File Access Mode Interactions (tr.1074)
    - 49.5 Synchronizing a Mapped Region: msync() (tr.1075)
    - 49.6 Additional mmap() Flags (tr.1077)
    - 49.7 Anonymous Mappings (tr.1078)

### 2.11 File descriptor, I/O và bộ đệm ⬜

`sys-io` · tuần 8 · ngày SYS-17, SYS-18

- **SYS-17: I/O mức hệ thống: mô tả tệp và mô hình I/O phổ quát**
  - Đọc [CSAPP tr.912–935](../sach/CSAPP_2016.pdf#page=912): Ch.10 đến 10.9: Unix I/O, Files, Sharing, Redirection
    - System-Level IO (tr.912)
    - Unix I/O (tr.913)
    - Files (tr.914)
    - Opening and Closing Files (tr.916)
    - Reading and Writing Files (tr.918)
    - Robust Reading and Writing with the (tr.920)
    - Package (tr.920)
    - Reading File Metadata (tr.926)
    - Reading Directory Contents (tr.928)
    - Sharing Files (tr.929)
    - I/O Redirection (tr.932)
    - Standard I/O (tr.934)
    - Putting It Together: Which I/O Functions Should I Use? (tr.934)
  - Đọc [TLPI tr.113–124](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=113): Ch.4: File I/O, Universal I/O Model (đầu chương)
    - 4: File I/O: The Universal I/O Model (tr.113)
    - 4.1 Overview (tr.113)
    - 4.2 Universality of I/O (tr.116)
    - 4.3 Opening a File: open() (tr.116)
      - 4.3.1 The open() flags Argument (tr.118)
      - 4.3.2 Errors from open() (tr.121)
      - 4.3.3 The creat() System Call (tr.122)
    - 4.4 Reading from a File: read() (tr.123)
    - 4.5 Writing to a File: write() (tr.124)
    - 4.6 Closing a File: close() (tr.124)
- **SYS-18: I/O chi tiết và bộ đệm**
  - Đọc [TLPI tr.133–156](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=133): Ch.5: File I/O: Further Details
    - 5: File I/O: Further Details (tr.133)
    - 5.1 Atomicity and Race Conditions (tr.134)
    - 5.2 File Control Operations: fcntl() (tr.136)
    - 5.3 Open File Status Flags (tr.137)
    - 5.4 Relationship Between File Descriptors and Open Files (tr.138)
    - 5.5 Duplicating File Descriptors (tr.140)
    - 5.6 File I/O at a Specified Offset: pread() and pwrite() (tr.142)
    - 5.7 Scatter-Gather I/O: readv() and writev() (tr.143)
    - 5.8 Truncating a File: truncate() and ftruncate() (tr.147)
    - 5.9 Nonblocking I/O (tr.147)
    - 5.10 I/O on Large Files (tr.148)
    - 5.11 The /dev/fd Directory (tr.151)
    - 5.12 Creating Temporary Files (tr.152)
    - 5.13 Summary (tr.153)
    - 5.14 Exercises (tr.154)
  - Đọc [TLPI tr.277–288](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=277): Ch.13: File I/O Buffering (đoạn đầu)
    - 13: File I/O Buffering (tr.277)
    - 13.1 Kernel Buffering of File I/O: The Buffer Cache (tr.277)
    - 13.2 Buffering in the stdio Library (tr.281)
    - 13.3 Controlling Kernel Buffering of File I/O (tr.283)
    - 13.4 Summary of I/O Buffering (tr.287)
    - 13.5 Advising the Kernel About I/O Patterns (tr.288)

### 2.12 Ống (pipe) và FIFO ⬜

`sys-ong-fifo` · tuần 9 · ngày SYS-19

- **SYS-19: Ống và FIFO: giao tiếp giữa tiến trình**
  - Đọc [TLPI tr.933–964](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=933): Ch.44: Pipes and FIFOs
    - 44: Pipes and FIFOs (tr.933)
    - 44.1 Overview (tr.933)
    - 44.2 Creating and Using Pipes (tr.936)
    - 44.3 Pipes as a Method of Process Synchronization (tr.941)
    - 44.4 Using Pipes to Connect Filters (tr.943)
    - 44.5 Talking to a Shell Command via a Pipe: popen() (tr.946)
    - 44.6 Pipes and stdio Buffering (tr.950)
    - 44.7 FIFOs (tr.950)
    - 44.8 A Client-Server Application Using FIFOs (tr.953)
    - 44.9 Nonblocking I/O (tr.959)
    - 44.10 Semantics of read() and write() on Pipes and FIFOs (tr.961)
    - 44.11 Summary (tr.962)
    - 44.12 Exercises (tr.963)

### 2.13 Luồng, biến chia sẻ, mutex và semaphore ⬜

`sys-luong-khoa` · tuần 9 · ngày SYS-20, SYS-21

- **SYS-20: Đồng thời (1): tiến trình, ghép kênh I/O, luồng**
  - Đọc [CSAPP tr.995–1013](../sach/CSAPP_2016.pdf#page=995): 12.1–12.3: Processes, I/O Multiplexing, Threads
    - Concurrent Programming with Processes (tr.995)
    - Concurrent Programming with I/O Multiplexing (tr.999)
    - Concurrent Programming with Threads (tr.1007)
  - Đọc [TLPI tr.661–674](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=661): Ch.29: Threads: Introduction
    - 29: Threads: Introduction (tr.661)
    - 29.1 Overview (tr.661)
    - 29.2 Background Details of the Pthreads API (tr.664)
    - 29.3 Thread Creation (tr.666)
    - 29.4 Thread Termination (tr.667)
    - 29.5 Thread IDs (tr.668)
    - 29.6 Joining with a Terminated Thread (tr.669)
    - 29.7 Detaching a Thread (tr.671)
    - 29.8 Thread Attributes (tr.672)
    - 29.9 Threads Versus Processes (tr.673)
    - 29.10 Summary (tr.673)
    - 29.11 Exercises (tr.674)
- **SYS-21: Đồng thời (2): biến chia sẻ, semaphore, mutex**
  - Đọc [CSAPP tr.1014–1034](../sach/CSAPP_2016.pdf#page=1014): 12.4–12.5: Shared Variables; Synchronizing with Semaphores
    - Shared Variables in Threaded Programs (tr.1014)
    - Synchronizing Threads with Semaphores (tr.1017)
  - Đọc [TLPI tr.675–685](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=675): Ch.30: Thread Synchronization (mutex)
    - 30: Threads: Thread Synchronization (tr.675)
    - 30.1 Protecting Accesses to Shared Variables: Mutexes (tr.675)
      - 30.1.1 Statically Allocated Mutexes (tr.679)
      - 30.1.2 Locking and Unlocking a Mutex (tr.679)
      - 30.1.3 Performance of Mutexes (tr.682)
      - 30.1.4 Mutex Deadlocks (tr.683)
      - 30.1.5 Dynamically Initializing a Mutex (tr.683)
      - 30.1.6 Mutex Attributes (tr.684)
      - 30.1.7 Mutex Types (tr.684)

### 2.14 I/O không chặn: select, poll, epoll; socket UNIX ⬜

`sys-io-khong-chan` · tuần 10 · ngày SYS-22, SYS-23

- **SYS-22: Vấn đề đồng thời khác; I/O không chặn (select/poll/epoll)**
  - Đọc [CSAPP tr.1042–1051](../sach/CSAPP_2016.pdf#page=1042): 12.7: Other Concurrency Issues
    - Other Concurrency Issues (tr.1042)
  - Đọc [TLPI tr.1369–1392](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=1369): Ch.63: Alternative I/O Models (select, poll, epoll)
    - 63: Alternative I/O Models (tr.1369)
    - 63.1 Overview (tr.1369)
      - 63.1.1 Level-Triggered and Edge-Triggered Notification (tr.1373)
      - 63.1.2 Employing Nonblocking I/O with Alternative I/O Models (tr.1374)
    - 63.2 I/O Multiplexing (tr.1374)
      - 63.2.1 The select() System Call (tr.1375)
      - 63.2.2 The poll() System Call (tr.1381)
      - 63.2.3 When Is a File Descriptor Ready? (tr.1385)
      - 63.2.4 Comparison of select() and poll() (tr.1388)
      - 63.2.5 Problems with select() and poll() (tr.1390)
    - 63.3 Signal-Driven I/O (tr.1390)
- **SYS-23: Socket UNIX domain và tổng kết môn: dò vết một chương trình lạ**
  - Đọc [TLPI tr.1193–1222](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=1193): Ch.56–57: Sockets Introduction; UNIX Domain
    - 56: Sockets: Introduction (tr.1193)
    - 56.1 Overview (tr.1194)
    - 56.2 Creating a Socket: socket() (tr.1197)
    - 56.3 Binding a Socket to an Address: bind() (tr.1197)
    - 56.4 Generic Socket Address Structures: struct sockaddr (tr.1198)
    - 56.5 Stream Sockets (tr.1199)
      - 56.5.1 Listening for Incoming Connections: listen() (tr.1200)
      - 56.5.2 Accepting a Connection: accept() (tr.1201)
      - 56.5.3 Connecting to a Peer Socket: connect() (tr.1202)
      - 56.5.4 I/O on Stream Sockets (tr.1203)
      - 56.5.5 Connection Termination: close() (tr.1203)
    - 56.6 Datagram Sockets (tr.1203)
      - 56.6.1 Exchanging Datagrams: recvfrom() and sendto() (tr.1204)
      - 56.6.2 Using connect() with Datagram Sockets (tr.1206)
    - 56.7 Summary (tr.1206)
    - 57: Sockets: UNIX Domain (tr.1209)
    - … và 8 mục nữa trong mục lục
  - Đọc [TLPI tr.1445–1448](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=1445): Appendix A: Tracing System Calls
    - A: Tracing System Calls (tr.1445)

## Chương 3. Hệ điều hành và nội tại kernel (KER): 16 trang, 22 ngày

Đi sâu vào hệ điều hành bằng ba lớp: khái niệm (OSTEP, đọc có chọn lọc vì bạn đã có nền), một kernel nhỏ đọc hết được (xv6), và Linux thật (LKD). Thời gian dồn vào đọc code, đo đạc và quan sát kernel sống.

### 3.1 Chuyển ngữ cảnh và lập lịch MLFQ ⬜

`ker-tien-trinh-lap-lich` · tuần 11 · ngày KER-1

- **KER-1: CPU: chuyển ngữ cảnh, lập lịch MLFQ và chia theo tỉ lệ; giao diện xv6**
  - Đọc [OSTEP tr.69–82](../sach/Operating%20Systems%20-%20Three%20Easy%20Pieces.pdf#page=69): Ch.6: Limited Direct Execution
    - 06 Mechanism - Limited Direct Execution (tr.69)
  - Đọc [OSTEP tr.95–116](../sach/Operating%20Systems%20-%20Three%20Easy%20Pieces.pdf#page=95): Ch.8–9: Scheduling — MLFQ; Proportional Share
    - 08 Scheduling - The Multi-Level Feedback Queue (tr.95)
    - 09 Scheduling - Proportional Share (tr.107)
  - Đọc [XV6 tr.4–13](../sach/xv6%20book%20rev7%202012%20x86%20%28Cox%2C%20Kaashoek%2C%20Morris%29%20-%20free.pdf#page=4): Ch.0: Operating system interfaces
    - 0: Operating system interfaces (tr.4)
    - Processes and memory (tr.5)
    - I/O and File descriptors (tr.7)
    - Pipes (tr.10)
    - File system (tr.11)
    - Real world (tr.13)

### 3.2 Phân trang, TLB và bảng trang nhiều cấp ⬜

`ker-phan-trang-tlb` · tuần 11 · ngày KER-2, KER-4

- **KER-2: Bộ nhớ: TLB và bảng trang nhiều cấp**
  - Đọc [OSTEP tr.209–240](../sach/Operating%20Systems%20-%20Three%20Easy%20Pieces.pdf#page=209): Ch.19–20: Paging — Faster Translations (TLBs); Smaller Tables
    - 19 Paging - Faster Translations (TLBs) (tr.209)
    - 20 Paging - Smaller Tables (tr.226)
- **KER-4: Đọc xv6: tiến trình đầu tiên và bảng trang**
  - Đọc [XV6 tr.14–21](../sach/xv6%20book%20rev7%202012%20x86%20%28Cox%2C%20Kaashoek%2C%20Morris%29%20-%20free.pdf#page=14): Ch.1: The first process
    - 1: The first process (tr.14)
    - Process overview (tr.14)
    - Code: the first address space (tr.15)
    - Code: creating the first process (tr.17)
    - Code: Running the first process (tr.19)
    - The first system call: exec (tr.20)
    - Real world (tr.20)
    - Exercises (tr.21)
  - Đọc [XV6 tr.22–29](../sach/xv6%20book%20rev7%202012%20x86%20%28Cox%2C%20Kaashoek%2C%20Morris%29%20-%20free.pdf#page=22): Ch.2: Page tables
    - 2: Page tables (tr.22)
    - Paging hardware (tr.22)
    - Process address space (tr.23)
    - Code: creating an address space (tr.25)
    - Physical memory allocation (tr.25)
    - Code: Physical memory allocator (tr.26)
    - User part of an address space (tr.26)
    - Code: exec (tr.27)
    - Real world (tr.28)
    - Exercises (tr.29)

### 3.3 Thay trang (Page Replacement) ✅ [page-replacement.html](page-replacement.html)

`ker-thay-trang` · tuần 11 · ngày KER-3

- **KER-3: Vượt quá bộ nhớ vật lý: hoán đổi, thay trang, OOM**
  - Đọc [OSTEP tr.241–267](../sach/Operating%20Systems%20-%20Three%20Easy%20Pieces.pdf#page=241): Ch.21–22: Beyond Physical Memory — Mechanisms; Policies
    - 21 Beyond Physical Memory - Mechanisms (tr.241)
    - 22 Beyond Physical Memory - Policies (tr.250)

### 3.4 Khoá: phần cứng, spinlock, cấu trúc đồng thời ⬜

`ker-khoa` · tuần 12 · ngày KER-5

- **KER-5: Khoá: nền tảng phần cứng, spinlock, cấu trúc đồng thời**
  - Đọc [OSTEP tr.310–332](../sach/Operating%20Systems%20-%20Three%20Easy%20Pieces.pdf#page=310): Ch.28: Locks
    - 28 Locks (tr.310)
  - Đọc [OSTEP tr.333–345](../sach/Operating%20Systems%20-%20Three%20Easy%20Pieces.pdf#page=333): Ch.29: Lock-based Concurrent Data Structures
    - 29 Lock-based Concurrent Data Structures (tr.333)

### 3.5 Biến điều kiện, semaphore và lỗi đồng thời ⬜

`ker-cv-semaphore` · tuần 12 · ngày KER-6

- **KER-6: Biến điều kiện, semaphore và lỗi đồng thời**
  - Đọc [OSTEP tr.346–393](../sach/Operating%20Systems%20-%20Three%20Easy%20Pieces.pdf#page=346): Ch.30–32: Condition Variables; Semaphores; Common Concurrency Problems
    - 30 Condition Variables (tr.346)
    - 31 Semaphores (tr.361)
    - 32 Common Concurrency Problems (tr.379)

### 3.6 Bẫy, ngắt và xử lý trì hoãn ⬜

`ker-bay-ngat` · tuần 13 · ngày KER-7, KER-11

- **KER-7: Đọc xv6: bẫy, ngắt, driver và khoá**
  - Đọc [XV6 tr.30–41](../sach/xv6%20book%20rev7%202012%20x86%20%28Cox%2C%20Kaashoek%2C%20Morris%29%20-%20free.pdf#page=30): Ch.3: Traps, interrupts, and drivers
    - 3: Traps, interrupts, and drivers (tr.30)
    - Systems calls, exceptions, and interrupts (tr.30)
    - X86 protection (tr.31)
    - Code: The first system call (tr.32)
    - Code: Assembly trap handlers (tr.33)
    - Code: C trap handler (tr.35)
    - Code: System calls (tr.35)
    - Code: Interrupts (tr.36)
    - Drivers (tr.38)
    - Code: Disk driver (tr.38)
    - Real world (tr.40)
    - Exercises (tr.41)
  - Đọc [XV6 tr.42–49](../sach/xv6%20book%20rev7%202012%20x86%20%28Cox%2C%20Kaashoek%2C%20Morris%29%20-%20free.pdf#page=42): Ch.4: Locking
    - 4: Locking (tr.42)
    - Race conditions (tr.42)
    - Code: Locks (tr.44)
    - Modularity and recursive locks (tr.45)
    - Code: Using locks (tr.45)
    - Lock ordering (tr.46)
    - Interrupt handlers (tr.47)
    - Memory ordering (tr.48)
    - Real world (tr.48)
    - Exercises (tr.49)
- **KER-11: Linux: ngắt và xử lý trì hoãn**
  - Đọc [LKD tr.140–159](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=140): Ch.7: Interrupts and Interrupt Handlers
    - 7 Interrupts and Interrupt Handlers (tr.140)
    - Interrupts (tr.140)
    - Interrupt Handlers (tr.141)
    - Top Halves Versus Bottom Halves (tr.142)
    - Registering an Interrupt Handler (tr.143)
      - Interrupt Handler Flags (tr.143)
      - An Interrupt Example (tr.144)
      - Freeing an Interrupt Handler (tr.145)
    - Writing an Interrupt Handler (tr.145)
      - Shared Handlers (tr.146)
      - A Real-Life Interrupt Handler (tr.147)
    - Interrupt Context (tr.149)
    - Implementing Interrupt Handlers (tr.150)
      - /proc/interrupts (tr.153)
    - Interrupt Control (tr.154)
      - Disabling and Enabling Interrupts (tr.154)
    - … và 3 mục nữa trong mục lục
  - Đọc [LKD tr.160–175](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=160): Ch.8: Bottom Halves (softirq, tasklet)
    - 8 Bottom Halves and Deferring Work (tr.160)
    - Bottom Halves (tr.161)
      - Why Bottom Halves? (tr.161)
      - A World of Bottom Halves (tr.162)
    - Softirqs (tr.164)
      - Implementing Softirqs (tr.164)
      - Using Softirqs (tr.167)
    - Tasklets (tr.169)
      - Implementing Tasklets (tr.169)
      - Using Tasklets (tr.171)
      - ksoftirqd (tr.173)
      - The Old BH Mechanism (tr.175)

### 3.7 Lập lịch CFS của Linux ⬜

`ker-cfs` · tuần 13 · ngày KER-8, KER-9

- **KER-8: Đọc xv6: lập lịch và chuyển ngữ cảnh; Linux: quản lý tiến trình**
  - Đọc [XV6 tr.50–62](../sach/xv6%20book%20rev7%202012%20x86%20%28Cox%2C%20Kaashoek%2C%20Morris%29%20-%20free.pdf#page=50): Ch.5: Scheduling
    - 5: Scheduling (tr.50)
    - Multiplexing (tr.50)
    - Code: Context switching (tr.50)
    - Code: Scheduling (tr.52)
    - Sleep and wakeup (tr.54)
    - Code: Sleep and wakeup (tr.57)
    - Code: Pipes (tr.58)
    - Code: Wait, exit, and kill (tr.59)
    - Real world (tr.61)
    - Exercises (tr.62)
  - Đọc [LKD tr.50–67](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=50): Ch.3: Process Management
    - 3 Process Management (tr.50)
    - The Process (tr.50)
    - Process Descriptor and the Task Structure (tr.51)
      - Allocating the Process Descriptor (tr.52)
      - Storing the Process Descriptor (tr.53)
      - Process State (tr.54)
      - Manipulating the Current Process State (tr.56)
      - Process Context (tr.56)
      - The Process Family Tree (tr.56)
    - Process Creation (tr.58)
      - Copy-on-Write (tr.58)
      - Forking (tr.59)
      - vfork() (tr.60)
    - The Linux Implementation of Threads (tr.60)
      - Creating Threads (tr.61)
      - Kernel Threads (tr.62)
    - … và 4 mục nữa trong mục lục
- **KER-9: Linux: lập lịch tiến trình (CFS) và điều gì đã đổi**
  - Đọc [LKD tr.68–95](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=68): Ch.4: Process Scheduling
    - 4 Process Scheduling (tr.68)
    - Multitasking (tr.68)
    - Linux’s Process Scheduler (tr.69)
    - Policy (tr.70)
      - I/O-Bound Versus Processor-Bound Processes (tr.70)
      - Process Priority (tr.71)
      - Timeslice (tr.72)
      - The Scheduling Policy in Action (tr.72)
    - The Linux Scheduling Algorithm (tr.73)
      - Scheduler Classes (tr.73)
      - Process Scheduling in Unix Systems (tr.74)
      - Fair Scheduling (tr.75)
    - The Linux Scheduling Implementation (tr.77)
      - Time Accounting (tr.77)
      - Process Selection (tr.79)
      - The Scheduler Entry Point (tr.84)
    - … và 10 mục nữa trong mục lục

### 3.8 Lời gọi hệ thống và cấu trúc dữ liệu kernel ⬜

`ker-syscall` · tuần 14 · ngày KER-10

- **KER-10: Linux: lời gọi hệ thống và cấu trúc dữ liệu kernel**
  - Đọc [LKD tr.96–111](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=96): Ch.5: System Calls
    - 5 System Calls (tr.96)
    - Communicating with the Kernel (tr.96)
    - APIs, POSIX, and the C Library (tr.97)
    - Syscalls (tr.98)
      - System Call Numbers (tr.99)
      - System Call Performance (tr.99)
    - System Call Handler (tr.100)
      - Denoting the Correct System Call (tr.100)
      - Parameter Passing (tr.101)
    - System Call Implementation (tr.101)
      - Implementing System Calls (tr.101)
      - Verifying the Parameters (tr.102)
    - System Call Context (tr.105)
      - Final Steps in Binding a System Call (tr.106)
      - Accessing the System Call from User-Space (tr.108)
      - Why Not to Implement a System Call (tr.109)
    - … và 1 mục nữa trong mục lục
  - Đọc [LKD tr.112–125](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=112): Ch.6: Kernel Data Structures (list, queue)
    - 6 Kernel Data Structures (tr.112)
    - Linked Lists (tr.112)
      - Singly and Doubly Linked Lists (tr.112)
      - Circular Linked Lists (tr.113)
      - Moving Through a Linked List (tr.114)
      - The Linux Kernel’s Implementation (tr.115)
      - Manipulating Linked Lists (tr.117)
      - Traversing Linked Lists (tr.120)
    - Queues (tr.123)
      - kfifo (tr.124)
      - Creating a Queue (tr.124)
      - Enqueuing Data (tr.125)
      - Dequeuing Data (tr.125)
      - Obtaining the Size of a Queue (tr.125)

### 3.9 Đồng bộ trong kernel ⬜

`ker-dong-bo-kernel` · tuần 14 · ngày KER-12

- **KER-12: Linux: đồng bộ trong kernel**
  - Đọc [LKD tr.188–201](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=188): Ch.9: Introduction to Kernel Synchronization
    - 9 An Introduction to Kernel Synchronization (tr.188)
    - Critical Regions and Race Conditions (tr.189)
      - Why Do We Need Protection? (tr.189)
      - The Single Variable (tr.190)
    - Locking (tr.192)
      - Causes of Concurrency (tr.194)
      - Knowing What to Protect (tr.195)
    - Deadlocks (tr.196)
    - Contention and Scalability (tr.198)
    - Conclusion (tr.199)
  - Đọc [LKD tr.202–219](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=202): Ch.10: Synchronization Methods (đến spin lock, rwlock, semaphore)
    - 10 Kernel Synchronization Methods (tr.202)
    - Atomic Operations (tr.202)
      - Atomic Integer Operations (tr.203)
      - 64-Bit Atomic Operations (tr.207)
      - Atomic Bitwise Operations (tr.208)
    - Spin Locks (tr.210)
      - Spin Lock Methods (tr.211)
      - Other Spin Lock Methods (tr.213)
      - Spin Locks and Bottom Halves (tr.214)
    - Reader-Writer Spin Locks (tr.215)
    - Semaphores (tr.217)
      - Counting and Binary Semaphores (tr.218)
      - Creating and Initializing Semaphores (tr.219)

### 3.10 Thời gian và hẹn giờ trong kernel ⬜

`ker-thoi-gian` · tuần 18 · ngày KER-13

- **KER-13: Linux: thời gian và hẹn giờ**
  - Đọc [LKD tr.234–257](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=234): Ch.11: Timers and Time Management
    - 11 Timers and Time Management (tr.234)
    - Kernel Notion of Time (tr.235)
    - The Tick Rate: HZ (tr.235)
      - The Ideal HZ Value (tr.237)
      - Advantages with a Larger HZ (tr.237)
      - Disadvantages with a Larger HZ (tr.238)
    - Jiffies (tr.239)
      - Internal Representation of Jiffies (tr.240)
      - Jiffies Wraparound (tr.241)
      - User-Space and HZ (tr.243)
    - Hardware Clocks and Timers (tr.243)
      - Real-Time Clock (tr.244)
      - System Timer (tr.244)
    - The Timer Interrupt Handler (tr.244)
    - The Time of Day (tr.247)
    - Timers (tr.249)
    - … và 8 mục nữa trong mục lục

### 3.11 Bộ nhớ trong kernel và page cache ⬜

`ker-bo-nho-kernel` · tuần 18 · ngày KER-14, KER-16

- **KER-14: Linux: quản lý bộ nhớ trong kernel**
  - Đọc [LKD tr.258–287](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=258): Ch.12: Memory Management
    - 12 Memory Management (tr.258)
    - Pages (tr.258)
    - Zones (tr.260)
    - Getting Pages (tr.262)
      - Getting Zeroed Pages (tr.263)
      - Freeing Pages (tr.264)
    - kmalloc() (tr.265)
      - gfp_mask Flags (tr.265)
      - kfree() (tr.270)
    - vmalloc() (tr.271)
    - Slab Layer (tr.272)
      - Design of the Slab Layer (tr.273)
      - Slab Allocator Interface (tr.276)
    - Statically Allocating on the Stack (tr.279)
      - Single-Page Kernel Stacks (tr.279)
      - Playing Fair on the Stack (tr.280)
    - … và 10 mục nữa trong mục lục
- **KER-16: Linux: không gian địa chỉ tiến trình và bộ đệm trang**
  - Đọc [LKD tr.332–349](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=332): Ch.15: The Process Address Space
    - 15 The Process Address Space (tr.332)
    - Address Spaces (tr.332)
    - The Memory Descriptor (tr.333)
      - Allocating a Memory Descriptor (tr.335)
      - Destroying a Memory Descriptor (tr.336)
      - The mm_struct and Kernel Threads (tr.336)
    - Virtual Memory Areas (tr.336)
      - VMA Flags (tr.338)
      - VMA Operations (tr.339)
      - Lists and Trees of Memory Areas (tr.340)
      - Memory Areas in Real Life (tr.341)
    - Manipulating Memory Areas (tr.342)
      - find_vma() (tr.343)
      - find_vma_prev() (tr.344)
      - find_vma_intersection() (tr.344)
      - mmap() and do_mmap(): Creating an Address Interval (tr.345)
    - … và 3 mục nữa trong mục lục
  - Đọc [LKD tr.350–363](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=350): Ch.16: The Page Cache and Page Writeback
    - 16 The Page Cache and Page Writeback (tr.350)
    - Approaches to Caching (tr.350)
      - Write Caching (tr.351)
      - Cache Eviction (tr.351)
    - The Linux Page Cache (tr.353)
      - The address_space Object (tr.353)
      - address_space Operations (tr.355)
      - Radix Tree (tr.357)
      - The Old Page Hash Table (tr.357)
    - The Buffer Cache (tr.357)
    - The Flusher Threads (tr.358)
      - Laptop Mode (tr.360)
      - History: bdflush, kupdated, and pdflush (tr.360)
      - Avoiding Congestion with Multiple Threads (tr.361)
    - Conclusion (tr.362)

### 3.12 Quan sát kernel sống: perf, ftrace, bpftrace ⬜

`ker-quan-sat` · tuần 18 · ngày KER-15

- **KER-15: Quan sát kernel sống: perf, ftrace, bpftrace**
  - Đọc [LKD tr.390–405](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=390): Ch.18: Debugging
    - 18 Debugging (tr.390)
    - Getting Started (tr.390)
    - Bugs in the Kernel (tr.391)
    - Debugging by Printing (tr.391)
      - Robustness (tr.392)
      - Loglevels (tr.392)
      - The Log Buffer (tr.393)
      - syslogd and klogd (tr.394)
      - Transposing printf() and printk() (tr.394)
    - Oops (tr.394)
      - ksymoops (tr.396)
      - kallsyms (tr.396)
    - Kernel Debugging Options (tr.397)
    - Asserting Bugs and Dumping Information (tr.397)
    - Magic SysRq Key (tr.398)
    - The Saga of a Kernel Debugger (tr.399)
    - … và 11 mục nữa trong mục lục

### 3.13 Hệ thống file: inode, thư mục, FFS ⬜

`ker-he-thong-file` · tuần 19 · ngày KER-17, KER-19

- **KER-17: Hệ thống file: file, thư mục và cài đặt**
  - Đọc [OSTEP tr.459–495](../sach/Operating%20Systems%20-%20Three%20Easy%20Pieces.pdf#page=459): Ch.39–40: Files and Directories; File System Implementation
    - 39 Interlude - Files and Directories (tr.459)
    - 40 File System Implementation (tr.478)
- **KER-19: Đọc xv6: hệ thống file; FFS**
  - Đọc [XV6 tr.63–77](../sach/xv6%20book%20rev7%202012%20x86%20%28Cox%2C%20Kaashoek%2C%20Morris%29%20-%20free.pdf#page=63): Ch.6: File system
    - 6: File system (tr.63)
    - Overview (tr.63)
    - Buffer cache Layer (tr.64)
    - Code: Buffer cache (tr.65)
    - Logging layer (tr.67)
    - Log design (tr.67)
    - Code: logging (tr.68)
    - Code: Block allocator (tr.69)
    - Inodes (tr.69)
    - Code: Inodes (tr.70)
    - Code: Inode content (tr.71)
    - Code: directory layer (tr.73)
    - Code: Path names (tr.73)
    - File descriptor layer (tr.74)
    - Code: System calls (tr.75)
    - Real world (tr.76)
    - … và 1 mục nữa trong mục lục
  - Đọc [OSTEP tr.496–507](../sach/Operating%20Systems%20-%20Three%20Easy%20Pieces.pdf#page=496): Ch.41: Locality and the Fast File System
    - 41 Locality and The Fast File System (tr.496)

### 3.14 Sập máy: fsck, journaling, log-structured ⬜

`ker-journaling` · tuần 19 · ngày KER-18

- **KER-18: Nhất quán khi sập máy: fsck, journaling, log-structured**
  - Đọc [OSTEP tr.508–542](../sach/Operating%20Systems%20-%20Three%20Easy%20Pieces.pdf#page=508): Ch.42–43: Crash Consistency (fsck, Journaling); Log-structured File Systems
    - 42 Crash Consistency - FSCK and Journaling (tr.508)
    - 43 Log-structured File Systems (tr.528)

### 3.15 VFS và lớp block ⬜

`ker-vfs-block` · tuần 20 · ngày KER-20

- **KER-20: Linux: VFS và lớp block**
  - Đọc [LKD tr.288–315](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=288): Ch.13: The Virtual Filesystem
    - 13 The Virtual Filesystem (tr.288)
    - Common Filesystem Interface (tr.288)
    - Filesystem Abstraction Layer (tr.289)
    - Unix Filesystems (tr.290)
    - VFS Objects and Their Data Structures (tr.292)
    - The Superblock Object (tr.293)
    - Superblock Operations (tr.294)
    - The Inode Object (tr.297)
    - Inode Operations (tr.298)
    - The Dentry Object (tr.302)
      - Dentry State (tr.303)
      - The Dentry Cache (tr.303)
    - Dentry Operations (tr.305)
    - The File Object (tr.306)
    - File Operations (tr.307)
    - Data Structures Associated with Filesystems (tr.312)
    - … và 2 mục nữa trong mục lục
  - Đọc [LKD tr.316–325](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=316): Ch.14: The Block I/O Layer (đến I/O scheduler)
    - 14 The Block I/O Layer (tr.316)
    - Anatomy of a Block Device (tr.317)
    - Buffers and Buffer Heads (tr.318)
    - The bio Structure (tr.321)
      - I/O vectors (tr.322)
      - The Old Versus the New (tr.323)
    - Request Queues (tr.324)
    - I/O Schedulers (tr.324)
      - The Job of an I/O Scheduler (tr.325)

### 3.16 Module, dựng kernel và quá trình khởi động ⬜

`ker-khoi-dong` · tuần 20 · ngày KER-21, KER-22

- **KER-21: Linux: thiết bị, module; dựng kernel và chạy trong QEMU**
  - Đọc [LKD tr.38–49](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=38): Ch.2: Getting Started with the Kernel
    - 2 Getting Started with the Kernel (tr.38)
    - Obtaining the Kernel Source (tr.38)
      - Using Git (tr.38)
      - Installing the Kernel Source (tr.39)
      - Using Patches (tr.39)
    - The Kernel Source Tree (tr.39)
    - Building the Kernel (tr.40)
      - Configuring the Kernel (tr.41)
      - Minimizing Build Noise (tr.42)
      - Spawning Multiple Build Jobs (tr.43)
      - Installing the New Kernel (tr.43)
    - A Beast of a Different Nature (tr.43)
      - No libc or Standard Headers (tr.44)
      - GNU C (tr.45)
      - No Memory Protection (tr.47)
      - No (Easy) Use of Floating Point (tr.47)
    - … và 4 mục nữa trong mục lục
  - Đọc [LKD tr.364–389](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=364): Ch.17: Devices and Modules
    - 17 Devices and Modules (tr.364)
    - Device Types (tr.364)
    - Modules (tr.365)
      - Hello, World! (tr.365)
      - Building Modules (tr.367)
      - Installing Modules (tr.369)
      - Generating Module Dependencies (tr.369)
      - Loading Modules (tr.370)
      - Managing Configuration Options (tr.371)
      - Module Parameters (tr.373)
      - Exported Symbols (tr.375)
    - The Device Model (tr.375)
      - Kobjects (tr.376)
      - Ktypes (tr.377)
      - Ksets (tr.378)
      - Interrelation of Kobjects, Ktypes, and Ksets (tr.378)
    - … và 7 mục nữa trong mục lục
- **KER-22: Quá trình khởi động và tổng kết: theo vết `read()` và gỡ lỗi kernel**
  - Đọc [XV6 tr.78–85](../sach/xv6%20book%20rev7%202012%20x86%20%28Cox%2C%20Kaashoek%2C%20Morris%29%20-%20free.pdf#page=78): App. A–B: PC hardware; The boot loader
    - A: PC hardware (tr.78)
    - Processor and memory (tr.78)
    - I/O (tr.80)
    - B: The boot loader (tr.81)
    - Code: Assembly bootstrap (tr.81)
    - Code: C bootstrap (tr.84)
    - Real world (tr.84)
    - Exercises (tr.85)
  - Đọc [LKD tr.96–111](../sach/Linux%20Kernel%20Development%203rd%20Ed%20%28Robert%20Love%29.pdf#page=96): Đọc lại có chọn lọc cho bài tổng kết: Ch.5 System Calls
    - 5 System Calls (tr.96)
    - Communicating with the Kernel (tr.96)
    - APIs, POSIX, and the C Library (tr.97)
    - Syscalls (tr.98)
      - System Call Numbers (tr.99)
      - System Call Performance (tr.99)
    - System Call Handler (tr.100)
      - Denoting the Correct System Call (tr.100)
      - Parameter Passing (tr.101)
    - System Call Implementation (tr.101)
      - Implementing System Calls (tr.101)
      - Verifying the Parameters (tr.102)
    - System Call Context (tr.105)
      - Final Steps in Binding a System Call (tr.106)
      - Accessing the System Call from User-Space (tr.108)
      - Why Not to Implement a System Call (tr.109)
    - … và 1 mục nữa trong mục lục

## Chương 4. Mạng chuyên sâu (NET): 15 trang, 25 ngày

Hiểu một gói tin đi từ ứng dụng ra dây rồi về thế nào: tầng liên kết, IP, định tuyến, UDP, TCP (kết nối, cửa sổ, tắc nghẽn), TLS, HTTP; rồi dùng socket API và dựng mạng ảo bằng namespace để tự kiểm.

### 4.1 Độ trễ, băng thông và mô hình phân tầng ⬜

`net-tre-phan-tang` · tuần 7 · ngày NET-1

- **NET-1: Độ trễ và băng thông; mô hình phân tầng**
  - Đọc [HPBN tr.21–30](../sach/High%20Performance%20Browser%20Networking%20%28Ilya%20Grigorik%29.pdf#page=21): Ch.1: Primer on Latency and Bandwidth
    - Chapter 1. Primer on Latency and Bandwidth (tr.21)
      - Speed Is a Feature (tr.21)
      - The Many Components of Latency (tr.22)
      - Speed of Light and Propagation Latency (tr.24)
      - Last-Mile Latency (tr.26)
      - Bandwidth in Core Networks (tr.27)
      - Bandwidth at the Network Edge (tr.28)
      - Delivering Higher Bandwidth and Lower Latencies (tr.29)
  - Đọc [STEVENS tr.21–46](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=21): Ch.1: Introduction (phân tầng, đóng gói, cổng)
    - Chapter 1. Introduction (tr.21)
    - 1.1 Introduction (tr.22)
    - 1.2 Layering (tr.23)
    - 1.3 TCP/IP Layering (tr.27)
    - 1.4 Internet Addresses (tr.29)
    - 1.5 The Domain Name System (tr.31)
    - 1.6 Encapsulation (tr.32)
    - 1.7 Demultiplexing (tr.34)
    - 1.8 Client-Server Model (tr.35)
    - 1.9 Port Numbers (tr.36)
    - 1.10 Standardization Process (tr.37)
    - 1.11 RFCs (tr.38)
    - 1.12 Standard, Simple Services (tr.39)
    - 1.13 The Internet (tr.40)
    - 1.14 Implementations (tr.41)
    - 1.15 Application Programming Interfaces (tr.42)
    - … và 3 mục nữa trong mục lục

### 4.2 Địa chỉ IP, mạng con và ARP ⬜

`net-ip-subnet-arp` · tuần 7 · ngày NET-2, NET-3

- **NET-2: Tầng liên kết và địa chỉ IP**
  - Đọc [STEVENS tr.47–66](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=47): Ch.2: Link Layer
    - Chapter 2. Link Layer (tr.47)
    - 2.1 Introduction (tr.48)
    - 2.2 Ethernet and IEEE 802 Encapsulation (tr.49)
    - 2.3 Trailer Encapsulation (tr.52)
    - 2.4 SLIP: Serial Line IP (tr.53)
    - 2.5 Compressed SLIP (tr.55)
    - 2.6 PPP: Point-to-Point Protocol (tr.56)
    - 2.7 Loopback Interface (tr.59)
    - 2.8 MTU (tr.61)
    - 2.9 Path MTU (tr.62)
    - 2.10 Serial Line Throughput Calculations (tr.63)
    - 2.11 Summary (tr.65)
    - Exercises (tr.66)
  - Đọc [STEVENS tr.67–78](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=67): Ch.3: IP — header, định tuyến (đầu chương)
    - Chapter 3. IP: Internet Protocol (tr.67)
    - 3.1 Introduction (tr.68)
    - 3.2 IP Header (tr.69)
    - 3.3 IP Routing (tr.74)
- **NET-3: Chia mạng con và ARP**
  - Đọc [STEVENS tr.79–92](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=79): Ch.3: Subnet Addressing đến hết chương
    - 3.4 Subnet Addressing (tr.79)
    - 3.5 Subnet Mask (tr.81)
    - 3.6 Special Case IP Addresses (tr.83)
    - 3.7 A Subnet Example (tr.84)
    - 3.8 'ifconfig' Command (tr.86)
    - 3.9 'netstat' Command (tr.88)
    - 3.10 IP Futures (tr.89)
    - 3.11 Summary (tr.91)
    - Exercises (tr.92)
  - Đọc [STEVENS tr.93–112](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=93): Ch.4: ARP
    - Chapter 4. ARP: Address Resolution Protocol (tr.93)
    - 4.1 Introduction (tr.94)
    - 4.2 An Example (tr.96)
    - 4.3 ARP Cache (tr.99)
    - 4.4 ARP Packet Format (tr.100)
    - 4.5 ARP Examples (tr.102)
    - 4.6 Proxy ARP (tr.106)
    - 4.7 Gratuitous ARP (tr.108)
    - 4.8 'arp' Command (tr.110)
    - 4.9 Summary (tr.111)
    - Exercises (tr.112)

### 4.3 ICMP, ping và traceroute ⬜

`net-icmp-traceroute` · tuần 8 · ngày NET-4, NET-5

- **NET-4: ICMP, ping và traceroute**
  - Đọc [STEVENS tr.121–141](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=121): Ch.6: ICMP
    - Chapter 6. ICMP: Internet Control Message Protocol (tr.121)
    - 6.1 Introduction (tr.122)
    - 6.2 ICMP Message Types (tr.124)
    - 6.3 ICMP Address Mask Request and Reply (tr.126)
    - 6.4 ICMP Timestamp Request and Reply (tr.129)
    - 6.5 ICMP Port Unreachable Error (tr.133)
    - 6.6 4.4BSD Processing of ICMP Messages (tr.138)
    - 6.7 Summary (tr.140)
    - Exercises (tr.141)
  - Đọc [STEVENS tr.142–152](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=142): Ch.7: Ping (phần đầu)
    - Chapter 7. Ping Program (tr.142)
    - 7.1 Introduction (tr.143)
    - 7.2 Ping Program (tr.144)
    - 7.3 IP Record Route Option (tr.151)
- **NET-5: Traceroute và định tuyến IP**
  - Đọc [STEVENS tr.153–178](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=153): Ch.7–8: Ping còn lại; Traceroute
    - 7.3 IP Record Route Option (tr.151)
    - 7.4 IP Timestamp Option (tr.156)
    - 7.5 Summary (tr.158)
    - Exercises (tr.159)
    - Chapter 8. Traceroute Program (tr.160)
    - 8.1 Introduction (tr.161)
    - 8.2 Traceroute Program Operation (tr.162)
    - 8.3 LAN Output (tr.164)
    - 8.4 WAN Output (tr.168)
    - 8.5 IP Source Routing Option (tr.170)
    - 8.6 Summary (tr.176)
    - Exercises (tr.177)
  - Đọc [STEVENS tr.179–190](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=179): Ch.9: IP Routing (đầu chương)
    - Chapter 9. IP Routing (tr.179)
    - 9.1 Introduction (tr.180)
    - 9.2 Routing Principles (tr.182)
    - 9.3 ICMP Host and Network Unreachable Errors (tr.188)
    - 9.4 To Forward or Not to Forward (tr.190)

### 4.4 Định tuyến tĩnh và động ⬜

`net-dinh-tuyen` · tuần 8 · ngày NET-6

- **NET-6: Định tuyến động; dựng mạng ảo bằng namespace**
  - Đọc [STEVENS tr.191–200](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=191): Ch.9: IP Routing (phần còn lại)
    - 9.5 ICMP Redirect Errors (tr.191)
    - 9.6 ICMP Router Discovery Messages (tr.196)
    - 9.7 Summary (tr.199)
    - Exercises (tr.200)
  - Đọc [STEVENS tr.201–224](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=201): Ch.10: Dynamic Routing Protocols
    - Chapter 10. Dynamic Routing Protocols (tr.201)
    - 10.1 Introduction (tr.202)
    - 10.2 Dynamic Routing (tr.203)
    - 10.3 Unix Routing Daemons (tr.205)
    - 10.4 RIP: Routing Information Protocol (tr.206)
    - 10.5 RIP Version 2 (tr.215)
    - 10.6 OSPF: Open Shortest Path First (tr.217)
    - 10.7 BGP: Border Gateway Protocol (tr.219)
    - 10.8 CIDR: Classless Interdomain Routing (tr.221)
    - 10.9 Summary (tr.223)
    - Exercises (tr.224)

### 4.5 UDP và phân mảnh IP ⬜

`net-udp` · tuần 9 · ngày NET-7

- **NET-7: UDP và phân mảnh**
  - Đọc [STEVENS tr.225–259](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=225): Ch.11: UDP (checksum, phân mảnh, ICMP lỗi)
    - Chapter 11. UDP: User Datagram Protocol (tr.225)
    - 11.1 Introduction (tr.226)
    - 11.2 UDP Header (tr.227)
    - 11.3 UDP Checksum (tr.228)
    - 11.4 A Simple Example (tr.232)
    - 11.5 IP Fragmentation (tr.234)
    - 11.6 ICMP Unreachable Error (Fragmentation Required) (tr.237)
    - 11.7 Determining the Path MTU Using Traceroute (tr.240)
    - 11.8 Path MTU Discovery with UDP (tr.242)
    - 11.9 Interaction Between UDP and ARP (tr.245)
    - 11.10 Maximum UDP Datagram Size (tr.248)
    - 11.11 ICMP Source Quench Error (tr.250)
    - 11.12 UDP Server Design (tr.252)
    - 11.13 Summary (tr.259)

### 4.6 DNS ⬜

`net-dns` · tuần 9 · ngày NET-8

- **NET-8: DNS**
  - Đọc [STEVENS tr.290–320](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=290): Ch.14: DNS
    - Chapter 14. DNS: The Domain Name System (tr.290)
    - 14.1 Introduction (tr.291)
    - 14.2 DNS Basics (tr.292)
    - 14.3 DNS Message Format (tr.296)
    - 14.4 A Simple Example (tr.300)
    - 14.5 Pointer Queries (tr.305)
    - 14.6 Resource Records (tr.308)
    - 14.7 Caching (tr.311)
    - 14.8 UDP or TCP (tr.315)
    - 14.9 Another Example (tr.316)
    - 14.10 Summary (tr.318)
    - Exercises (tr.319)

### 4.7 TCP: bắt tay, đóng kết nối, TIME_WAIT ⬜

`net-tcp-ket-noi` · tuần 9 · ngày NET-9, NET-10

- **NET-9: TCP: thiết lập và kết thúc kết nối**
  - Đọc [STEVENS tr.343–375](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=343): Ch.17: TCP; Ch.18: Connection Establishment and Termination (18.1–18.6: bắt tay, MSS, half-close, sơ đồ trạng thái gồm TIME_WAIT; sang 18.7 Reset)
    - Chapter 17. TCP: Transmission Control Protocol (tr.343)
    - 17.1 Introduction (tr.344)
    - 17.2 TCP Services (tr.345)
    - 17.3 TCP Header (tr.347)
    - 17.4 Summary (tr.350)
    - Exercises (tr.351)
    - Chapter 18. TCP Connection Establishment and Termination (tr.352)
    - 18.1 Introduction (tr.353)
    - 18.2 Connection Establishment and Termination (tr.354)
    - 18.3 Timeout of Connection Establishment (tr.360)
    - 18.4 Maximum Segment Size (tr.362)
    - 18.5 TCP Half-Close (tr.364)
    - 18.6 TCP State Transition Diagram (tr.366)
    - 18.7 Reset Segments (tr.374)
- **NET-10: TCP: TIME_WAIT, RST và các trường hợp lạ**
  - Đọc [STEVENS tr.376–395](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=376): Ch.18: phần còn lại (Reset Segments, mở/đóng đồng thời, tuỳ chọn TCP, thiết kế server TCP)
    - 18.7 Reset Segments (tr.374)
    - 18.8 Simultaneous Open (tr.378)
    - 18.9 Simultaneous Close (tr.381)
    - 18.10 TCP Options (tr.382)
    - 18.11 TCP Server Design (tr.384)
    - 18.12 Summary (tr.392)
    - Exercises (tr.393)
  - Đọc [UNP tr.61–76](../sach/UNIX%20Network%20Programming%20Vol%201%203rd%20Ed%20%28Stevens%2C%20Fenner%2C%20Rudoff%29.pdf#page=61): Ch.2: Transport Layer (2.4 TCP, 2.6 TCP Connection Establishment and Termination, 2.7 TIME_WAIT State)
    - [Trial version] Chapter 2. The Transport Layer: TCP, UDP, and SCTP (tr.61)
      - [Trial version] 2.1 Introduction (tr.62)
      - [Trial version] 2.2 The Big Picture (tr.63)
      - [Trial version] 2.3 User Datagram Protocol (UDP) (tr.66)
      - [Trial version] 2.4 Transmission Control Protocol (TCP) (tr.67)
      - [Trial version] 2.5 Stream Control Transmission Protocol (SCTP) (tr.69)
      - [Trial version] 2.6 TCP Connection Establishment and Termination (tr.70)
      - [Trial version] 2.7 TIME_WAIT State (tr.75)

### 4.8 TCP: cửa sổ trượt, Nagle, ACK trễ ⬜

`net-tcp-du-lieu` · tuần 10 · ngày NET-11

- **NET-11: TCP: luồng dữ liệu tương tác và hàng loạt**
  - Đọc [STEVENS tr.396–411](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=396): Ch.19: TCP Interactive Data Flow
    - Chapter 19. TCP Interactive Data Flow (tr.396)
    - 19.1 Introduction (tr.397)
    - 19.2 Interactive Input (tr.398)
    - 19.3 Delayed Acknowledgments (tr.400)
    - 19.4 Nagle Algorithm (tr.402)
    - 19.5 Window Size Advertisements (tr.409)
    - 19.6 Summary (tr.410)
    - Exercises (tr.411)
  - Đọc [STEVENS tr.412–430](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=412): Ch.20: TCP Bulk Data Flow (đến cửa sổ trượt)
    - Chapter 20. TCP Bulk Data Flow (tr.412)
    - 20.1 Introdution (tr.413)
    - 20.2 Normal Data Flow (tr.414)
    - 20.3 Sliding Windows (tr.419)
    - 20.4 Window Size (tr.422)
    - 20.5 PUSH Flag (tr.424)
    - 20.6 Slow Start (tr.426)
    - 20.7 Bulk Data Throughput (tr.428)

### 4.9 TCP: truyền lại, tắc nghẽn và BDP ⬜

`net-tcp-tac-nghen` · tuần 10 · ngày NET-12, NET-13, NET-14

- **NET-12: TCP: hết giờ, truyền lại và kiểm soát tắc nghẽn**
  - Đọc [STEVENS tr.440–475](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=440): Ch.21: TCP Timeout and Retransmission (gồm slow start, congestion avoidance)
    - Chapter 21. TCP Timeout and Retransmission (tr.440)
    - 21.1 Introduction (tr.441)
    - 21.2 Simple Timeout and Retransmission Example (tr.442)
    - 21.3 Round-Trip Time Measurement (tr.444)
    - 21.4 An RTT Example (tr.447)
    - 21.5 Congestion Example (tr.453)
    - 21.6 Congestion Avoidance Algorithm (tr.456)
    - 21.7 Fast Retransmit and Fast Recovery Algorithms (tr.459)
    - 21.8 Congestion Example (Continued) (tr.461)
    - 21.9 Per-Route Metrics (tr.466)
    - 21.10 ICMP Errors (tr.467)
    - 21.11 Repacketization (tr.471)
    - 21.12 Summary (tr.473)
    - Exercises (tr.474)
- **NET-13: TCP hiện đại: bộ đệm, BDP, UDP trong HPBN**
  - Đọc [HPBN tr.31–52](../sach/High%20Performance%20Browser%20Networking%20%28Ilya%20Grigorik%29.pdf#page=31): Ch.2: Building Blocks of TCP
    - Chapter 2. Building Blocks of TCP (tr.31)
      - Three-Way Handshake (tr.32)
      - Congestion Avoidance and Control (tr.34)
      - Bandwidth-Delay Product (tr.46)
      - Head-of-Line Blocking (tr.48)
      - Optimizing for TCP (tr.50)
  - Đọc [HPBN tr.53–64](../sach/High%20Performance%20Browser%20Networking%20%28Ilya%20Grigorik%29.pdf#page=53): Ch.3: Building Blocks of UDP
    - Chapter 3. Building Blocks of UDP (tr.53)
      - Null Protocol Services (tr.54)
      - UDP and Network Address Translators (tr.56)
      - Optimizing for UDP (tr.62)
- **NET-14: TCP: kéo dài và hiệu năng; tổng quan TCP/IP ở mặt Linux**
  - Đọc [STEVENS tr.499–525](../sach/Stevens%20W.R.%20-%20TCP%20IP%20Illustrated%2C%20Vol.1%2C%20The%20Protocols.pdf#page=499): Ch.24: TCP Futures and Performance
    - Chapter 24. TCP Futures and Performance (tr.499)
    - 24.1 Introduction (tr.500)
    - 24.2 Path MTU Discovery (tr.501)
    - 24.3 Long Fat Pipes (tr.506)
    - 24.4 Window Scale Option (tr.510)
    - 24.5 Timestamp Option (tr.513)
    - 24.6 PAWS: Protection Against Wrapped Sequence Numbers (tr.516)
    - 24.7 T/TCP: A TCP Extension for Transactions (tr.517)
    - 24.8 TCP Performance (tr.521)
    - 24.9 Summary (tr.523)
    - Exercises (tr.524)
  - Đọc [TLPI tr.1223–1230](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=1223): Ch.58: Sockets: Fundamentals of TCP/IP Networks (đến TCP)
    - 58: Sockets: Fundamentals of TCP/IP Networks (tr.1223)
    - 58.1 Internets (tr.1223)
    - 58.2 Networking Protocols and Layers (tr.1224)
    - 58.3 The Data-Link Layer (tr.1226)
    - 58.4 The Network Layer: IP (tr.1228)
    - 58.5 IP Addresses (tr.1230)

### 4.10 TLS ⬜

`net-tls` · tuần 11 · ngày NET-15

- **NET-15: TLS: bảo mật kênh truyền**
  - Đọc [HPBN tr.65–94](../sach/High%20Performance%20Browser%20Networking%20%28Ilya%20Grigorik%29.pdf#page=65): Ch.4: Transport Layer Security (TLS)
    - Chapter 4. Transport Layer Security (TLS) (tr.65)
      - Encryption, Authentication, and Integrity (tr.66)
      - TLS Handshake (tr.68)
      - TLS Session Resumption (tr.73)
      - Chain of Trust and Certificate Authorities (tr.75)
      - Certificate Revocation (tr.79)
      - TLS Record Protocol (tr.80)
      - Optimizing for TLS (tr.81)
      - Performance Checklist (tr.91)
      - Testing and Verification (tr.91)

### 4.11 HTTP/1.x, HTTP/2, HTTP/3 ⬜

`net-http-hieu-nang` · tuần 11 · ngày NET-16, NET-17, NET-18

- **NET-16: HTTP: lịch sử và hiệu năng web**
  - Đọc [HPBN tr.173–204](../sach/High%20Performance%20Browser%20Networking%20%28Ilya%20Grigorik%29.pdf#page=173): Ch.9–10: Brief History of HTTP; Primer on Web Performance
    - Chapter 9. Brief History of HTTP (tr.173)
      - HTTP 0.9: The One-Line Protocol (tr.173)
      - HTTP 1.0: Rapid Growth and Informational RFC (tr.175)
      - HTTP 1.1: Internet Standard (tr.177)
      - HTTP 2.0: Improving Transport Performance (tr.179)
    - Chapter 10. Primer on Web Performance (tr.183)
      - Hypertext, Web Pages, and Web Applications (tr.184)
      - Anatomy of a Modern Web Application (tr.186)
      - Performance Pillars: Computing, Rendering, Networking (tr.194)
      - Synthetic and Real-User Performance Measurement (tr.197)
      - Browser Optimization (tr.201)
- **NET-17: HTTP/1.x, HTTP/2**
  - Đọc [HPBN tr.205–250](../sach/High%20Performance%20Browser%20Networking%20%28Ilya%20Grigorik%29.pdf#page=205): Ch.11–12: HTTP 1.X; HTTP 2.0
    - Chapter 11. HTTP 1.X (tr.205)
      - Benefits of Keepalive Connections (tr.207)
      - HTTP Pipelining (tr.210)
      - Using Multiple TCP Connections (tr.214)
      - Domain Sharding (tr.216)
      - Measuring and Controlling Protocol Overhead (tr.218)
      - Concatenation and Spriting (tr.219)
      - Resource Inlining (tr.222)
    - Chapter 12. HTTP 2.0 (tr.225)
      - History and Relationship to SPDY (tr.226)
      - The Road to HTTP 2.0 (tr.227)
      - Design and Technical Goals (tr.229)
      - Brief Introduction to Binary Framing (tr.244)
- **NET-18: Tối ưu phân phối; QUIC và HTTP/3 (đọc RFC)**
  - Đọc [HPBN tr.251–268](../sach/High%20Performance%20Browser%20Networking%20%28Ilya%20Grigorik%29.pdf#page=251): Ch.13: Optimizing Application Delivery
    - Chapter 13. Optimizing Application Delivery (tr.251)
      - Evergreen Performance Best Practices (tr.253)
      - Optimizing for HTTP 1.x (tr.259)
      - Optimizing for HTTP 2.0 (tr.259)
  - Đọc WEB: RFC 9000 (QUIC) mục 1–2 và RFC 9114 (HTTP/3) mục 1–3

### 4.12 Socket API: client và server TCP ⬜

`net-socket-api` · tuần 12 · ngày NET-19, NET-20

- **NET-19: Socket API: client và server TCP đầu tiên**
  - Đọc [UNP tr.129–148](../sach/UNIX%20Network%20Programming%20Vol%201%203rd%20Ed%20%28Stevens%2C%20Fenner%2C%20Rudoff%29.pdf#page=129): Ch.4: Elementary TCP Sockets
    - [Trial version] Chapter 4. Elementary TCP Sockets (tr.129)
      - [Trial version] 4.1 Introduction (tr.130)
      - [Trial version] 4.2 'socket' Function (tr.131)
      - [Trial version] 4.3 'connect' Function (tr.134)
      - [Trial version] 4.4 'bind' Function (tr.137)
      - [Trial version] 4.5 'listen' Function (tr.140)
      - [Trial version] 4.6 'accept' Function (tr.145)
      - [Trial version] 4.7 'fork' and 'exec' Functions (tr.148)
  - Đọc [CSAPP tr.955–970](../sach/CSAPP_2016.pdf#page=955): 11.4: The Sockets Interface
    - The Sockets Interface (tr.955)
- **NET-20: Ví dụ client/server hoàn chỉnh và những lỗi kinh điển**
  - Đọc [UNP tr.160–190](../sach/UNIX%20Network%20Programming%20Vol%201%203rd%20Ed%20%28Stevens%2C%20Fenner%2C%20Rudoff%29.pdf#page=160): Ch.5: TCP Client/Server Example (zombie, SIGPIPE, EINTR, lỗi giữa chừng)
    - [Trial version] Chapter 5. TCP Client/Server Example (tr.160)
      - [Trial version] 5.1 Introduction (tr.161)
      - [Trial version] 5.2 TCP Echo Server: 'main' Function (tr.162)
      - [Trial version] 5.3 TCP Echo Server: 'str_echo' Function (tr.164)
      - [Trial version] 5.4 TCP Echo Client: 'main' Function (tr.165)
      - [Trial version] 5.5 TCP Echo Client: 'str_cli' Function (tr.167)
      - [Trial version] 5.6 Normal Startup (tr.168)
      - [Trial version] 5.7 Normal Termination (tr.171)
      - [Trial version] 5.8 POSIX Signal Handling (tr.173)
      - [Trial version] 5.9 Handling 'SIGCHLD' Signals (tr.176)
      - [Trial version] 5.10 'wait' and 'waitpid' Functions (tr.179)
      - [Trial version] 5.11 Connection Abort before 'accept' Returns (tr.184)
      - [Trial version] 5.12 Termination of Server Process (tr.186)
      - [Trial version] 5.13 'SIGPIPE' Signal (tr.188)
      - [Trial version] 5.14 Crashing of Server Host (tr.190)

### 4.13 Ghép kênh I/O và tuỳ chọn socket ⬜

`net-select-poll` · tuần 13 · ngày NET-21, NET-22

- **NET-21: Ghép kênh I/O: select và poll**
  - Đọc [UNP tr.202–238](../sach/UNIX%20Network%20Programming%20Vol%201%203rd%20Ed%20%28Stevens%2C%20Fenner%2C%20Rudoff%29.pdf#page=202): Ch.6: I/O Multiplexing: select and poll
    - [Trial version] Chapter 6. I/O Multiplexing: The 'select' and 'poll' Functions (tr.202)
      - [Trial version] 6.1 Introduction (tr.203)
      - [Trial version] 6.2 I/O Models (tr.204)
      - [Trial version] 6.3 'select' Function (tr.209)
      - [Trial version] 6.4 'str_cli' Function (Revisited) (tr.215)
      - [Trial version] 6.5 Batch Input and Buffering (tr.217)
      - [Trial version] 6.6 'shutdown' Function (tr.220)
      - [Trial version] 6.7 'str_cli' Function (Revisited Again) (tr.222)
      - [Trial version] 6.8 TCP Echo Server (Revisited) (tr.224)
      - [Trial version] 6.9 'pselect' Function (tr.229)
      - [Trial version] 6.10 'poll' Function (tr.231)
      - [Trial version] 6.11 TCP Echo Server (Revisited Again) (tr.234)
      - [Trial version] 6.12 Summary (tr.237)
      - [Trial version] Exercises (tr.238)
- **NET-22: Tuỳ chọn socket**
  - Đọc [UNP tr.239–270](../sach/UNIX%20Network%20Programming%20Vol%201%203rd%20Ed%20%28Stevens%2C%20Fenner%2C%20Rudoff%29.pdf#page=239): Ch.7: Socket Options (SO_REUSEADDR, KEEPALIVE, LINGER, buffer, TCP_NODELAY)
    - [Trial version] Chapter 7. Socket Options (tr.239)
      - [Trial version] 7.1 Introduction (tr.240)
      - [Trial version] 7.2 'getsockopt' and 'setsockopt' Functions (tr.241)
      - [Trial version] 7.3 Checking if an Option Is Supported and Obtaining the Default (tr.243)
      - [Trial version] 7.4 Socket States (tr.247)
      - [Trial version] 7.5 Generic Socket Options (tr.248)
      - [Trial version] 7.6 IPv4 Socket Options (tr.261)
      - [Trial version] 7.7 ICMPv6 Socket Option (tr.263)
      - [Trial version] 7.8 IPv6 Socket Options (tr.264)
      - [Trial version] 7.9 TCP Socket Options (tr.267)
      - [Trial version] 7.10 SCTP Socket Options (tr.270)

### 4.14 Kiến trúc server và mạng trong Go ⬜

`net-kien-truc-server` · tuần 14 · ngày NET-23, NET-24

- **NET-23: Thiết kế server: các kiến trúc thay thế**
  - Đọc [UNP tr.921–942](../sach/UNIX%20Network%20Programming%20Vol%201%203rd%20Ed%20%28Stevens%2C%20Fenner%2C%20Rudoff%29.pdf#page=921): Ch.30: Client/Server Design Alternatives (đến luồng)
    - [Trial version] Chapter 30. Client/Server Design Alternatives (tr.921)
      - [Trial version] 30.1 Introduction (tr.922)
      - [Trial version] 30.2 TCP Client Alternatives (tr.924)
      - [Trial version] 30.3 TCP Test Client (tr.925)
      - [Trial version] 30.4 TCP Iterative Server (tr.927)
      - [Trial version] 30.5 TCP Concurrent Server, One Child per Client (tr.928)
      - [Trial version] 30.6 TCP Preforked Server, No Locking Around 'accept' (tr.932)
      - [Trial version] 30.7 TCP Preforked Server, File Locking Around 'accept' (tr.938)
      - [Trial version] 30.8 TCP Preforked Server, Thread Locking Around 'accept' (tr.941)
  - Đọc [TLPI tr.1283–1296](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=1283): Ch.60: Sockets: Server Design
    - 60: Sockets: Server Design (tr.1283)
    - 60.1 Iterative and Concurrent Servers (tr.1283)
    - 60.2 An Iterative UDP echo Server (tr.1284)
    - 60.3 A Concurrent TCP echo Server (tr.1287)
    - 60.4 Other Concurrent Server Designs (tr.1289)
    - 60.5 The inetd (Internet Superserver) Daemon (tr.1291)
    - 60.6 Summary (tr.1296)
    - 60.7 Exercises (tr.1296)
- **NET-24: Mạng trong Go: dòng TCP**
  - Đọc [NETGO tr.67–110](../sach/Network%20Programming%20with%20Go%20%28Adam%20Woodbeck%29.pdf#page=67): Ch.3–4: Reliable TCP Data Streams; Sending TCP Data
    - Chapter 3: Reliable TCP Data Streams (tr.67)
      - What Makes TCP Reliable? (tr.68)
    - Chapter 4: Sending TCP Data (tr.95)
      - Using the net.Conn Interface (tr.96)

### 4.15 netfilter, NAT, conntrack, tc ⬜

`net-netfilter` · tuần 14 · ngày NET-25

- **NET-25: Linux: netfilter/nftables, NAT, conntrack, tc — và tổng kết môn**
  - Đọc MAN: man nft; man tc-netem; man conntrack; man ip-netns (tài liệu trong máy)

## Chương 5. Chuyên đề kinh điển: liên kết, HTTP, bảo mật mạng (PRO): 10 trang, 18 ngày

Đọc ba cuốn gốc bổ sung cho SYS và NET: trình liên kết và nạp chương trình làm gì với file đối tượng; HTTP/1.1 từ thông điệp, kết nối, proxy, cache, cookie, xác thực tới cân bằng tải; mật mã (hash, chế độ mã khối, khoá công khai) và cách ghép chúng thành giao thức an toàn (xác thực, PKI, thiết lập phiên, IPsec, TLS, SSH).

### 5.1 Liên kết tĩnh và động ⬜

`pro-lien-ket` · tuần 15 · ngày PRO-1, PRO-2, PRO-3

- **PRO-1: Liên kết và nạp: toàn cảnh; quản lý ký hiệu**
  - Đọc [LL tr.16–35](../sach/Linkers%20and%20Loaders%20%28John%20Levine%29.pdf#page=16): Ch.1: Linking and Loading
    - Chapter 1: Linking and Loading (tr.16)
  - Đọc [LL tr.156–175](../sach/Linkers%20and%20Loaders%20%28John%20Levine%29.pdf#page=156): Ch.5: Symbol management
    - Chapter 5: Symbol management (tr.156)
- **PRO-2: Thư viện và tái định vị**
  - Đọc [LL tr.176–189](../sach/Linkers%20and%20Loaders%20%28John%20Levine%29.pdf#page=176): Ch.6: Libraries
    - Chapter 6: Libraries (tr.176)
  - Đọc [LL tr.190–206](../sach/Linkers%20and%20Loaders%20%28John%20Levine%29.pdf#page=190): Ch.7: Relocation
    - Chapter 7: Relocation (tr.190)
- **PRO-3: Thư viện chia sẻ và liên kết động**
  - Đọc [LL tr.232–250](../sach/Linkers%20and%20Loaders%20%28John%20Levine%29.pdf#page=232): Ch.9: Shared libraries
    - Chapter 9: Shared libraries (tr.232)
  - Đọc [LL tr.251–270](../sach/Linkers%20and%20Loaders%20%28John%20Levine%29.pdf#page=251): Ch.10: Dynamic Linking and Loading (đến hết phần ELF/lazy binding)
    - Chapter 10: Dynamic Linking and Loading (tr.251)

### 5.2 HTTP: URL và thông điệp ⬜

`pro-http-thong-diep` · tuần 15 · ngày PRO-4, PRO-5

- **PRO-4: HTTP tổng quan và URL**
  - Đọc [HTTPG tr.23–42](../sach/HTTP%20The%20Definitive%20Guide%20%28Gourley%2C%20Totty%29.pdf#page=23): Ch.1: Overview of HTTP
    - Overview of HTTP (tr.23)
    - HTTP: The Internet’s Multimedia Courier (tr.23)
    - Web Clients and Servers (tr.24)
    - Resources (tr.24)
      - Media Types (tr.25)
      - URIs (tr.26)
      - URLs (tr.26)
      - URNs (tr.27)
    - Transactions (tr.28)
      - Methods (tr.28)
      - Status Codes (tr.29)
      - Web Pages Can Consist of Multiple Objects (tr.29)
    - Messages (tr.30)
      - Simple Message Example (tr.31)
    - Connections (tr.31)
      - TCP/IP (tr.31)
    - … và 14 mục nữa trong mục lục
  - Đọc [HTTPG tr.43–62](../sach/HTTP%20The%20Definitive%20Guide%20%28Gourley%2C%20Totty%29.pdf#page=43): Ch.2: URLs and Resources
    - URLs and Resources (tr.43)
    - Navigating the Internet’s Resources (tr.44)
      - The Dark Days Before URLs (tr.45)
    - URL Syntax (tr.46)
      - Schemes: What Protocol to Use (tr.47)
      - Hosts and Ports (tr.47)
      - Usernames and Passwords (tr.47)
      - Paths (tr.48)
      - Parameters (tr.48)
      - Query Strings (tr.49)
      - Fragments (tr.50)
    - URL Shortcuts (tr.50)
      - Relative URLs (tr.50)
      - Expandomatic URLs (tr.54)
    - Shady Characters (tr.55)
      - The URL Character Set (tr.55)
    - … và 7 mục nữa trong mục lục
- **PRO-5: Thông điệp HTTP**
  - Đọc [HTTPG tr.63–93](../sach/HTTP%20The%20Definitive%20Guide%20%28Gourley%2C%20Totty%29.pdf#page=63): Ch.3: HTTP Messages
    - HTTP Messages (tr.63)
    - The Flow of Messages (tr.63)
      - Messages Commute Inbound to the Origin Server (tr.63)
      - Messages Flow Downstream (tr.64)
    - The Parts of a Message (tr.64)
      - Message Syntax (tr.65)
      - Start Lines (tr.67)
      - Headers (tr.71)
      - Entity Bodies (tr.72)
      - Version 0.9 Messages (tr.72)
    - Methods (tr.73)
      - Safe Methods (tr.73)
      - GET (tr.73)
      - HEAD (tr.74)
      - PUT (tr.74)
      - POST (tr.75)
    - … và 16 mục nữa trong mục lục

### 5.3 HTTP: kết nối, máy chủ web và proxy ⬜

`pro-http-ket-noi-proxy` · tuần 15 · ngày PRO-6, PRO-7

- **PRO-6: Quản lý kết nối**
  - Đọc [HTTPG tr.94–128](../sach/HTTP%20The%20Definitive%20Guide%20%28Gourley%2C%20Totty%29.pdf#page=94): Ch.4: Connection Management (đến hết Part I)
    - Connection Management (tr.94)
    - TCP Connections (tr.94)
      - TCP Reliable Data Pipes (tr.95)
      - TCP Streams Are Segmented and Shipped by IP Packets (tr.96)
      - Keeping TCP Connections Straight (tr.97)
      - Programming with TCP Sockets (tr.98)
    - TCP Performance Considerations (tr.100)
      - HTTP Transaction Delays (tr.100)
      - Performance Focus Areas (tr.101)
      - TCP Connection Handshake Delays (tr.102)
      - Delayed Acknowledgments (tr.103)
      - TCP Slow Start (tr.103)
      - Nagle’s Algorithm and TCP_NODELAY (tr.104)
      - TIME_WAIT Accumulation and Port Exhaustion (tr.105)
    - HTTP Connection Handling (tr.106)
      - The Oft-Misunderstood Connection Header (tr.106)
    - … và 26 mục nữa trong mục lục
- **PRO-7: Máy chủ web và proxy**
  - Đọc [HTTPG tr.129–148](../sach/HTTP%20The%20Definitive%20Guide%20%28Gourley%2C%20Totty%29.pdf#page=129): Ch.5: Web Servers
    - Web Servers (tr.129)
    - Web Servers Come in All Shapes and Sizes (tr.129)
      - Web Server Implementations (tr.129)
      - General-Purpose Software Web Servers (tr.130)
      - Web Server Appliances (tr.131)
      - Embedded Web Servers (tr.131)
    - A Minimal Perl Web Server (tr.131)
    - What Real Web Servers Do (tr.133)
    - Step 1: Accepting Client Connections (tr.135)
      - Handling New Connections (tr.135)
      - Client Hostname Identification (tr.135)
      - Determining the Client User Through ident (tr.135)
    - Step 2: Receiving Request Messages (tr.136)
      - Internal Representations of Messages (tr.137)
      - Connection Input/Output Processing Architectures (tr.137)
    - Step 3: Processing Requests (tr.140)
    - … và 13 mục nữa trong mục lục
  - Đọc [HTTPG tr.149–180](../sach/HTTP%20The%20Definitive%20Guide%20%28Gourley%2C%20Totty%29.pdf#page=149): Ch.6: Proxies
    - Proxies (tr.149)
    - Web Intermediaries (tr.149)
      - Private and Shared Proxies (tr.150)
      - Proxies Versus Gateways (tr.150)
    - Why Use Proxies? (tr.151)
    - Where Do Proxies Go? (tr.157)
      - Proxy Server Deployment (tr.157)
      - Proxy Hierarchies (tr.158)
      - How Proxies Get Traffic (tr.160)
    - Client Proxy Settings (tr.161)
      - Client Proxy Configuration: Manual (tr.162)
      - Client Proxy Configuration: PAC Files (tr.162)
      - Client Proxy Configuration: WPAD (tr.163)
    - Tricky Things About Proxy Requests (tr.164)
      - Proxy URIs Differ from Server URIs (tr.164)
      - The Same Problem with Virtual Hosting (tr.166)
    - … và 16 mục nữa trong mục lục

### 5.4 Cache HTTP ⬜

`pro-http-cache` · tuần 16 · ngày PRO-8

- **PRO-8: Cache HTTP**
  - Đọc [HTTPG tr.181–216](../sach/HTTP%20The%20Definitive%20Guide%20%28Gourley%2C%20Totty%29.pdf#page=181): Ch.7: Caching
    - Caching (tr.181)
    - Redundant Data Transfers (tr.181)
    - Bandwidth Bottlenecks (tr.181)
    - Flash Crowds (tr.183)
    - Distance Delays (tr.183)
    - Hits and Misses (tr.184)
      - Revalidations (tr.185)
      - Hit Rate (tr.187)
      - Byte Hit Rate (tr.187)
      - Distinguishing Hits and Misses (tr.188)
    - Cache Topologies (tr.188)
      - Private Caches (tr.188)
      - Public Proxy Caches (tr.189)
      - Proxy Cache Hierarchies (tr.189)
      - Cache Meshes, Content Routing, and Peering (tr.190)
    - Cache Processing Steps (tr.191)
    - … và 40 mục nữa trong mục lục

### 5.5 Cookie, xác thực và thương lượng nội dung ⬜

`pro-http-cookie` · tuần 16 · ngày PRO-9, PRO-10

- **PRO-9: Nhận diện client, cookie và xác thực HTTP**
  - Đọc [HTTPG tr.277–296](../sach/HTTP%20The%20Definitive%20Guide%20%28Gourley%2C%20Totty%29.pdf#page=277): Ch.11: Client Identification and Cookies
    - Client Identification and Cookies (tr.277)
    - The Personal Touch (tr.277)
    - HTTP Headers (tr.278)
    - Client IP Address (tr.279)
    - User Login (tr.280)
    - Fat URLs (tr.282)
    - Cookies (tr.283)
      - Types of Cookies (tr.284)
      - How Cookies Work (tr.284)
      - Cookie Jar: Client-Side State (tr.284)
      - Different Cookies for Different Sites (tr.286)
      - Cookie Ingredients (tr.288)
      - Version 0 (Netscape) Cookies (tr.289)
      - Version 1 (RFC 2965) Cookies (tr.290)
      - Cookies and Session Tracking (tr.292)
      - Cookies and Caching (tr.293)
    - … và 2 mục nữa trong mục lục
  - Đọc [HTTPG tr.297–326](../sach/HTTP%20The%20Definitive%20Guide%20%28Gourley%2C%20Totty%29.pdf#page=297): Ch.12–13: Basic và Digest Authentication
    - Basic Authentication (tr.297)
    - Authentication (tr.297)
      - HTTP’s Challenge/Response Authentication Framework (tr.298)
      - Authentication Protocols and Headers (tr.298)
      - Security Realms (tr.300)
    - Basic Authentication (tr.301)
      - Basic Authentication Example (tr.301)
      - Base-64 Username/Password Encoding (tr.302)
      - Proxy Authentication (tr.303)
    - The Security Flaws of Basic Authentication (tr.303)
    - For More Information (tr.305)
    - Digest Authentication (tr.306)
    - The Improvements of Digest Authentication (tr.306)
      - Using Digests to Keep Passwords Secret (tr.307)
      - One-Way Digests (tr.308)
      - Using Nonces to Prevent Replays (tr.309)
    - … và 29 mục nữa trong mục lục
- **PRO-10: Thực thể, mã hoá nội dung và thương lượng nội dung**
  - Đọc [HTTPG tr.361–389](../sach/HTTP%20The%20Definitive%20Guide%20%28Gourley%2C%20Totty%29.pdf#page=361): Ch.15: Entities and Encodings
    - Entities and Encodings (tr.361)
    - Messages Are Crates, Entities Are Cargo (tr.362)
      - Entity Bodies (tr.363)
    - Content-Length: The Entity’s Size (tr.364)
      - Detecting Truncation (tr.364)
      - Incorrect Content-Length (tr.365)
      - Content-Length and Persistent Connections (tr.365)
      - Content Encoding (tr.365)
      - Rules for Determining Entity Body Length (tr.366)
    - Entity Digests (tr.367)
    - Media Type and Charset (tr.368)
      - Character Encodings for Text Media (tr.369)
      - Multipart Media Types (tr.369)
      - Multipart Form Submissions (tr.369)
      - Multipart Range Responses (tr.370)
    - Content Encoding (tr.371)
    - … và 17 mục nữa trong mục lục
  - Đọc [HTTPG tr.415–428](../sach/HTTP%20The%20Definitive%20Guide%20%28Gourley%2C%20Totty%29.pdf#page=415): Ch.17: Content Negotiation and Transcoding
    - Content Negotiation and Transcoding (tr.415)
    - Content-Negotiation Techniques (tr.415)
    - Client-Driven Negotiation (tr.416)
    - Server-Driven Negotiation (tr.417)
      - Content-Negotiation Headers (tr.417)
      - Content-Negotiation Header Quality Values (tr.418)
      - Varying on Other Headers (tr.419)
      - Content Negotiation on Apache (tr.419)
      - Server-Side Extensions (tr.420)
    - Transparent Negotiation (tr.420)
      - Caching and Alternates (tr.421)
      - The Vary Header (tr.422)
    - Transcoding (tr.423)
      - Format Conversion (tr.424)
      - Information Synthesis (tr.424)
      - Content Injection (tr.425)
    - … và 3 mục nữa trong mục lục

### 5.6 Chuyển hướng và cân bằng tải ⬜

`pro-can-bang-tai` · tuần 16 · ngày PRO-11

- **PRO-11: Chuyển hướng và cân bằng tải**
  - Đọc [HTTPG tr.468–502](../sach/HTTP%20The%20Definitive%20Guide%20%28Gourley%2C%20Totty%29.pdf#page=468): Ch.20: Redirection and Load Balancing
    - Redirection and Load Balancing (tr.468)
    - Why Redirect? (tr.469)
    - Where to Redirect (tr.469)
    - Overview of Redirection Protocols (tr.470)
    - General Redirection Methods (tr.472)
      - HTTP Redirection (tr.472)
      - DNS Redirection (tr.473)
      - Anycast Addressing (tr.477)
      - IP MAC Forwarding (tr.479)
      - IP Address Forwarding (tr.480)
      - Network Element Control Protocol (tr.481)
    - Proxy Redirection Methods (tr.482)
      - Explicit Browser Configuration (tr.483)
      - Proxy Auto-configuration (tr.483)
      - Web Proxy Autodiscovery Protocol (tr.484)
    - Cache Redirection Methods (tr.489)
    - … và 7 mục nữa trong mục lục

### 5.7 Mật mã đối xứng và chế độ mã khối ⬜

`pro-ma-doi-xung` · tuần 16 · ngày PRO-12, PRO-13

- **PRO-12: Nhập môn mật mã**
  - Đọc [NETSEC tr.31–60](../sach/Network%20Security%203rd%20Ed%20%28Kaufman%2C%20Perlman%2C%20Speciner%2C%20Perlner%29.pdf#page=31): Ch.2: Introduction to Cryptography
    - Chapter 2: Introduction to Cryptography (tr.31)
- **PRO-13: Chế độ mã khối; bắt đầu hàm băm**
  - Đọc [NETSEC tr.85–104](../sach/Network%20Security%203rd%20Ed%20%28Kaufman%2C%20Perlman%2C%20Speciner%2C%20Perlner%29.pdf#page=85): Ch.4: Modes of Operation
    - Chapter 4: Modes of Operation (tr.85)
  - Đọc [NETSEC tr.105–120](../sach/Network%20Security%203rd%20Ed%20%28Kaufman%2C%20Perlman%2C%20Speciner%2C%20Perlner%29.pdf#page=105): Ch.5: Cryptographic Hashes (đầu chương)
    - Chapter 5: Cryptographic Hashes (tr.105)

### 5.8 Hàm băm, MAC, khoá công khai, Diffie-Hellman ⬜

`pro-bam-khoa-cong-khai` · tuần 17 · ngày PRO-14, PRO-15

- **PRO-14: Hàm băm, MAC; bắt đầu khoá công khai**
  - Đọc [NETSEC tr.121–134](../sach/Network%20Security%203rd%20Ed%20%28Kaufman%2C%20Perlman%2C%20Speciner%2C%20Perlner%29.pdf#page=121): Ch.5: Cryptographic Hashes (phần còn lại: HMAC, SHA)
    - Chapter 5: Cryptographic Hashes (tr.105)
  - Đọc [NETSEC tr.135–152](../sach/Network%20Security%203rd%20Ed%20%28Kaufman%2C%20Perlman%2C%20Speciner%2C%20Perlner%29.pdf#page=135): Ch.6: First-Generation Public Key Algorithms (modulo, RSA)
    - Chapter 6: First-Generation Public Key Algorithms (tr.135)
- **PRO-15: Diffie-Hellman, ECC; xác thực con người**
  - Đọc [NETSEC tr.153–168](../sach/Network%20Security%203rd%20Ed%20%28Kaufman%2C%20Perlman%2C%20Speciner%2C%20Perlner%29.pdf#page=153): Ch.6: Diffie-Hellman, DSA, ECC (phần còn lại)
    - Chapter 6: First-Generation Public Key Algorithms (tr.135)
  - Đọc [NETSEC tr.249–272](../sach/Network%20Security%203rd%20Ed%20%28Kaufman%2C%20Perlman%2C%20Speciner%2C%20Perlner%29.pdf#page=249): Ch.9: Authentication of People (mật khẩu, băm mật khẩu)
    - Chapter 9: Authentication of People (tr.249)

### 5.9 KDC, Kerberos và PKI ⬜

`pro-kerberos-pki` · tuần 17 · ngày PRO-16

- **PRO-16: Trung gian tin cậy: KDC, Kerberos, PKI**
  - Đọc [NETSEC tr.273–280](../sach/Network%20Security%203rd%20Ed%20%28Kaufman%2C%20Perlman%2C%20Speciner%2C%20Perlner%29.pdf#page=273): Ch.9: phần cuối và bài tập
    - Chapter 9: Authentication of People (tr.249)
  - Đọc [NETSEC tr.281–312](../sach/Network%20Security%203rd%20Ed%20%28Kaufman%2C%20Perlman%2C%20Speciner%2C%20Perlner%29.pdf#page=281): Ch.10: Trusted Intermediaries (KDC, PKI, thu hồi)
    - Chapter 10: Trusted Intermediaries (tr.281)

### 5.10 Thiết lập phiên an toàn: IPsec, TLS, SSH ⬜

`pro-phien-an-toan` · tuần 17 · ngày PRO-17, PRO-18

- **PRO-17: Thiết lập phiên an toàn**
  - Đọc [NETSEC tr.313–348](../sach/Network%20Security%203rd%20Ed%20%28Kaufman%2C%20Perlman%2C%20Speciner%2C%20Perlner%29.pdf#page=313): Ch.11: Communication Session Establishment
    - Chapter 11: Communication Session Establishment (tr.313)
- **PRO-18: IPsec, TLS và SSH; tổng kết môn**
  - Đọc [NETSEC tr.349–366](../sach/Network%20Security%203rd%20Ed%20%28Kaufman%2C%20Perlman%2C%20Speciner%2C%20Perlner%29.pdf#page=349): Ch.12: IPsec
    - Chapter 12: IPsec (tr.349)
  - Đọc [NETSEC tr.367–378](../sach/Network%20Security%203rd%20Ed%20%28Kaufman%2C%20Perlman%2C%20Speciner%2C%20Perlner%29.pdf#page=367): Ch.13: SSL/TLS and SSH
    - Chapter 13: SSL/TLS and SSH (tr.367)

## Chương 6. Lập trình Go (GOL): 13 trang, 19 ngày

Viết được dịch vụ Go đồng thời, có kiểm thử, đo được hiệu năng. Go là ngôn ngữ của Docker, Kubernetes, etcd, nên đây là cổng vào mã nguồn của chính các môn sau.

### 6.1 Kiểu dữ liệu và khai báo trong Go ⬜

`gol-kieu` · tuần 1 · ngày GOL-1

- **GOL-1: Cài đặt, kiểu dữ liệu và khai báo**
  - Đọc [LGO2 tr.25–60](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=25): Ch.1–2: Setting Up Your Go Environment; Predeclared Types and Declarations
    - Chapter 1. Setting Up Your Go Environment (tr.25)
    - Installing the Go Tools (tr.25)
      - Troubleshooting Your Go Installation (tr.26)
      - Go Tooling (tr.26)
    - Your First Go Program (tr.27)
      - Making a Go Module (tr.27)
      - go build (tr.28)
      - go fmt (tr.29)
      - go vet (tr.31)
    - Choose Your Tools (tr.32)
      - Visual Studio Code (tr.32)
      - GoLand (tr.33)
      - The Go Playground (tr.34)
    - Makefiles (tr.36)
    - The Go Compatibility Promise (tr.37)
    - Staying Up-to-Date (tr.38)
    - … và 18 mục nữa trong mục lục

### 6.2 Slice, map và struct bên trong ⬜

`gol-slice-map` · tuần 1 · ngày GOL-2

- **GOL-2: Kiểu tổng hợp: mảng, lát cắt, map, struct**
  - Đọc [LGO2 tr.61–90](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=61): Ch.3: Composite Types
    - Chapter 3. Composite Types (tr.61)
    - Arrays—Too Rigid to Use Directly (tr.61)
    - Slices (tr.63)
      - len (tr.65)
      - append (tr.65)
      - Capacity (tr.66)
      - make (tr.67)
      - Emptying a Slice (tr.68)
      - Declaring Your Slice (tr.69)
      - Slicing Slices (tr.70)
      - copy (tr.73)
      - Converting Arrays to Slices (tr.74)
      - Converting Slices to Arrays (tr.75)
    - Strings and Runes and Bytes (tr.76)
    - Maps (tr.80)
      - Reading and Writing a Map (tr.81)
    - … và 10 mục nữa trong mục lục
  - Đọc [LGO2 tr.91–104](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=91): Ch.4: Blocks, Shadows, Control Structures (đầu chương)
    - Chapter 4. Blocks, Shadows, and Control Structures (tr.91)
    - Blocks (tr.91)
    - Shadowing Variables (tr.92)
    - if (tr.95)
    - for, Four Ways (tr.96)
      - The Complete for Statement (tr.96)
      - The Condition-Only for Statement (tr.97)
      - The Infinite for Statement (tr.98)
      - break and continue (tr.99)
      - The for-range Statement (tr.100)

### 6.3 Hàm, con trỏ và phương thức ⬜

`gol-ham-con-tro` · tuần 1 · ngày GOL-3, GOL-4

- **GOL-3: Cấu trúc điều khiển và hàm**
  - Đọc [LGO2 tr.105–116](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=105): Ch.4: còn lại (for, switch, goto)
      - The for-range Statement (tr.100)
      - Labeling Your for Statements (tr.106)
      - Choosing the Right for Statement (tr.107)
    - switch (tr.108)
      - Blank Switches (tr.111)
      - Choosing Between if and switch (tr.113)
    - goto—Yes, goto (tr.113)
    - Exercises (tr.116)
    - Wrapping Up (tr.116)
  - Đọc [LGO2 tr.117–142](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=117): Ch.5: Functions (closure, defer)
    - Chapter 5. Functions (tr.117)
    - Declaring and Calling Functions (tr.117)
      - Simulating Named and Optional Parameters (tr.118)
      - Variadic Input Parameters and Slices (tr.119)
      - Multiple Return Values (tr.120)
      - Multiple Return Values Are Multiple Values (tr.121)
      - Ignoring Returned Values (tr.121)
      - Named Return Values (tr.122)
      - Blank Returns—Never Use These! (tr.123)
    - Functions Are Values (tr.124)
      - Function Type Declarations (tr.127)
      - Anonymous Functions (tr.127)
    - Closures (tr.129)
      - Passing Functions as Parameters (tr.131)
      - Returning Functions from Functions (tr.132)
    - defer (tr.133)
    - … và 3 mục nữa trong mục lục
- **GOL-4: Con trỏ và phương thức**
  - Đọc [LGO2 tr.143–166](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=143): Ch.6: Pointers
    - Chapter 6. Pointers (tr.143)
    - A Quick Pointer Primer (tr.143)
    - Don’t Fear the Pointers (tr.147)
    - Pointers Indicate Mutable Parameters (tr.149)
    - Pointers Are a Last Resort (tr.153)
    - Pointer Passing Performance (tr.154)
    - The Zero Value Versus No Value (tr.155)
    - The Difference Between Maps and Slices (tr.155)
    - Slices as Buffers (tr.159)
    - Reducing the Garbage Collector’s Workload (tr.160)
    - Tuning the Garbage Collector (tr.163)
    - Exercises (tr.165)
    - Wrapping Up (tr.165)
  - Đọc [LGO2 tr.167–180](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=167): Ch.7: Types, Methods, Interfaces (đầu chương)
    - Chapter 7. Types, Methods, and Interfaces (tr.167)
    - Types in Go (tr.167)
    - Methods (tr.168)
      - Pointer Receivers and Value Receivers (tr.169)
      - Code Your Methods for nil Instances (tr.172)
      - Methods Are Functions Too (tr.173)
      - Functions Versus Methods (tr.174)
      - Type Declarations Aren’t Inheritance (tr.174)
      - Types Are Executable Documentation (tr.175)
    - iota Is for Enumerations—Sometimes (tr.176)
    - Use Embedding for Composition (tr.178)
    - Embedding Is Not Inheritance (tr.180)

### 6.4 Interface, nhúng và lỗi ⬜

`gol-interface` · tuần 2 · ngày GOL-5

- **GOL-5: Interface, nhúng, và lỗi**
  - Đọc [LGO2 tr.181–204](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=181): Ch.7: Interfaces, nhúng, type switch
    - A Quick Lesson on Interfaces (tr.181)
    - Interfaces Are Type-Safe Duck Typing (tr.182)
    - Embedding and Interfaces (tr.186)
    - Accept Interfaces, Return Structs (tr.186)
    - Interfaces and nil (tr.188)
    - Interfaces Are Comparable (tr.189)
    - The Empty Interface Says Nothing (tr.190)
    - Type Assertions and Type Switches (tr.191)
    - Use Type Assertions and Type Switches Sparingly (tr.194)
    - Function Types Are a Bridge to Interfaces (tr.197)
    - Implicit Interfaces Make Dependency Injection Easier (tr.198)
    - Wire (tr.202)
    - Go Isn’t Particularly Object-Oriented (and That’s Great) (tr.202)
    - Exercises (tr.202)
    - Wrapping Up (tr.203)
  - Đọc [LGO2 tr.227–246](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=227): Ch.9: Errors
    - Chapter 9. Errors (tr.227)
    - How to Handle Errors: The Basics (tr.227)
    - Use Strings for Simple Errors (tr.229)
    - Sentinel Errors (tr.229)
    - Errors Are Values (tr.232)
    - Wrapping Errors (tr.234)
    - Wrapping Multiple Errors (tr.236)
    - Is and As (tr.238)
    - Wrapping Errors with defer (tr.241)
    - panic and recover (tr.242)
    - Getting a Stack Trace from an Error (tr.244)
    - Exercises (tr.245)
    - Wrapping Up (tr.245)

### 6.5 Generics, module và công cụ Go ⬜

`gol-generics-module` · tuần 2 · ngày GOL-6, GOL-7

- **GOL-6: Generics và module**
  - Đọc [LGO2 tr.205–226](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=205): Ch.8: Generics
    - Chapter 8. Generics (tr.205)
    - Generics Reduce Repetitive Code and Increase Type Safety (tr.205)
    - Introducing Generics in Go (tr.208)
    - Generic Functions Abstract Algorithms (tr.211)
    - Generics and Interfaces (tr.212)
    - Use Type Terms to Specify Operators (tr.214)
    - Type Inference and Generics (tr.217)
    - Type Elements Limit Constants (tr.217)
    - Combining Generic Functions with Generic 
Data Structures (tr.218)
    - More on comparable (tr.220)
    - Things That Are Left Out (tr.222)
    - Idiomatic Go and Generics (tr.223)
    - Adding Generics to the Standard Library (tr.225)
    - Future Features Unlocked (tr.225)
    - Exercises (tr.225)
    - Wrapping Up (tr.226)
  - Đọc [LGO2 tr.247–265](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=247): Ch.10: Modules, Packages, and Imports (đến phụ thuộc)
    - Chapter 10. Modules, Packages, and Imports (tr.247)
    - Repositories, Modules, and Packages (tr.247)
    - Using go.mod (tr.248)
      - Use the go Directive to Manage Go Build Versions (tr.249)
      - The require Directive (tr.250)
    - Building Packages (tr.251)
      - Importing and Exporting (tr.251)
      - Creating and Accessing a Package (tr.251)
      - Naming Packages (tr.254)
      - Overriding a Package’s Name (tr.254)
      - Documenting Your Code with Go Doc Comments (tr.255)
      - Using the internal Package (tr.258)
      - Avoiding Circular Dependencies (tr.259)
      - Organizing Your Module (tr.260)
      - Gracefully Renaming and Reorganizing Your API (tr.262)
      - Avoiding the init Function if Possible (tr.263)
    - … và 2 mục nữa trong mục lục
- **GOL-7: Module (tiếp) và công cụ Go**
  - Đọc [LGO2 tr.266–286](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=266): Ch.10: Modules, phần còn lại (phụ thuộc, vendor)
      - Importing Third-Party Code (tr.264)
      - Working with Versions (tr.269)
      - Minimal Version Selection (tr.271)
      - Updating to Compatible Versions (tr.272)
      - Updating to Incompatible Versions (tr.272)
      - Vendoring (tr.274)
      - Using pkg.go.dev (tr.275)
    - Publishing Your Module (tr.275)
    - Versioning Your Module (tr.276)
      - Overriding Dependencies (tr.278)
      - Retracting a Version of Your Module (tr.279)
      - Using Workspaces to Modify Modules Simultaneously (tr.279)
    - Module Proxy Servers (tr.283)
      - Specifying a Proxy Server (tr.283)
      - Using Private Repositories (tr.284)
    - Additional Details (tr.284)
    - … và 2 mục nữa trong mục lục
  - Đọc [LGO2 tr.287–310](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=287): Ch.11: Go Tooling
    - Chapter 11. Go Tooling (tr.287)
    - Using go run to Try Out Small Programs (tr.287)
    - Adding Third-Party Tools with go install (tr.288)
    - Improving Import Formatting with goimports (tr.290)
    - Using Code-Quality Scanners (tr.291)
      - staticcheck (tr.292)
      - revive (tr.293)
      - golangci-lint (tr.294)
    - Using govulncheck to Scan for Vulnerable Dependencies (tr.296)
    - Embedding Content into Your Program (tr.298)
    - Embedding Hidden Files (tr.301)
    - Using go generate (tr.302)
    - Working with go generate and Makefiles (tr.305)
    - Reading the Build Info Inside a Go Binary (tr.305)
    - Building Go Binaries for Other Platforms (tr.307)
    - Using Build Tags (tr.308)
    - … và 4 mục nữa trong mục lục

### 6.6 Goroutine và channel ⬜

`gol-goroutine-channel` · tuần 3 · ngày GOL-8

- **GOL-8: Đồng thời: goroutine và channel**
  - Đọc [LGO2 tr.311–342](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=311): Ch.12: Concurrency in Go
    - Chapter 12. Concurrency in Go (tr.311)
    - When to Use Concurrency (tr.311)
    - Goroutines (tr.313)
    - Channels (tr.315)
      - Reading, Writing, and Buffering (tr.315)
      - Using for-range and Channels (tr.316)
      - Closing a Channel (tr.316)
      - Understanding How Channels Behave (tr.317)
    - select (tr.318)
    - Concurrency Practices and Patterns (tr.321)
      - Keep Your APIs Concurrency-Free (tr.321)
      - Goroutines, for Loops, and Varying Variables (tr.322)
      - Always Clean Up Your Goroutines (tr.323)
      - Use the Context to Terminate Goroutines (tr.324)
      - Know When to Use Buffered and Unbuffered Channels (tr.325)
      - Implement Backpressure (tr.326)
    - … và 10 mục nữa trong mục lục

### 6.7 Bộ lập lịch Go và mẫu đồng thời ⬜

`gol-bo-lap-lich` · tuần 3 · ngày GOL-9

- **GOL-9: Đồng thời nâng cao (1): mẫu, bộ lập lịch**
  - Đọc [MGO tr.338–372](../sach/Mastering%20Go%203rd%20Ed%20%28Mihalis%20Tsoukalos%29.pdf#page=338): Ch.7: Go Concurrency (goroutine, channel, pipeline, select)
    - Chapter 7: Go Concurrency (tr.338)
    - Processes, threads, and goroutines (tr.339)
    - The Go scheduler (tr.340)
      - The GOMAXPROCS environment variable (tr.342)
      - Concurrency and parallelism (tr.343)
    - Goroutines (tr.344)
      - Creating a goroutine (tr.344)
      - Creating multiple goroutines (tr.345)
      - Waiting for your goroutines to finish (tr.346)
      - What if the number of Add() and Done() calls differ? (tr.348)
      - Creating multiple files with goroutines (tr.349)
    - Channels (tr.350)
      - Writing to and reading from a channel (tr.351)
      - Receiving from a closed channel (tr.354)
      - Channels as function parameters (tr.355)
    - Race conditions (tr.356)
    - … và 10 mục nữa trong mục lục

### 6.8 context và huỷ bỏ ⬜

`gol-context` · tuần 3 · ngày GOL-10

- **GOL-10: Đồng thời nâng cao (2): context, hủy bỏ**
  - Đọc [MGO tr.373–397](../sach/Mastering%20Go%203rd%20Ed%20%28Mihalis%20Tsoukalos%29.pdf#page=373): Ch.7 phần còn lại (sync, atomic, hủy)
      - Signal channels (tr.371)
    - Shared memory and shared variables (tr.374)
      - The sync.Mutex type (tr.375)
      - The sync.RWMutex type (tr.378)
      - The atomic package (tr.380)
      - Sharing memory using goroutines (tr.382)
    - Closured variables and the go statement (tr.385)
    - The context package (tr.387)
      - Using context as a key/value store (tr.391)
    - The semaphore package (tr.393)
    - Exercises (tr.396)
    - Summary (tr.396)
    - Additional resources (tr.397)
  - Đọc [LGO2 tr.373–394](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=373): Ch.14: The Context
    - Chapter 14. The Context (tr.373)
    - What Is the Context? (tr.373)
    - Values (tr.376)
    - Cancellation (tr.382)
    - Contexts with Deadlines (tr.387)
    - Context Cancellation in Your Own Code (tr.391)
    - Exercises (tr.392)
    - Wrapping Up (tr.393)

### 6.9 Thư viện chuẩn và kiểm thử ⬜

`gol-thu-vien-kiem-thu` · tuần 4 · ngày GOL-11, GOL-12

- **GOL-11: Thư viện chuẩn**
  - Đọc [LGO2 tr.343–372](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=343): Ch.13: The Standard Library
    - Chapter 13. The Standard Library (tr.343)
    - io and Friends (tr.343)
    - time (tr.348)
      - Monotonic Time (tr.350)
      - Timers and Timeouts (tr.351)
    - encoding/json (tr.351)
      - Using Struct Tags to Add Metadata (tr.351)
      - Unmarshaling and Marshaling (tr.353)
      - JSON, Readers, and Writers (tr.354)
      - Encoding and Decoding JSON Streams (tr.355)
      - Custom JSON Parsing (tr.356)
    - net/http (tr.360)
      - The Client (tr.360)
      - The Server (tr.361)
      - ResponseController (tr.366)
    - Structured Logging (tr.368)
    - … và 2 mục nữa trong mục lục
- **GOL-12: Viết kiểm thử**
  - Đọc [LGO2 tr.395–432](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=395): Ch.15: Writing Tests
    - Chapter 15. Writing Tests (tr.395)
    - Understanding the Basics of Testing (tr.395)
      - Reporting Test Failures (tr.397)
      - Setting Up and Tearing Down (tr.397)
      - Testing with Environment Variables (tr.400)
      - Storing Sample Test Data (tr.400)
      - Caching Test Results (tr.401)
      - Testing Your Public API (tr.401)
      - Using go-cmp to Compare Test Results (tr.402)
    - Running Table Tests (tr.404)
    - Running Tests Concurrently (tr.406)
    - Checking Your Code Coverage (tr.408)
    - Fuzzing (tr.410)
    - Using Benchmarks (tr.417)
    - Using Stubs in Go (tr.421)
    - Using httptest (tr.426)
    - … và 4 mục nữa trong mục lục

### 6.10 Đo hiệu năng và profiling ⬜

`gol-profiling` · tuần 4 · ngày GOL-13

- **GOL-13: Kiểm thử và đo hiệu năng bằng profiling**
  - Đọc [MGO tr.564–600](../sach/Mastering%20Go%203rd%20Ed%20%28Mihalis%20Tsoukalos%29.pdf#page=564): Ch.11: Code Testing and Profiling (đến pprof)
    - Chapter 11: Code Testing and Profiling (tr.564)
    - Optimizing code (tr.565)
    - Benchmarking code (tr.566)
      - Rewriting the main() function for better testing (tr.567)
      - Benchmarking buffered writing and reading (tr.568)
      - The benchstat utility (tr.572)
      - Wrongly defined benchmark functions (tr.573)
    - Profiling code (tr.574)
      - Profiling a command-line application (tr.574)
      - Profiling an HTTP server (tr.578)
      - The web interface of the Go profiler (tr.580)
    - The go tool trace utility (tr.582)
      - Tracing a web server from a client (tr.584)
      - Visiting all routes of a web server (tr.587)
    - Testing Go code (tr.592)
      - Writing tests for ./ch03/intRE.go (tr.592)
    - … và 5 mục nữa trong mục lục

### 6.11 Go với hệ điều hành; bộ gom rác ⬜

`gol-he-dieu-hanh-gc` · tuần 5 · ngày GOL-14, GOL-15

- **GOL-14: Go nói chuyện với hệ điều hành: tín hiệu và file I/O**
  - Đọc [MGO tr.274–295](../sach/Mastering%20Go%203rd%20Ed%20%28Mihalis%20Tsoukalos%29.pdf#page=274): Ch.6: stdin/stdout/stderr, UNIX processes, Handling UNIX signals (276–279), File I/O (280–295)
    - Chapter 6: Telling a UNIX System What to Do (tr.274)
    - stdin, stdout, and stderr (tr.275)
    - UNIX processes (tr.275)
    - Handling UNIX signals (tr.276)
      - Handling two signals (tr.279)
    - File I/O (tr.280)
      - The io.Reader and io.Writer interfaces (tr.280)
      - Using and misusing io.Reader and io.Writer (tr.281)
      - Buffered and unbuffered file I/O (tr.285)
    - Reading text files (tr.286)
      - Reading a text file line by line (tr.286)
      - Reading a text file word by word (tr.288)
      - Reading a text file character by character (tr.289)
      - Reading from /dev/random (tr.290)
      - Reading a specific amount of data from a file (tr.292)
    - Writing to a file (tr.293)
- **GOL-15: Công cụ dòng lệnh (cobra/viper), JSON; bộ gom rác**
  - Đọc [MGO tr.296–321](../sach/Mastering%20Go%203rd%20Ed%20%28Mihalis%20Tsoukalos%29.pdf#page=296): Ch.6: Working with JSON; The viper package; The cobra package
    - Working with JSON (tr.296)
      - Using Marshal() and Unmarshal() (tr.296)
      - Structures and JSON (tr.298)
      - Reading and writing JSON data as streams (tr.299)
      - Pretty printing JSON records (tr.301)
    - Working with XML (tr.302)
      - Converting JSON to XML and vice versa (tr.304)
    - Working with YAML (tr.305)
    - The viper package (tr.307)
      - Using command-line flags (tr.308)
      - Reading JSON configuration files (tr.311)
    - The cobra package (tr.314)
      - A utility with three commands (tr.316)
      - Adding command-line flags (tr.317)
      - Creating command aliases (tr.318)
      - Creating subcommands (tr.318)
    - … và 1 mục nữa trong mục lục
  - Đọc [MGO tr.654–669](../sach/Mastering%20Go%203rd%20Ed%20%28Mihalis%20Tsoukalos%29.pdf#page=654): Appendix A: The Go Garbage Collector
    - Appendix A – Go Garbage Collector (tr.654)
    - Heap and stack (tr.654)
    - Garbage collection (tr.658)
      - The tricolor algorithm (tr.661)
      - More about the operation of the Go garbage collector (tr.664)
      - Maps, slices, and the Go garbage collector (tr.666)
      - Comparing the performance of the presented techniques (tr.669)
    - Additional resources (tr.669)
  - Đọc [LGO2 tr.160–165](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=160): Ch.6: Reducing the Garbage Collector Workload; Tuning the Garbage Collector (GOGC, GOMEMLIMIT)
    - Reducing the Garbage Collector’s Workload (tr.160)
    - Tuning the Garbage Collector (tr.163)
    - Exercises (tr.165)
    - Wrapping Up (tr.165)

### 6.12 Reflection, unsafe, cgo ⬜

`gol-reflection` · tuần 5 · ngày GOL-16

- **GOL-16: Reflection, unsafe, cgo**
  - Đọc [LGO2 tr.433–464](../sach/Learning%20Go%202nd%20Ed%20%28Jon%20Bodner%29.pdf#page=433): Ch.16: Here Be Dragons: Reflect, Unsafe, and Cgo
    - Chapter 16. Here Be Dragons: Reflect, 
Unsafe, and Cgo (tr.433)
    - Reflection Lets You Work with Types at Runtime (tr.434)
      - Types, Kinds, and Values (tr.435)
      - Make New Values (tr.439)
      - Use Reflection to Check If an Interface’s Value Is nil (tr.441)
      - Use Reflection to Write a Data Marshaler (tr.441)
      - Build Functions with Reflection to Automate Repetitive Tasks (tr.446)
      - You Can Build Structs with Reflection, but Don’t (tr.447)
      - Reflection Can’t Make Methods (tr.448)
      - Use Reflection Only if It’s Worthwhile (tr.448)
    - unsafe Is Unsafe (tr.449)
      - Using Sizeof and Offsetof (tr.450)
      - Using unsafe to Convert External Binary Data (tr.452)
      - Accessing Unexported Fields (tr.456)
      - Using unsafe Tools (tr.457)
    - Cgo Is for Integration, Not Performance (tr.457)
    - … và 2 mục nữa trong mục lục

### 6.13 net/http, REST, gRPC và mini-dự án ⬜

`gol-web-grpc` · tuần 6 · ngày GOL-17, GOL-18, GOL-19

- **GOL-17: Dịch vụ web bằng net/http**
  - Đọc [MGO tr.398–430](../sach/Mastering%20Go%203rd%20Ed%20%28Mihalis%20Tsoukalos%29.pdf#page=398): Ch.8: Building Web Services (net/http: Response, Request, Transport; tạo web server; handler REST; xuất metric Prometheus)
    - Chapter 8: Building Web Services (tr.398)
    - The net/http package (tr.399)
      - The http.Response type (tr.399)
      - The http.Request type (tr.400)
      - The http.Transport type (tr.400)
    - Creating a web server (tr.401)
    - Updating the phone book application (tr.405)
      - Defining the API (tr.406)
      - Implementing the handlers (tr.407)
    - Exposing metrics to Prometheus (tr.415)
      - The runtime/metrics package (tr.416)
      - Exposing metrics (tr.418)
      - Reading metrics (tr.426)
      - Putting the metrics in Prometheus (tr.428)
- **GOL-18: Web, REST và gRPC**
  - Đọc [MGO tr.431–455](../sach/Mastering%20Go%203rd%20Ed%20%28Mihalis%20Tsoukalos%29.pdf#page=431): Ch.8 phần còn lại; Ch.10: Working with REST APIs (đầu)
      - Putting the metrics in Prometheus (tr.428)
      - Visualizing Prometheus metrics in Grafana (tr.432)
    - Developing web clients (tr.434)
      - Using http.NewRequest() to improve the client (tr.436)
      - Creating a client for the phone book service (tr.439)
    - Creating file servers (tr.445)
      - Downloading the contents of the phone book application (tr.447)
    - Timing out HTTP connections (tr.449)
      - Using SetDeadline() (tr.449)
      - Setting the timeout period on the client side (tr.450)
      - Setting the timeout period on the server side (tr.453)
    - Exercises (tr.455)
    - Summary (tr.455)
    - Additional resources (tr.455)
  - Đọc [MGO tr.620–635](../sach/Mastering%20Go%203rd%20Ed%20%28Mihalis%20Tsoukalos%29.pdf#page=620): Ch.12: Working with gRPC
    - Chapter 12: Working with gRPC (tr.620)
    - Introduction to gRPC (tr.620)
      - Protocol buffers (tr.621)
    - Defining an interface definition language file (tr.622)
    - Developing a gRPC server (tr.625)
    - Developing a gRPC client (tr.629)
      - Testing the gRPC server with the client (tr.633)
    - Exercises (tr.634)
    - Summary (tr.634)
    - Additional resources (tr.635)
- **GOL-19: Mini-dự án tổng kết: kho khoá-giá trị có kiểm thử và profile**
  - Đọc [MGO tr.456–480](../sach/Mastering%20Go%203rd%20Ed%20%28Mihalis%20Tsoukalos%29.pdf#page=456): Ch.9: Working with TCP/IP and WebSocket (đầu chương)
    - Chapter 9: Working with TCP/IP and WebSocket (tr.456)
    - TCP/IP (tr.457)
      - The nc(1) command-line utility (tr.458)
    - The net package (tr.458)
    - Developing a TCP client (tr.459)
      - Developing a TCP client with net.Dial() (tr.459)
      - Developing a TCP client that uses net.DialTCP() (tr.461)
    - Developing a TCP server (tr.463)
      - Developing a TCP server with net.Listen() (tr.463)
      - Developing a TCP server that uses net.ListenTCP() (tr.466)
    - Developing a UDP client (tr.468)
    - Developing a UDP server (tr.471)
    - Developing concurrent TCP servers (tr.474)
    - Working with UNIX domain sockets (tr.476)
      - A UNIX domain socket server (tr.476)
      - A UNIX domain socket client (tr.479)

## Chương 7. Container và Docker (CON): 10 trang, 12 ngày

Hiểu container thực chất là tiến trình Linux bị cô lập bằng namespace, giới hạn bằng cgroup, thu hẹp quyền bằng capability/seccomp; rồi tự dựng một container bằng tay và bằng Go, và dùng Docker như công cụ đóng gói.

### 7.1 Lời gọi hệ thống, quyền và capability ⬜

`con-capability` · tuần 18 · ngày CON-1

- **CON-1: Mối đe doạ container; lời gọi hệ thống, quyền và capability**
  - Đọc [CONSEC tr.22–45](../sach/Container%20Security%202nd%20Ed%20%28Liz%20Rice%29.pdf#page=22): Ch.1–2: Container Security Threats; Linux System Calls, Permissions, and Capabilities
    - Chapter 1. Container Security Threats (tr.22)
    - Risks, Threats, and Mitigations (tr.23)
    - Container Threat Model (tr.24)
    - Security Boundaries (tr.28)
    - Multitenancy (tr.29)
      - Shared Machines (tr.30)
      - Virtualization (tr.30)
      - Container Multitenancy (tr.31)
      - Container Instances (tr.32)
    - Security Principles (tr.32)
      - Least Privilege (tr.32)
      - Defense in Depth (tr.33)
      - Reducing the Attack Surface (tr.33)
      - Limiting the Blast Radius (tr.33)
      - Segregation of Duties (tr.33)
      - Applying Security Principles with Containers (tr.33)
    - … và 9 mục nữa trong mục lục
  - Đọc [TLPI tr.841–850](../sach/The%20Linux%20Programming%20Interface%20%28Kerrisk%29.pdf#page=841): Ch.39: Capabilities (đầu chương)
    - 39: Capabilities (tr.841)
    - 39.1 Rationale for Capabilities (tr.841)
    - 39.2 The Linux Capabilities (tr.842)
    - 39.3 Process and File Capabilities (tr.842)
      - 39.3.1 Process Capabilities (tr.842)
      - 39.3.2 File Capabilities (tr.843)
      - 39.3.3 Purpose of the Process Permitted and Effective Capability Sets (tr.846)
      - 39.3.4 Purpose of the File Permitted and Effective Capability Sets (tr.846)
      - 39.3.5 Purpose of the Process and File Inheritable Sets (tr.846)
      - 39.3.6 Assigning and Viewing File Capabilities from the Shell (tr.847)
    - 39.4 The Modern Capabilities Implementation (tr.848)
    - 39.5 Transformation of Process Capabilities During exec() (tr.849)
      - 39.5.1 Capability Bounding Set (tr.849)
      - 39.5.2 Preserving root Semantics (tr.850)
    - 39.6 Effect on Process Capabilities of Changing User IDs (tr.850)

### 7.2 cgroup v2 ⬜

`con-cgroup` · tuần 18 · ngày CON-2

- **CON-2: Control groups (cgroup v2): giới hạn tài nguyên**
  - Đọc [CONSEC tr.46–53](../sach/Container%20Security%202nd%20Ed%20%28Liz%20Rice%29.pdf#page=46): Ch.3: Control Groups
    - Chapter 3. Control Groups (tr.46)
    - Control Group Controllers (tr.47)
    - Creating and Configuring Cgroups (tr.48)
    - Assigning a Process to a Cgroup (tr.49)
    - Cgroups for Containers (tr.49)
    - Preventing a Fork Bomb (tr.51)
    - Summary (tr.52)
  - Đọc [CONSEC tr.54–66](../sach/Container%20Security%202nd%20Ed%20%28Liz%20Rice%29.pdf#page=54): Ch.4: Container Isolation (mở đầu: tiến trình, hệ thống tệp gốc)
    - Chapter 4. Container Isolation (tr.54)
    - Linux Namespaces (tr.55)
    - Isolating the Hostname (tr.56)
    - Isolating Process IDs (tr.58)
    - Changing the Root Directory (tr.61)
    - Combine Namespacing and Changing the Root (tr.63)
    - Mount Namespace (tr.64)
    - Network Namespace (tr.66)

### 7.3 Namespace và dựng container bằng tay ⬜

`con-namespace` · tuần 18 · ngày CON-3

- **CON-3: Namespace và dựng container bằng tay**
  - Đọc [CONSEC tr.67–79](../sach/Container%20Security%202nd%20Ed%20%28Liz%20Rice%29.pdf#page=67): Ch.4: Container Isolation (namespace, chroot; pivot_root ở tr.63 của CON-02)
    - Network Namespace (tr.66)
    - User Namespace (tr.68)
    - Inter-Process Communications Namespace (tr.72)
    - Cgroup Namespace (tr.73)
    - Time Namespace (tr.74)
    - Kubernetes Pods and Container Namespaces (tr.75)
    - Container Processes from the Host Perspective (tr.75)
    - Container Host Machines (tr.77)
    - Summary (tr.78)
  - Đọc [CONSEC tr.80–89](../sach/Container%20Security%202nd%20Ed%20%28Liz%20Rice%29.pdf#page=80): Ch.5: Virtual Machines (so sánh với container)
    - Chapter 5. Virtual Machines (tr.80)
    - Booting Up a Machine (tr.80)
    - Enter the VMM (tr.82)
      - Type 1 VMMs, or Hypervisors (tr.82)
      - Type 2 VMM (tr.83)
      - Kernel-Based Virtual Machines (tr.84)
    - Trap-and-Emulate (tr.85)
    - Handling Non-Virtualizable Instructions (tr.85)
    - Nested Virtualization (tr.86)
    - KubeVirt (tr.86)
    - Process Isolation and Security (tr.86)
    - Disadvantages of Virtual Machines (tr.88)
    - Container Isolation Compared to VM Isolation (tr.88)
    - Summary (tr.89)

### 7.4 Ảnh container, lớp file và Dockerfile ⬜

`con-anh-lop` · tuần 19 · ngày CON-4, CON-5

- **CON-4: Ảnh container và lớp hệ thống file**
  - Đọc [CONSEC tr.90–105](../sach/Container%20Security%202nd%20Ed%20%28Liz%20Rice%29.pdf#page=90): Ch.6: Container Images
    - Chapter 6. Container Images (tr.90)
    - Root Filesystem and Image Configuration (tr.90)
    - Overriding Config at Runtime (tr.91)
    - OCI Standards (tr.92)
    - Image Configuration (tr.93)
    - Building Images (tr.95)
      - The Dangers of Docker Build (tr.95)
      - Image Layers (tr.97)
      - Multiplatform Images (tr.100)
    - Storing Images (tr.101)
      - Running Your Own Registry (tr.101)
      - Pushing and Pulling (tr.102)
    - Identifying Images (tr.102)
    - Summary (tr.104)
  - Đọc [DOCKER tr.44–61](../sach/Docker%20Deep%20Dive%202020%20Ed%20%28Nigel%20Poulton%29.pdf#page=44): Ch.5: The Docker Engine (tham khảo)
    - 5: The Docker Engine (tr.44)
      - Docker Engine - The TLDR (tr.44)
      - Docker Engine - The Deep Dive (tr.45)
      - Chapter summary (tr.59)
- **CON-5: Dockerfile, build, chạy: đóng gói một dịch vụ Go**
  - Đọc [DOCKER tr.84–119](../sach/Docker%20Deep%20Dive%202020%20Ed%20%28Nigel%20Poulton%29.pdf#page=84): Ch.7–8: Containers; Containerizing an App (tham khảo, đối chiếu tài liệu chính thức)
    - 7: Containers (tr.84)
      - Docker containers - The TLDR (tr.84)
      - Docker containers - The deep dive (tr.85)
      - Containers - The commands (tr.101)
      - Chapter summary (tr.101)
    - 8: Containerizing an app (tr.102)
      - Containerizing an app - The TLDR (tr.102)
      - Containerizing an app - The deep dive (tr.103)
      - Containerizing an app - The commands (tr.118)
      - Chapter summary (tr.118)

### 7.5 Chuỗi cung ứng và lỗ hổng trong ảnh ⬜

`con-chuoi-cung-ung` · tuần 19 · ngày CON-6

- **CON-6: Chuỗi cung ứng và lỗ hổng trong ảnh**
  - Đọc [CONSEC tr.106–125](../sach/Container%20Security%202nd%20Ed%20%28Liz%20Rice%29.pdf#page=106): Ch.7: Supply Chain Security
    - Chapter 7. Supply Chain Security (tr.106)
    - Container Image Software Components (tr.107)
    - SLSA (tr.108)
    - Software Bill of Materials (tr.108)
      - Dependency Confusion (tr.109)
      - Package Hallucination (tr.109)
      - Language-Specific SBOMs (tr.109)
    - Minimal Base Images (tr.110)
    - Dockerfile Security (tr.111)
      - Provenance of the Dockerfile (tr.111)
      - Dockerfile Best Practices for Security (tr.112)
    - Attacks on the Build Machine (tr.115)
    - Generating an SBOM (tr.116)
    - Signing Images and Software Artifacts (tr.117)
    - Build Attestations (tr.118)
    - Image Manifests (tr.119)
    - … và 6 mục nữa trong mục lục
  - Đọc [CONSEC tr.126–137](../sach/Container%20Security%202nd%20Ed%20%28Liz%20Rice%29.pdf#page=126): Ch.8: Software Vulnerabilities in Images (đầu)
    - Chapter 8. Software Vulnerabilities in Images (tr.126)
    - Vulnerability Research (tr.126)
    - Vulnerabilities, Patches, and Distributions (tr.128)
    - Application-Level Vulnerabilities (tr.128)
    - Vulnerability Risk Management (tr.129)
    - Vulnerability Scanning (tr.130)
    - Installed Packages (tr.131)
    - Container Image Scanning (tr.131)
      - Immutable Containers (tr.132)
      - Regular Scanning (tr.133)
    - Scanning Tools (tr.133)
      - Sources of Information (tr.134)
      - Out-of-Date Sources (tr.134)
      - Won’t Fix Vulnerabilities (tr.135)
      - VEX Input (tr.135)
      - Subpackage Vulnerabilities (tr.135)
    - … và 6 mục nữa trong mục lục

### 7.6 Tăng cường cô lập và thoát container ⬜

`con-co-lap` · tuần 20 · ngày CON-7

- **CON-7: Tăng cường cô lập; và khi cô lập bị phá**
  - Đọc [CONSEC tr.152–163](../sach/Container%20Security%202nd%20Ed%20%28Liz%20Rice%29.pdf#page=152): Ch.10: Strengthening Container Isolation
    - Chapter 10. Strengthening Container Isolation (tr.152)
    - Seccomp (tr.153)
    - AppArmor (tr.155)
    - SELinux (tr.156)
    - gVisor (tr.157)
    - Kata Containers (tr.160)
    - Lightweight/Micro Virtual Machines (tr.160)
    - Unikernels (tr.162)
    - Summary (tr.162)
  - Đọc [CONSEC tr.164–183](../sach/Container%20Security%202nd%20Ed%20%28Liz%20Rice%29.pdf#page=164): Ch.11: Breaking Container Isolation
    - Chapter 11. Breaking Container Isolation (tr.164)
    - Containers Run as Root by Default (tr.164)
      - Override the User ID (tr.165)
      - No New Privileges (tr.166)
      - Root Requirement Inside Containers (tr.168)
      - Root for Installing Software (tr.170)
      - Privileges for eBPF and Kernel Modules (tr.171)
      - Rootless Containers (tr.172)
    - The --privileged Flag and Capabilities (tr.174)
    - Mounting Sensitive Directories (tr.177)
    - Mounting the Docker Socket (tr.178)
    - Sharing Namespaces Between a Container and Its Host (tr.178)
    - Sidecar Containers (tr.179)
      - Deploying Sidecars (tr.181)
      - Sidecar Limitations (tr.181)
    - Debug Containers (tr.182)
    - … và 1 mục nữa trong mục lục

### 7.7 Mạng container ⬜

`con-mang` · tuần 20 · ngày CON-8

- **CON-8: Mạng container và Docker networking**
  - Đọc [CONSEC tr.184–203](../sach/Container%20Security%202nd%20Ed%20%28Liz%20Rice%29.pdf#page=184): Ch.12: Container Network Security
    - Chapter 12. Container Network Security (tr.184)
    - Container Firewalls and Microsegmentation (tr.184)
    - OSI Networking Model (tr.186)
    - Sending an IP Packet (tr.188)
    - IP Addresses for Containers (tr.189)
    - Network Isolation (tr.190)
    - Layer 3/4 Routing and Rules (tr.191)
      - iptables (tr.191)
      - eBPF (tr.194)
    - Network Policies (tr.195)
      - Layer 3/4 Policy with iptables (tr.196)
      - Layer 3/4 Policies with eBPF (tr.197)
      - Layer 7 Policies (tr.198)
    - Network Policy Solutions (tr.199)
    - Service Mesh (tr.200)
    - Network Policy Best Practices (tr.201)
    - … và 1 mục nữa trong mục lục
  - Đọc [DOCKER tr.162–176](../sach/Docker%20Deep%20Dive%202020%20Ed%20%28Nigel%20Poulton%29.pdf#page=162): Ch.11: Docker Networking (tham khảo)
    - 11: Docker Networking (tr.162)
      - Docker Networking - The TLDR (tr.162)
      - Docker Networking - The Deep Dive (tr.162)

### 7.8 Bí mật và bảo vệ lúc chạy ⬜

`con-bi-mat-runtime` · tuần 20 · ngày CON-9

- **CON-9: Bí mật, bảo vệ lúc chạy, theo dõi hành vi**
  - Đọc [CONSEC tr.220–229](../sach/Container%20Security%202nd%20Ed%20%28Liz%20Rice%29.pdf#page=220): Ch.14: Passing Secrets to Containers
    - Chapter 14. Passing Secrets to Containers (tr.220)
    - Secret Properties (tr.220)
    - Getting Information into a Container (tr.221)
      - Storing the Secret in the Container Image (tr.222)
      - Passing the Secret Over the Network (tr.223)
      - Passing Secrets in Environment Variables (tr.223)
      - Passing Secrets Through Files (tr.224)
    - Kubernetes Secrets (tr.225)
      - Secrets Store CSI Driver (tr.226)
      - External Secrets Operator (tr.226)
      - Rotating Secrets in Kubernetes (tr.226)
    - Secrets Are Accessible by Root (tr.228)
    - Summary (tr.229)
  - Đọc [CONSEC tr.230–249](../sach/Container%20Security%202nd%20Ed%20%28Liz%20Rice%29.pdf#page=230): Ch.15: Container Runtime Protection
    - Chapter 15. Container Runtime Protection (tr.230)
    - Container Image Runtime Policies (tr.231)
      - Network Traffic (tr.231)
      - Executables (tr.232)
      - File Access (tr.233)
      - User and Group IDs (tr.233)
      - AI for Generating Runtime Policies (tr.234)
    - Technology Options for Runtime Security (tr.234)
      - LD_PRELOAD (tr.234)
      - Ptrace (tr.235)
      - Seccomp, AppArmor, and SELinux (tr.236)
      - Kernel-Based Runtime Security (tr.236)
      - eBPF for Runtime Security (tr.237)
    - Container Runtime Security Tools (tr.240)
      - Falco (tr.240)
      - Cilium Tetragon (tr.241)
    - … và 6 mục nữa trong mục lục

### 7.9 Dữ liệu bền và Compose ⬜

`con-du-lieu-compose` · tuần 21 · ngày CON-10

- **CON-10: Dữ liệu bền và Compose**
  - Đọc [DOCKER tr.120–137](../sach/Docker%20Deep%20Dive%202020%20Ed%20%28Nigel%20Poulton%29.pdf#page=120): Ch.9: Docker Compose; Ch.13: Volumes and Persistent Data (tham khảo)
    - 9: Deploying Apps with Docker Compose (tr.120)
      - Deploying apps with Compose - The TLDR (tr.120)
      - Deploying apps with Compose - The Deep Dive (tr.121)
      - Deploying apps with Compose - The commands (tr.135)
      - Chapter Summary (tr.136)
  - Đọc [DOCKER tr.200–209](../sach/Docker%20Deep%20Dive%202020%20Ed%20%28Nigel%20Poulton%29.pdf#page=200): Ch.13: Volumes (tiếp)
    - 13: Volumes and persistent data (tr.200)
      - Volumes and persistent data - The TLDR (tr.200)
      - Volumes and persistent data - The Deep Dive (tr.200)
      - Volumes and persistent data - The Commands (tr.209)
      - Chapter Summary (tr.209)

### 7.10 mTLS và mini-runtime bằng Go ⬜

`con-mtls-runtime` · tuần 21 · ngày CON-11, CON-12

- **CON-11: Kết nối an toàn giữa các thành phần: TLS/mTLS và danh mục kiểm tra**
  - Đọc [CONSEC tr.204–219](../sach/Container%20Security%202nd%20Ed%20%28Liz%20Rice%29.pdf#page=204): Ch.13: Securely Connecting Components
    - Chapter 13. Securely Connecting Components (tr.204)
    - Secure Connections (tr.204)
    - X.509 Certificates (tr.206)
      - Public/Private Key Pairs (tr.206)
      - Certificate Authorities (tr.208)
      - Certificate Signing Requests (tr.209)
    - TLS Connections (tr.210)
    - WireGuard and IPSec (tr.211)
    - Zero-Trust Networking (tr.213)
    - Secure Connections Between Containers (tr.214)
    - Certificate Revocation (tr.214)
    - Service Meshes for Encrypted Traffic (tr.215)
    - SPIFFE (tr.216)
    - External Traffic (tr.217)
      - Ingress Traffic (tr.217)
      - Egress Traffic (tr.218)
    - … và 2 mục nữa trong mục lục
  - Đọc [CONSEC tr.258–261](../sach/Container%20Security%202nd%20Ed%20%28Liz%20Rice%29.pdf#page=258): Security Checklist
    - Security Checklist (tr.258)
- **CON-12: Tổng kết môn: mini-runtime bằng Go**
  - Đọc [CONSEC tr.250–257](../sach/Container%20Security%202nd%20Ed%20%28Liz%20Rice%29.pdf#page=250): Ch.16 và Conclusions: Containers and the OWASP Top 10
    - Chapter 16. Containers and the OWASP Top 10 (tr.250)
    - Broken Access Control (tr.250)
    - Cryptographic Failures (tr.251)
    - Injection (tr.251)
    - Insecure Design (tr.251)
    - Security Misconfiguration (tr.252)
    - Vulnerable and Outdated Components (tr.253)
    - Identification and Authentication Failure (tr.253)
    - Software and Data Integrity Failures (tr.253)
    - Security Logging and Monitoring Failures (tr.254)
    - Server-Side Request Forgery (tr.254)
    - Summary (tr.255)
    - Conclusions (tr.256)

## Chương 8. Kubernetes (K8S): 9 trang, 12 ngày

Hiểu Kubernetes là hệ thống điều khiển theo vòng lặp "trạng thái mong muốn so với thực tế" chạy trên etcd; dùng đúng các đối tượng cốt lõi (Pod, Deployment, Service, volume, policy) và viết được chương trình Go nói chuyện với API server.

### 8.1 Kubernetes là gì; kubectl và Pod ⬜

`k8s-pod` · tuần 21 · ngày K8S-1, K8S-2

- **K8S-1: Kubernetes là gì; dựng cụm thử bằng kind**
  - Đọc [KUAR tr.24–54](../sach/Kubernetes%20Up%20and%20Running%20-%203rd%20Ed%202022%20%28Early%20Release%29.pdf#page=24): Ch.1–2: Creating and Running Containers; Deploying a Kubernetes Cluster
- **K8S-2: kubectl và Pod**
  - Đọc [KUAR tr.55–68](../sach/Kubernetes%20Up%20and%20Running%20-%203rd%20Ed%202022%20%28Early%20Release%29.pdf#page=55): Ch.3: Common kubectl Commands
  - Đọc [KUAR tr.69–82](../sach/Kubernetes%20Up%20and%20Running%20-%203rd%20Ed%202022%20%28Early%20Release%29.pdf#page=69): Ch.4: Pods (đến manifest, vòng đời)

### 8.2 Thăm dò sức khoẻ, tài nguyên và nhãn ⬜

`k8s-suc-khoe` · tuần 22 · ngày K8S-3

- **K8S-3: Thăm dò sức khoẻ, tài nguyên và nhãn**
  - Đọc [KUAR tr.83–95](../sach/Kubernetes%20Up%20and%20Running%20-%203rd%20Ed%202022%20%28Early%20Release%29.pdf#page=83): Ch.4: Pods (probe, requests/limits, volumes)
  - Đọc [KUAR tr.96–107](../sach/Kubernetes%20Up%20and%20Running%20-%203rd%20Ed%202022%20%28Early%20Release%29.pdf#page=96): Ch.5: Labels and Annotations

### 8.3 ReplicaSet và Deployment ⬜

`k8s-deployment` · tuần 22 · ngày K8S-4

- **K8S-4: ReplicaSet và Deployment**
  - Đọc [KUAR tr.124–138](../sach/Kubernetes%20Up%20and%20Running%20-%203rd%20Ed%202022%20%28Early%20Release%29.pdf#page=124): Ch.8: ReplicaSets
  - Đọc [KUAR tr.139–161](../sach/Kubernetes%20Up%20and%20Running%20-%203rd%20Ed%202022%20%28Early%20Release%29.pdf#page=139): Ch.9: Deployments

### 8.4 Service, khám phá dịch vụ, Ingress ⬜

`k8s-service` · tuần 22 · ngày K8S-5

- **K8S-5: Service, khám phá dịch vụ, Ingress**
  - Đọc [KUAR tr.4–23](../sach/Kubernetes%20Up%20and%20Running%20-%203rd%20Ed%202022%20%28Early%20Release%29.pdf#page=4): Ch.6: Service Discovery
  - Đọc [KUAR tr.108–123](../sach/Kubernetes%20Up%20and%20Running%20-%203rd%20Ed%202022%20%28Early%20Release%29.pdf#page=108): Ch.7: HTTP Load Balancing with Ingress

### 8.5 DaemonSet và Job ⬜

`k8s-daemonset-job` · tuần 23 · ngày K8S-6

- **K8S-6: DaemonSet và Job**
  - Đọc [KUAR tr.162–173](../sach/Kubernetes%20Up%20and%20Running%20-%203rd%20Ed%202022%20%28Early%20Release%29.pdf#page=162): Ch.10: DaemonSets
  - Đọc [KUAR tr.174–189](../sach/Kubernetes%20Up%20and%20Running%20-%203rd%20Ed%202022%20%28Early%20Release%29.pdf#page=174): Ch.11: Jobs

### 8.6 Volume, PersistentVolume, cấu hình ⬜

`k8s-luu-tru` · tuần 23 · ngày K8S-7

- **K8S-7: Lưu trữ: volume, PersistentVolume, cấu hình**
  - Đọc [KUAR tr.190–210](../sach/Kubernetes%20Up%20and%20Running%20-%203rd%20Ed%202022%20%28Early%20Release%29.pdf#page=190): Ch.12: Integrating Storage Solutions and Kubernetes
  - Đọc WEB: Tài liệu chính thức: ConfigMaps, Secrets, StatefulSets (KUAR bản này chưa có)

### 8.7 Bảo mật Pod, chính sách, phá hỏng có chủ đích ⬜

`k8s-bao-mat` · tuần 23 · ngày K8S-8, K8S-12

- **K8S-8: Bảo mật Pod, chính sách và quản trị**
  - Đọc [KUAR tr.225–249](../sach/Kubernetes%20Up%20and%20Running%20-%203rd%20Ed%202022%20%28Early%20Release%29.pdf#page=225): Ch.14: Securing Pods
- **K8S-12: Tổng kết môn: chính sách, phá hỏng có chủ đích và dọn dẹp**
  - Đọc [KUAR tr.250–269](../sach/Kubernetes%20Up%20and%20Running%20-%203rd%20Ed%202022%20%28Early%20Release%29.pdf#page=250): Ch.15: Policy and Governance for Kubernetes Clusters

### 8.8 Control plane, etcd, kubelet ⬜

`k8s-ben-trong` · tuần 24 · ngày K8S-9

- **K8S-9: Kiến trúc bên trong: control plane, etcd, kubelet**
  - Đọc WEB: Tài liệu chính thức: Kubernetes Components (kubernetes.io/docs/concepts/overview/components)
  - Đọc HW: kubernetes-the-hard-way: docs/04-certificate-authority.md, 07-bootstrapping-etcd.md, 08-bootstrapping-kubernetes-controllers.md

### 8.9 StatefulSet và lập trình với API ⬜

`k8s-statefulset-api` · tuần 24 · ngày K8S-10, K8S-11

- **K8S-10: Dịch vụ phân tán trên Kubernetes: StatefulSet và triển khai**
  - Đọc [DSGO tr.195–219](../sach/Distributed%20Services%20with%20Go%20%28Travis%20Jeffery%29.pdf#page=195): Ch.10: Deploy Applications with Kubernetes Locally
    - 10. Deploy Applications with Kubernetes Locally (tr.195)
      - What Is Kubernetes? (tr.195)
      - Install kubectl (tr.196)
      - Use Kind for Local Development and Continuous Integration (tr.197)
      - Write an Agent Command-Line Interface (tr.198)
      - Build Your Docker Image (tr.203)
      - Configure and Deploy Your Service with Helm (tr.204)
      - Advertise Raft on the Fully Qualified Domain Name (tr.215)
      - What You Learned (tr.219)
- **K8S-11: Lập trình với API Kubernetes bằng Go; nhiều cụm**
  - Đọc [KUAR tr.211–224](../sach/Kubernetes%20Up%20and%20Running%20-%203rd%20Ed%202022%20%28Early%20Release%29.pdf#page=211): Ch.13: Accessing Kubernetes from Common Programming Languages
  - Đọc [KUAR tr.270–282](../sach/Kubernetes%20Up%20and%20Running%20-%203rd%20Ed%202022%20%28Early%20Release%29.pdf#page=270): Ch.16: Multi-cluster Application Deployments

## Chương 9. Database internals (DBS): 14 trang, 22 ngày

Hiểu một cơ sở dữ liệu bên trong: trang và định dạng tệp, B-tree, bộ đệm, nhật ký ghi trước và phục hồi, LSM, giao dịch và MVCC, khoá, bộ lập kế hoạch và thực thi truy vấn; rồi tự dựng một CSDL nhỏ bằng Go.

### 9.1 Hai họ cấu trúc lưu trữ ⬜

`dbs-hai-ho-luu-tru` · tuần 22 · ngày DBS-1, DBS-2

- **DBS-1: CSDL là gì bên trong; hai họ cấu trúc lưu trữ**
  - Đọc [DBI tr.28–45](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=28): Ch.1: Introduction and Overview
    - Chapter 1. Introduction and Overview (tr.28)
      - DBMS Architecture (tr.29)
      - Memory- Versus Disk-Based DBMS (tr.31)
      - Column- Versus Row-Oriented DBMS (tr.33)
      - Data Files and Index Files (tr.38)
      - Buffering, Immutability, and Ordering (tr.42)
      - Summary (tr.43)
  - Đọc [DDIA tr.91–108](../sach/Designing%20Data-Intensive%20Applications%20%28Kleppmann%29.pdf#page=91): Ch.3: Storage and Retrieval (đầu chương: nhật ký, chỉ mục băm, SSTable, LSM)
    - Chapter 3. Storage and Retrieval (tr.91)
      - Data Structures That Power Your Database (tr.92)
- **DBS-2: Lưu trữ phân cấp nhật ký và cây nhị phân/đĩa**
  - Đọc [DDIA tr.109–132](../sach/Designing%20Data-Intensive%20Applications%20%28Kleppmann%29.pdf#page=109): Ch.3: B-trees đến hết chương (so sánh, OLAP, cột)
      - Data Structures That Power Your Database (tr.92)
      - Transaction Processing or Analytics? (tr.112)
      - Column-Oriented Storage (tr.117)
      - Summary (tr.125)
  - Đọc [DBI tr.46–53](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=46): Ch.2: Binary Search Trees; Disk-Based Structures
    - Chapter 2. B-Tree Basics (tr.46)
      - Binary Search Trees (tr.47)
      - Disk-Based Structures (tr.50)

### 9.2 B-tree và định dạng trang ⬜

`dbs-btree` · tuần 22 · ngày DBS-3, DBS-4

- **DBS-3: B-tree và định dạng trang**
  - Đọc [DBI tr.54–65](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=54): Ch.2: Ubiquitous B-Trees
      - Ubiquitous B-Trees (tr.54)
      - Summary (tr.63)
  - Đọc [DBI tr.66–81](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=66): Ch.3: File Formats
    - Chapter 3. File Formats (tr.66)
      - Motivation (tr.67)
      - Binary Encoding (tr.68)
      - General Principles (tr.71)
      - Page Structure (tr.73)
      - Slotted Pages (tr.73)
      - Cell Layout (tr.75)
      - Combining Cells into Slotted Pages (tr.77)
      - Managing Variable-Size Data (tr.78)
      - Versioning (tr.79)
      - Checksumming (tr.80)
      - Summary (tr.81)
- **DBS-4: Cài đặt B-tree; mở đầu PostgreSQL**
  - Đọc [DBI tr.82–99](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=82): Ch.4: Implementing B-Trees
    - Chapter 4. Implementing B-Trees (tr.82)
      - Page Header (tr.82)
      - Binary Search (tr.88)
      - Propagating Splits and Merges (tr.89)
      - Rebalancing (tr.91)
      - Right-Only Appends (tr.92)
      - Compression (tr.94)
      - Vacuum and Maintenance (tr.95)
      - Summary (tr.97)
  - Đọc [PG14 tr.20–36](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=20): Introduction: Data Organization; Processes and Memory; Clients and the Client-Server Protocol
    - Introduction (tr.20)
    - Data Organization (tr.20)
      - Databases (tr.20)
      - System Catalog (tr.21)
      - Schemas (tr.22)
      - Tablespaces (tr.22)
      - Relations (tr.24)
      - Files and Forks (tr.24)
      - Pages (tr.28)
      - TOAST (tr.28)
    - Processes and Memory (tr.33)
    - Clients and the Client-Server Protocol (tr.34)

### 9.3 Bộ đệm và phục hồi ⬜

`dbs-buffer` · tuần 23 · ngày DBS-5

- **DBS-5: Quản lý bộ đệm và phục hồi**
  - Đọc [DBI tr.100–114](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=100): Ch.5: Buffer Management; Recovery (đến hết phần phục hồi, phần redo/undo nằm đầu tr.114)
    - Chapter 5. Transaction Processing and Recovery (tr.100)
      - Buffer Management (tr.102)
      - Recovery (tr.109)
      - Concurrency Control (tr.114)
  - Đọc [PG14 tr.147–163](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=147): Buffer Cache
    - Buffer Cache (tr.147)
      - Caching (tr.147)
      - Buffer Cache Design (tr.148)
      - Cache Hits (tr.149)
      - Cache Misses (tr.153)
      - Bulk Eviction (tr.156)
      - Choosing the Buffer Cache Size (tr.158)
      - Cache Warming (tr.161)
      - Local Cache (tr.163)

### 9.4 WAL trong PostgreSQL ⬜

`dbs-wal` · tuần 23 · ngày DBS-6

- **DBS-6: Nhật ký ghi trước (WAL) trong PostgreSQL**
  - Đọc [PG14 tr.164–196](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=164): Write-Ahead Log; WAL Modes
    - Write-Ahead Log (tr.164)
      - Logging (tr.164)
      - WAL Structure (tr.165)
      - Checkpoint (tr.170)
      - Recovery (tr.173)
      - Background Writing (tr.176)
      - WAL Setup (tr.177)
    - WAL Modes (tr.182)
      - Performance (tr.182)
      - Fault Tolerance (tr.185)
      - WAL Levels (tr.191)

### 9.5 Đồng thời trong B-tree và các biến thể ⬜

`dbs-btree-dong-thoi` · tuần 24 · ngày DBS-7

- **DBS-7: Điều khiển đồng thời trong B-tree và các biến thể B-tree**
  - Đọc [DBI tr.114–131](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=114): Ch.5: Concurrency Control (khoá, latch, tối ưu)
      - Concurrency Control (tr.114)
      - Summary (tr.129)
  - Đọc [DBI tr.132–149](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=132): Ch.6: B-Tree Variants
    - Chapter 6. B-Tree Variants (tr.132)
      - Copy-on-Write (tr.133)
      - Abstracting Node Updates (tr.134)
      - Lazy B-Trees (tr.135)
      - FD-Trees (tr.138)
      - Bw-Trees (tr.141)
      - Cache-Oblivious B-Trees (tr.145)
      - Summary (tr.148)

### 9.6 LSM tree ⬜

`dbs-lsm` · tuần 24 · ngày DBS-8

- **DBS-8: LSM tree**
  - Đọc [DBI tr.150–185](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=150): Ch.7: Log-Structured Storage
    - Chapter 7. Log-Structured Storage (tr.150)
      - LSM Trees (tr.151)
      - Read, Write, and Space Amplification (tr.164)
      - Implementation Details (tr.166)
      - Unordered LSM Storage (tr.173)
      - Concurrency in LSM Trees (tr.176)
      - Log Stacking (tr.178)
      - LLAMA and Mindful Stacking (tr.181)
      - Summary (tr.183)

### 9.7 Mức cô lập, 2PL và SSI ⬜

`dbs-co-lap` · tuần 25 · ngày DBS-9, DBS-10

- **DBS-9: Cô lập giao dịch: lý thuyết và PostgreSQL**
  - Đọc [PG14 tr.39–61](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=39): Part I: Isolation
    - Isolation (tr.39)
      - Consistency (tr.39)
      - Isolation Levels and Anomalies in SQL Standard (tr.41)
      - Isolation Levels in PostgreSQL (tr.44)
      - Which Isolation Level to Use? (tr.61)
  - Đọc [DDIA tr.243–259](../sach/Designing%20Data-Intensive%20Applications%20%28Kleppmann%29.pdf#page=243): Ch.7: Transactions (ACID, mức cô lập, snapshot isolation)
    - Chapter 7. Transactions (tr.243)
      - The Slippery Concept of a Transaction (tr.244)
      - Weak Isolation Levels (tr.255)
- **DBS-10: Khả tuần tự hoá, khoá hai pha, SSI**
  - Đọc [DDIA tr.260–294](../sach/Designing%20Data-Intensive%20Applications%20%28Kleppmann%29.pdf#page=260): Ch.7: Weak Isolation Levels (phần còn lại: snapshot isolation, lost update, write skew, phantom); Serializability (thực thi tuần tự, 2PL, SSI)
      - Weak Isolation Levels (tr.255)
      - Serializability (tr.273)
      - Summary (tr.288)

### 9.8 MVCC: tuple và ảnh chụp ⬜

`dbs-mvcc` · tuần 25 · ngày DBS-11

- **DBS-11: MVCC: trang và bộ ba (tuple), ảnh chụp**
  - Đọc [PG14 tr.62–79](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=62): Pages and Tuples
    - Pages and Tuples (tr.62)
      - Page Structure (tr.62)
      - Row Version Layout (tr.64)
      - Operations on Tuples (tr.66)
      - Indexes (tr.74)
      - TOAST (tr.74)
      - Virtual Transactions (tr.75)
      - Subtransactions (tr.76)
  - Đọc [PG14 tr.80–91](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=80): Snapshots
    - Snapshots (tr.80)
      - What is a Snapshot? (tr.80)
      - Row Version Visibility (tr.81)
      - Snapshot Structure (tr.82)
      - Visibility of Transactions' Own Changes (tr.86)
      - Transaction Horizon (tr.87)
      - System Catalog Snapshots (tr.89)
      - Exporting Snapshots (tr.90)

### 9.9 HOT, vacuum và đóng băng ⬜

`dbs-vacuum` · tuần 26 · ngày DBS-12, DBS-13

- **DBS-12: Cắt tỉa trang, HOT, vacuum**
  - Đọc [PG14 tr.92–101](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=92): Page Pruning and HOT Updates
    - Page Pruning and HOT Updates (tr.92)
      - Page Pruning (tr.92)
      - HOT Updates (tr.95)
      - Page Pruning for HOT Updates (tr.98)
      - HOT Chain Splits (tr.99)
      - Page Pruning for Indexes (tr.101)
  - Đọc [PG14 tr.102–122](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=102): Vacuum and Autovacuum
    - Vacuum and Autovacuum (tr.102)
      - Vacuum (tr.102)
      - Database Horizon Revisited (tr.104)
      - Vacuum Phases (tr.107)
      - Analysis (tr.109)
      - Automatic Vacuum and Analysis (tr.109)
      - Managing the Load (tr.117)
      - Monitoring (tr.119)
- **DBS-13: Đóng băng và dựng lại bảng/chỉ mục**
  - Đọc [PG14 tr.123–134](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=123): Freezing
    - Freezing (tr.123)
      - Transaction ID Wraparound (tr.123)
      - Tuple Freezing and Visibility Rules (tr.124)
      - Managing Freezing (tr.127)
      - Manual Freezing (tr.132)
  - Đọc [PG14 tr.135–144](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=135): Rebuilding Tables and Indexes
    - Rebuilding Tables and Indexes (tr.135)
      - Full Vacuuming (tr.135)
      - Other Rebuilding Methods (tr.140)
      - Precautions (tr.141)

### 9.10 Khoá trong PostgreSQL ⬜

`dbs-khoa` · tuần 26 · ngày DBS-14, DBS-15

- **DBS-14: Khoá quan hệ và khoá hàng**
  - Đọc [PG14 tr.199–209](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=199): Part III: Relation-Level Locks
    - Relation-Level Locks (tr.199)
      - About Locks (tr.199)
      - Heavyweight Locks (tr.201)
      - Locks on Transaction IDs (tr.202)
      - Relation-Level Locks (tr.204)
      - Wait Queue (tr.206)
  - Đọc [PG14 tr.210–230](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=210): Row-Level Locks
    - Row-Level Locks (tr.210)
      - Lock Design (tr.210)
      - Row-Level Locking Modes (tr.211)
      - Multitransactions (tr.213)
      - Wait Queue (tr.215)
      - No-Wait Locks (tr.224)
      - Deadlocks (tr.225)
- **DBS-15: Khoá khác và khoá trên cấu trúc bộ nhớ; các giai đoạn thực thi truy vấn**
  - Đọc [PG14 tr.231–248](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=231): Miscellaneous Locks; Locks on Memory Structures
    - Miscellaneous Locks (tr.231)
      - Non-Object Locks (tr.231)
      - Relation Extension Locks (tr.232)
      - Page Locks (tr.233)
      - Advisory Locks (tr.234)
      - Predicate Locks (tr.235)
    - Locks on Memory Structures (tr.240)
      - Spinlocks (tr.240)
      - Lightweight Locks (tr.240)
      - Examples (tr.241)
      - Monitoring Waits (tr.243)
      - Sampling (tr.245)
  - Đọc [PG14 tr.251–270](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=251): Part IV: Query Execution Stages
    - Query Execution Stages (tr.251)
      - Demo Database (tr.251)
      - Simple Query Protocol (tr.252)
      - Extended Query Protocol (tr.266)

### 9.11 Thống kê, quét bảng và quét chỉ mục ⬜

`dbs-thong-ke-quet` · tuần 27 · ngày DBS-16, DBS-17

- **DBS-16: Thống kê và truy cập bảng**
  - Đọc [PG14 tr.271–293](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=271): Statistics
    - Statistics (tr.271)
      - Basic Statistics (tr.271)
      - NULL Values (tr.274)
      - Distinct Values (tr.276)
      - Most Common Values (tr.277)
      - Histogram (tr.279)
      - Statistics for Non-Scalar Data Types (tr.283)
      - Average Field Width (tr.284)
      - Correlation (tr.284)
      - Expression Statistics (tr.285)
      - Multivariate Statistics (tr.288)
  - Đọc [PG14 tr.294–309](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=294): Table Access Methods (đến hết phần quét bảng)
    - Table Access Methods (tr.294)
      - Pluggable Storage Engines (tr.294)
      - Sequential Scans (tr.296)
      - Parallel Plans (tr.300)
      - Parallel Sequential Scans (tr.301)
      - Parallel Execution Limitations (tr.305)
- **DBS-17: Phương pháp truy cập chỉ mục và quét chỉ mục**
  - Đọc [PG14 tr.310–329](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=310): Table Access Methods còn lại; Index Access Methods
      - Parallel Execution Limitations (tr.305)
    - Index Access Methods (tr.313)
      - Indexes and Extensibility (tr.313)
      - Operator Classes and Families (tr.315)
      - Indexing Engine Interface (tr.322)
  - Đọc [PG14 tr.330–349](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=330): Index Scans
    - Index Scans (tr.330)
      - Regular Index Scans (tr.330)
      - Index-Only Scans (tr.337)
      - Bitmap Scans (tr.340)
      - Parallel Index Scans (tr.347)
      - Comparison of Various Access Methods (tr.348)

### 9.12 Phép nối, sắp xếp và chỉ mục băm ⬜

`dbs-phep-noi` · tuần 28 · ngày DBS-18, DBS-19

- **DBS-18: Phép nối: vòng lặp lồng và băm**
  - Đọc [PG14 tr.350–366](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=350): Nested Loop
    - Nested Loop (tr.350)
      - Join Types and Methods (tr.350)
      - Nested Loop Joins (tr.351)
  - Đọc [PG14 tr.367–386](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=367): Hashing
    - Hashing (tr.367)
      - Hash Joins (tr.367)
      - Distinct Values and Grouping (tr.384)
- **DBS-19: Sắp xếp, nối trộn, chỉ mục băm**
  - Đọc [PG14 tr.387–408](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=387): Sorting and Merging
    - Sorting and Merging (tr.387)
      - Merge Joins (tr.387)
      - Sorting (tr.392)
      - Distinct Values and Grouping (tr.403)
      - Comparison of Join Methods (tr.405)
  - Đọc [PG14 tr.411–420](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=411): Hash (index)
    - Hash (tr.411)
      - Overview (tr.411)
      - Page Layout (tr.412)
      - Operator Class (tr.417)
      - Properties (tr.418)

### 9.13 Chỉ mục B-tree của PostgreSQL ⬜

`dbs-btree-pg` · tuần 28 · ngày DBS-20

- **DBS-20: Chỉ mục B-tree của PostgreSQL**
  - Đọc [PG14 tr.421–443](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=421): B-tree (index)
    - B-tree (tr.421)
      - Overview (tr.421)
      - Search and Insertions (tr.422)
      - Page Layout (tr.426)
      - Operator Class (tr.432)
      - Properties (tr.441)

### 9.14 Dự án: CSDL nhỏ bằng Go ⬜

`dbs-du-an` · tuần 29 · ngày DBS-21, DBS-22

- **DBS-21: Dự án (1): CSDL nhỏ bằng Go — lưu trữ và phục hồi**
  - Đọc [DBI tr.82–99](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=82): Đọc lại: Ch.4 Implementing B-Trees (chọn phần bạn còn mơ hồ)
    - Chapter 4. Implementing B-Trees (tr.82)
      - Page Header (tr.82)
      - Binary Search (tr.88)
      - Propagating Splits and Merges (tr.89)
      - Rebalancing (tr.91)
      - Right-Only Appends (tr.92)
      - Compression (tr.94)
      - Vacuum and Maintenance (tr.95)
      - Summary (tr.97)
  - Đọc [DBI tr.109–114](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=109): Đọc lại: Recovery
      - Recovery (tr.109)
      - Concurrency Control (tr.114)
- **DBS-22: Dự án (2): giao dịch MVCC và bộ thực thi truy vấn nhỏ**
  - Đọc [PG14 tr.62–91](../sach/PostgreSQL%2014%20Internals%20%28Egor%20Rogov%29.pdf#page=62): Đọc lại: Pages and Tuples; Snapshots
    - Pages and Tuples (tr.62)
      - Page Structure (tr.62)
      - Row Version Layout (tr.64)
      - Operations on Tuples (tr.66)
      - Indexes (tr.74)
      - TOAST (tr.74)
      - Virtual Transactions (tr.75)
      - Subtransactions (tr.76)
    - Snapshots (tr.80)
      - What is a Snapshot? (tr.80)
      - Row Version Visibility (tr.81)
      - Snapshot Structure (tr.82)
      - Visibility of Transactions' Own Changes (tr.86)
      - Transaction Horizon (tr.87)
      - System Catalog Snapshots (tr.89)
      - Exporting Snapshots (tr.90)

## Chương 10. Hệ phân tán (DIS): 15 trang, 19 ngày

Hiểu và tự xây các nền của hệ phân tán: mô hình lỗi, đồng hồ, nhân bản, nhất quán, đồng thuận (Raft), phân vùng, giao dịch; kết thúc bằng một kho khoá-giá trị nhân bản chịu được cắt mạng.

### 10.1 Hệ phân tán: mục tiêu và kiến trúc ⬜

`dis-tong-quan` · tuần 25 · ngày DIS-1, DIS-2

- **DIS-1: Hệ phân tán là gì: mục tiêu và thách thức**
  - Đọc [DS tr.20–51](../sach/Distributed%20Systems%20Principles%20and%20Paradigms%202nd%20Ed%20%28Tanenbaum%2C%20van%20Steen%29.pdf#page=20): Ch.1: Introduction
- **DIS-2: Kiến trúc hệ phân tán**
  - Đọc [DS tr.52–87](../sach/Distributed%20Systems%20Principles%20and%20Paradigms%202nd%20Ed%20%28Tanenbaum%2C%20van%20Steen%29.pdf#page=52): Ch.2: Architectures

### 10.2 Mô hình hệ thống và truyền thông ⬜

`dis-truyen-thong` · tuần 25 · ngày DIS-3

- **DIS-3: Mô hình hệ thống; truyền thông giữa các tiến trình**
  - Đọc [DDIA tr.25–48](../sach/Designing%20Data-Intensive%20Applications%20%28Kleppmann%29.pdf#page=25): Ch.1: Reliable, Scalable, and Maintainable Applications
    - Chapter 1. Reliable, Scalable, and Maintainable Applications (tr.25)
      - Thinking About Data Systems (tr.26)
      - Reliability (tr.28)
      - Scalability (tr.32)
      - Maintainability (tr.40)
      - Summary (tr.44)
  - Đọc [DS tr.134–148](../sach/Distributed%20Systems%20Principles%20and%20Paradigms%202nd%20Ed%20%28Tanenbaum%2C%20van%20Steen%29.pdf#page=134): Ch.4: Communication (RPC mở đầu)

### 10.3 Lỗi từng phần, đồng hồ và độ tin cậy ⬜

`dis-loi-tung-phan` · tuần 26 · ngày DIS-4

- **DIS-4: Khó khăn thật của hệ phân tán: lỗi từng phần, đồng hồ, tin cậy**
  - Đọc [DDIA tr.295–330](../sach/Designing%20Data-Intensive%20Applications%20%28Kleppmann%29.pdf#page=295): Ch.8: The Trouble with Distributed Systems
    - Chapter 8. The Trouble with Distributed Systems (tr.295)
      - Faults and Partial Failures (tr.296)
      - Unreliable Networks (tr.299)
      - Unreliable Clocks (tr.309)
      - Knowledge, Truth, and Lies (tr.322)

### 10.4 Nhân bản lãnh đạo-đi theo ⬜

`dis-leader-follower` · tuần 26 · ngày DIS-5

- **DIS-5: Nhân bản (1): lãnh đạo-đi theo**
  - Đọc [DDIA tr.173–204](../sach/Designing%20Data-Intensive%20Applications%20%28Kleppmann%29.pdf#page=173): Ch.5: Replication (đến độ trễ nhân bản)
    - Chapter 5. Replication (tr.173)
      - Leaders and Followers (tr.174)
      - Problems with Replication Lag (tr.183)
      - Multi-Leader Replication (tr.190)
      - Leaderless Replication (tr.199)

### 10.5 Độ trễ nhân bản và mô hình nhất quán ⬜

`dis-do-tre-nhan-ban` · tuần 26 · ngày DIS-6

- **DIS-6: Nhân bản (2): độ trễ nhân bản và nhất quán đọc; mô hình nhất quán**
  - Đọc [DDIA tr.205–220](../sach/Designing%20Data-Intensive%20Applications%20%28Kleppmann%29.pdf#page=205): Ch.5: Problems with Replication Lag đến hết chương
      - Leaderless Replication (tr.199)
      - Summary (tr.214)
  - Đọc [DS tr.292–310](../sach/Distributed%20Systems%20Principles%20and%20Paradigms%202nd%20Ed%20%28Tanenbaum%2C%20van%20Steen%29.pdf#page=292): Ch.7: Consistency and Replication (mô hình nhất quán lấy dữ liệu làm trung tâm)

### 10.6 Giao thức nhất quán và quorum ⬜

`dis-quorum` · tuần 27 · ngày DIS-7

- **DIS-7: Nhân bản (3): quản lý bản sao và giao thức nhất quán; quorum**
  - Đọc [DS tr.311–339](../sach/Distributed%20Systems%20Principles%20and%20Paradigms%202nd%20Ed%20%28Tanenbaum%2C%20van%20Steen%29.pdf#page=311): Ch.7: Replica Management; Consistency Protocols (đến hết chương)
  - Đọc [DBI tr.236–245](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=236): Ch.11: Replication and Consistency (mở đầu)
    - Chapter 11. Replication and Consistency (tr.236)
      - Achieving Availability (tr.237)
      - Infamous CAP (tr.237)
      - Shared Memory (tr.240)
      - Ordering (tr.242)
      - Consistency Models (tr.243)

### 10.7 Đồng hồ logic ⬜

`dis-dong-ho-logic` · tuần 27 · ngày DIS-8

- **DIS-8: Thời gian và thứ tự: đồng hồ logic**
  - Đọc [DS tr.250–275](../sach/Distributed%20Systems%20Principles%20and%20Paradigms%202nd%20Ed%20%28Tanenbaum%2C%20van%20Steen%29.pdf#page=250): Ch.6: Synchronization (đồng hồ vật lý, Lamport, vector)
  - Đọc [DBI tr.216–225](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=216): Ch.9: Failure Detection
    - Chapter 9. Failure Detection (tr.216)
      - Heartbeats and Pings (tr.217)
      - Phi-Accural Failure Detector (tr.220)
      - Gossip and Failure Detection (tr.221)
      - Reversing Failure Detection Problem Statement (tr.222)
      - Summary (tr.223)

### 10.8 Loại trừ tương hỗ và bầu cử ⬜

`dis-bau-cu` · tuần 27 · ngày DIS-9

- **DIS-9: Loại trừ tương hỗ, bầu cử, và phát hiện lãnh đạo**
  - Đọc [DS tr.276–291](../sach/Distributed%20Systems%20Principles%20and%20Paradigms%202nd%20Ed%20%28Tanenbaum%2C%20van%20Steen%29.pdf#page=276): Ch.6: Mutual Exclusion; Election Algorithms
  - Đọc [DBI tr.226–235](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=226): Ch.10: Leader Election
    - Chapter 10. Leader Election (tr.226)
      - Bully Algorithm (tr.228)
      - Next-In-Line Failover (tr.229)
      - Candidate/Ordinary Optimization (tr.230)
      - Invitation Algorithm (tr.231)
      - Ring Algorithm (tr.232)
      - Summary (tr.233)

### 10.9 Tuyến tính hoá và thứ tự ⬜

`dis-tuyen-tinh-hoa` · tuần 28 · ngày DIS-10

- **DIS-10: Nhất quán và đồng thuận (1): tuyến tính hoá và thứ tự**
  - Đọc [DDIA tr.343–375](../sach/Designing%20Data-Intensive%20Applications%20%28Kleppmann%29.pdf#page=343): Ch.9: Consistency and Consensus (đến thứ tự và nhân quả)
    - Chapter 9. Consistency and Consensus (tr.343)
      - Consistency Guarantees (tr.344)
      - Linearizability (tr.346)
      - Ordering Guarantees (tr.361)
      - Distributed Transactions and Consensus (tr.374)

### 10.10 Giao dịch phân tán và đồng thuận ⬜

`dis-2pc-dong-thuan` · tuần 28 · ngày DIS-11

- **DIS-11: Nhất quán và đồng thuận (2): giao dịch phân tán và đồng thuận**
  - Đọc [DDIA tr.376–406](../sach/Designing%20Data-Intensive%20Applications%20%28Kleppmann%29.pdf#page=376): Ch.9: Distributed Transactions and Consensus
      - Distributed Transactions and Consensus (tr.374)
      - Summary (tr.395)

### 10.11 Raft: bầu cử và nhân bản nhật ký ⬜

`dis-raft` · tuần 28 · ngày DIS-12, DIS-13, DIS-14

- **DIS-12: Raft: đọc bài báo gốc**
  - Đọc WEB: Raft paper: In Search of an Understandable Consensus Algorithm (đọc toàn bài, trọng tâm mục 5 và Figure 2)
  - Đọc [DBI tr.300–315](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=300): Ch.14: Consensus (đầu chương)
    - Chapter 14. Consensus (tr.300)
      - Broadcast (tr.301)
      - Atomic Broadcast (tr.302)
      - Paxos (tr.306)
- **DIS-13: Cài Raft (1): bầu cử lãnh đạo**
  - Đọc [DSGO tr.146–174](../sach/Distributed%20Services%20with%20Go%20%28Travis%20Jeffery%29.pdf#page=146): Ch.8: Coordinate Your Services with Consensus
    - 8. Coordinate Your Services with Consensus (tr.146)
      - What Is Raft and How Does It Work? (tr.146)
      - Implement Raft in Our Service (tr.149)
      - Multiplex to Run Multiple Services on One Port (tr.168)
      - What You Learned (tr.174)
- **DIS-14: Cài Raft (2): nhân bản nhật ký và an toàn**
  - Đọc [DBI tr.316–333](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=316): Ch.14: Consensus (Paxos, Raft, an toàn)
      - Paxos (tr.306)
      - Raft (tr.321)
      - Byzantine Consensus (tr.326)
      - Summary (tr.330)

### 10.12 Chịu lỗi, truyền nhóm và khôi phục ⬜

`dis-chiu-loi` · tuần 29 · ngày DIS-15

- **DIS-15: Chịu lỗi: tiến trình, truyền nhóm tin cậy, cam kết, khôi phục**
  - Đọc [DS tr.340–375](../sach/Distributed%20Systems%20Principles%20and%20Paradigms%202nd%20Ed%20%28Tanenbaum%2C%20van%20Steen%29.pdf#page=340): Ch.8: Fault Tolerance (đến cam kết phân tán)

### 10.13 Phân vùng và anti-entropy ⬜

`dis-sharding` · tuần 29 · ngày DIS-16

- **DIS-16: Phân vùng (sharding) và đồng bộ lại (anti-entropy)**
  - Đọc [DDIA tr.221–242](../sach/Designing%20Data-Intensive%20Applications%20%28Kleppmann%29.pdf#page=221): Ch.6: Partitioning
    - Chapter 6. Partitioning (tr.221)
      - Partitioning and Replication (tr.222)
      - Partitioning of Key-Value Data (tr.223)
      - Partitioning and Secondary Indexes (tr.228)
      - Rebalancing Partitions (tr.231)
      - Request Routing (tr.236)
      - Summary (tr.238)
  - Đọc [DBI tr.264–277](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=264): Ch.12: Anti-Entropy and Dissemination (đến Merkle tree)
    - Chapter 12. Anti-Entropy and Dissemination (tr.264)
      - Read Repair (tr.266)
      - Digest Reads (tr.267)
      - Hinted Handoff (tr.267)
      - Merkle Trees (tr.268)
      - Bitmap Version Vectors (tr.269)
      - Gossip Dissemination (tr.271)
      - Summary (tr.276)

### 10.14 Nhất quán cuối cùng và CRDT ⬜

`dis-crdt` · tuần 30 · ngày DIS-17

- **DIS-17: Giao dịch phân tán; nhất quán cuối cùng, nhất quán điều chỉnh được, CRDT**
  - Đọc [DBI tr.278–299](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=278): Ch.13: Distributed Transactions
    - Chapter 13. Distributed Transactions (tr.278)
      - Making Operations Appear Atomic (tr.279)
      - Two-Phase Commit (tr.280)
      - Three-Phase Commit (tr.285)
      - Distributed Transactions with Calvin (tr.287)
      - Distributed Transactions with Spanner (tr.289)
      - Database Partitioning (tr.291)
      - Distributed Transactions with Percolator (tr.293)
      - Coordination Avoidance (tr.296)
      - Summary (tr.298)
  - Đọc [DBI tr.246–263](../sach/Database%20Internals%20-%20A%20Deep%20Dive%20%28Alex%20Petrov%29.pdf#page=246): Ch.11: Eventual Consistency; Tunable Consistency; Witness Replicas; CRDTs
      - Consistency Models (tr.243)
      - Session Models (tr.254)
      - Eventual Consistency (tr.255)
      - Tunable Consistency (tr.256)
      - Witness Replicas (tr.257)
      - Strong Eventual Consistency and CRDTs (tr.259)
      - Summary (tr.261)

### 10.15 Dự án: KV nhân bản chịu cắt mạng ⬜

`dis-du-an` · tuần 30 · ngày DIS-18, DIS-19

- **DIS-18: Mã thật: nhật ký, quan sát và dịch vụ phân tán trong Go**
  - Đọc [DSGO tr.34–63](../sach/Distributed%20Services%20with%20Go%20%28Travis%20Jeffery%29.pdf#page=34): Ch.3: Write a Log Package
    - 3. Write a Log Package (tr.34)
      - The Log Is a Powerful Tool (tr.34)
      - How Logs Work (tr.36)
      - Build a Log (tr.37)
      - What You Learned (tr.62)
    - Part II—Network (tr.63)
  - Đọc [DSGO tr.107–118](../sach/Distributed%20Services%20with%20Go%20%28Travis%20Jeffery%29.pdf#page=107): Ch.6: Observe Your Systems
    - 6. Observe Your Systems (tr.107)
      - Three Types of Telemetry Data (tr.107)
      - Make Your Service Observable (tr.111)
      - What You Learned (tr.117)
    - Part III—Distribute (tr.118)
- **DIS-19: Tổng kết môn: KV nhân bản chịu được cắt mạng, chạy trên Kubernetes**
  - Đọc [DSGO tr.175–194](../sach/Distributed%20Services%20with%20Go%20%28Travis%20Jeffery%29.pdf#page=175): Ch.9: Discover Servers and Load Balance from the Client
    - 9. Discover Servers and Load Balance from the Client (tr.175)
      - Three Load-Balancing Strategies (tr.175)
      - Load Balance on the Client in gRPC (tr.176)
      - Make Servers Discoverable (tr.178)
      - Resolve the Servers (tr.181)
      - Route and Balance Requests with Pickers (tr.187)
      - Test Discovery and Balancing End-to-End (tr.192)
      - What You Learned (tr.193)
    - Part IV—Deploy (tr.194)

## Chương 11. Kiến trúc microservice và tích hợp (MSA): 17 trang, 31 ngày

Thiết kế và vận hành một hệ nhiều dịch vụ: ngôn ngữ mẫu tích hợp bằng thông điệp (kênh, định tuyến, điểm cuối), Kafka từ producer/consumer tới nội bộ, độ tin cậy và exactly-once; phân rã dịch vụ, giao tiếp, saga, event sourcing, CQRS, API gateway; đường ống triển khai liên tục; quan sát hệ thống bằng sự kiện có cấu trúc, OpenTelemetry và SLO.

### 11.1 Bài toán tích hợp và hệ thống nhắn tin ⬜

`msa-tich-hop` · tuần 31 · ngày MSA-1, MSA-2

- **MSA-1: Bài toán tích hợp và ngôn ngữ mẫu**
  - Đọc [EIP tr.31–62](../sach/Enterprise%20Integration%20Patterns%20%28Hohpe%2C%20Woolf%29.pdf#page=31): Ch.1: Solving Integration Problems using Patterns
    - 1 Solving Integration Problems using Patterns (tr.31)
    - The Need for Integration (tr.31)
    - Integration Challenges (tr.32)
    - How Integration Patterns Can Help (tr.33)
    - The Wide World of Integration (tr.34)
    - Loose Coupling (tr.37)
    - 1 Minute EAI (tr.39)
    - A Loosely Coupled Integration Solution (tr.42)
    - Widget- Gadget Corp -- An Example (tr.44)
    - Summary (tr.61)
- **MSA-2: Bốn kiểu tích hợp và hệ thống nhắn tin**
  - Đọc [EIP tr.63–74](../sach/Enterprise%20Integration%20Patterns%20%28Hohpe%2C%20Woolf%29.pdf#page=63): Ch.2: Integration Styles
    - 2 Integration Styles (tr.63)
    - Introduction (tr.63)
    - Application Integration Criteria (tr.63)
    - Application Integration Options (tr.64)
    - File Transfer (tr.65)
    - Shared Database (tr.68)
    - Remote Procedure Invocation (tr.70)
    - Messaging (tr.72)
  - Đọc [EIP tr.75–107](../sach/Enterprise%20Integration%20Patterns%20%28Hohpe%2C%20Woolf%29.pdf#page=75): Ch.3: Messaging Systems
    - 3 Messaging Systems (tr.75)
    - Introduction (tr.75)
    - Message Channel (tr.76)
    - Message (tr.81)
    - Pipes and Filters (tr.84)
    - Message Router (tr.91)
    - Message Translator (tr.96)
    - Message Endpoint (tr.105)

### 11.2 Kênh và thông điệp ⬜

`msa-kenh-thong-diep` · tuần 31 · ngày MSA-3, MSA-4

- **MSA-3: Kênh thông điệp**
  - Đọc [EIP tr.108–139](../sach/Enterprise%20Integration%20Patterns%20%28Hohpe%2C%20Woolf%29.pdf#page=108): Ch.4: Messaging Channels
    - 4 Messaging Channels (tr.108)
    - Introduction (tr.108)
    - Point- to- Point Channel (tr.111)
    - Publish- Subscribe Channel (tr.113)
    - Datatype Channel (tr.116)
    - Invalid Message Channel (tr.119)
    - Dead Letter Channel (tr.122)
    - Guaranteed Delivery (tr.124)
    - Channel Adapter (tr.128)
    - Messaging Bridge (tr.132)
    - Message Bus (tr.135)
- **MSA-4: Dựng thông điệp**
  - Đọc [EIP tr.140–168](../sach/Enterprise%20Integration%20Patterns%20%28Hohpe%2C%20Woolf%29.pdf#page=140): Ch.5: Message Construction
    - 5 Message Construction (tr.140)
    - Introduction (tr.140)
    - Command Message (tr.141)
    - Document Message (tr.143)
    - Event Message (tr.145)
    - Request- Reply (tr.147)
    - Return Address (tr.151)
    - Correlation Identifier (tr.154)
    - Message Sequence (tr.159)
    - Message Expiration (tr.164)
    - Format Indicator (tr.167)

### 11.3 Định tuyến thông điệp ⬜

`msa-dinh-tuyen` · tuần 32 · ngày MSA-5, MSA-6

- **MSA-5: Định tuyến thông điệp (1)**
  - Đọc [EIP tr.208–241](../sach/Enterprise%20Integration%20Patterns%20%28Hohpe%2C%20Woolf%29.pdf#page=208): Ch.7: Message Routing (Content-Based Router → Splitter)
    - 7 Message Routing (tr.208)
    - Introduction (tr.208)
    - Content- Based Router (tr.211)
    - Message Filter (tr.217)
    - Dynamic Router (tr.221)
    - Recipient List (tr.226)
    - Splitter (tr.234)
- **MSA-6: Định tuyến thông điệp (2): gom, sắp lại, quản lý tiến trình**
  - Đọc [EIP tr.242–290](../sach/Enterprise%20Integration%20Patterns%20%28Hohpe%2C%20Woolf%29.pdf#page=242): Ch.7: Message Routing (Aggregator → Message Broker)
    - Aggregator (tr.242)
    - Resequencer (tr.255)
    - Composed Message Processor (tr.265)
    - Scatter- Gather (tr.267)
    - Routing Slip (tr.270)
    - Process Manager (tr.278)
    - Message Broker (tr.286)

### 11.4 Điểm cuối nhắn tin ⬜

`msa-diem-cuoi` · tuần 33 · ngày MSA-7

- **MSA-7: Điểm cuối nhắn tin**
  - Đọc [EIP tr.431–475](../sach/Enterprise%20Integration%20Patterns%20%28Hohpe%2C%20Woolf%29.pdf#page=431): Ch.10: Messaging Endpoints (Transactional Client → Service Activator)
    - Transactional Client (tr.431)
    - Polling Consumer (tr.439)
    - Event- Driven Consumer (tr.442)
    - Competing Consumers (tr.446)
    - Message Dispatcher (tr.451)
    - Selective Consumer (tr.457)
    - Durable Subscriber (tr.464)
    - Idempotent Receiver (tr.469)
    - Service Activator (tr.472)

### 11.5 Kafka: kiến trúc và bên trong ⬜

`msa-kafka-kien-truc` · tuần 33 · ngày MSA-8, MSA-12

- **MSA-8: Kafka: khái niệm và kiến trúc**
  - Đọc [KAFKA tr.22–47](../sach/Kafka%20The%20Definitive%20Guide%202nd%20Ed%20%28Shapira%2C%20Palino%2C%20Sivaram%2C%20Petty%29.pdf#page=22): Ch.1: Meet Kafka
    - 1. Meet Kafka (tr.22)
    - Publish/Subscribe Messaging (tr.22)
      - How It Starts (tr.23)
      - Individual Queue Systems (tr.25)
    - Enter Kafka (tr.26)
      - Messages and Batches (tr.27)
      - Schemas (tr.28)
      - Topics and Partitions (tr.29)
      - Producers and Consumers (tr.30)
      - Brokers and Clusters (tr.32)
      - Multiple Clusters (tr.34)
    - Why Kafka? (tr.35)
      - Multiple Producers (tr.35)
      - Multiple Consumers (tr.36)
      - Disk-Based Retention (tr.36)
      - Scalable (tr.37)
    - … và 11 mục nữa trong mục lục
- **MSA-12: Kafka bên trong**
  - Đọc [KAFKA tr.221–262](../sach/Kafka%20The%20Definitive%20Guide%202nd%20Ed%20%28Shapira%2C%20Palino%2C%20Sivaram%2C%20Petty%29.pdf#page=221): Ch.6: Kafka Internals
    - 6. Kafka Internals (tr.221)
    - Cluster Membership (tr.221)
    - The Controller (tr.222)
      - KRaft: Kafka’s New Raft-Based Controller (tr.225)
    - Replication (tr.228)
    - Request Processing (tr.232)
      - Produce Requests (tr.237)
      - Fetch Requests (tr.238)
      - Other Requests (tr.241)
    - Physical Storage (tr.244)
      - Tiered Storage (tr.245)
      - Partition Allocation (tr.247)
      - File Management (tr.250)
      - File Format (tr.251)
      - Indexes (tr.254)
      - Compaction (tr.255)
    - … và 4 mục nữa trong mục lục

### 11.6 Kafka producer ⬜

`msa-kafka-producer` · tuần 33 · ngày MSA-9

- **MSA-9: Kafka producer**
  - Đọc [KAFKA tr.91–134](../sach/Kafka%20The%20Definitive%20Guide%202nd%20Ed%20%28Shapira%2C%20Palino%2C%20Sivaram%2C%20Petty%29.pdf#page=91): Ch.3: Kafka Producers: Writing Messages to Kafka
    - 3. Kafka Producers: Writing Messages to Kafka (tr.91)
    - Producer Overview (tr.92)
    - Constructing a Kafka Producer (tr.95)
    - Sending a Message to Kafka (tr.98)
      - Sending a Message Synchronously (tr.99)
      - Sending a Message Asynchronously (tr.101)
    - Configuring Producers (tr.102)
      - client.id (tr.103)
      - acks (tr.103)
      - Message Delivery Time (tr.105)
      - linger.ms (tr.109)
      - buffer.memory (tr.109)
      - compression.type (tr.110)
      - batch.size (tr.110)
      - max.in.flight.requests.per.connection (tr.110)
      - max.request.size (tr.111)
    - … và 11 mục nữa trong mục lục

### 11.7 Kafka consumer và commit offset ⬜

`msa-kafka-consumer` · tuần 34 · ngày MSA-10, MSA-11

- **MSA-10: Kafka consumer (1): group, poll loop, cấu hình**
  - Đọc [KAFKA tr.135–162](../sach/Kafka%20The%20Definitive%20Guide%202nd%20Ed%20%28Shapira%2C%20Palino%2C%20Sivaram%2C%20Petty%29.pdf#page=135): Ch.4: Kafka Consumers (khái niệm → cấu hình)
    - 4. Kafka Consumers: Reading Data from Kafka (tr.135)
    - Kafka Consumer Concepts (tr.135)
      - Consumers and Consumer Groups (tr.135)
      - Consumer Groups and Partition Rebalance (tr.143)
      - Static Group Membership (tr.146)
    - Creating a Kafka Consumer (tr.148)
    - Subscribing to Topics (tr.149)
    - The Poll Loop (tr.150)
      - Thread Safety (tr.152)
    - Configuring Consumers (tr.153)
      - fetch.min.bytes (tr.154)
      - fetch.max.wait.ms (tr.154)
      - fetch.max.bytes (tr.155)
      - max.poll.records (tr.155)
      - max.partition.fetch.bytes (tr.155)
      - session.timeout.ms and heartbeat.interval.ms (tr.156)
    - … và 11 mục nữa trong mục lục
- **MSA-11: Kafka consumer (2): commit offset**
  - Đọc [KAFKA tr.163–188](../sach/Kafka%20The%20Definitive%20Guide%202nd%20Ed%20%28Shapira%2C%20Palino%2C%20Sivaram%2C%20Petty%29.pdf#page=163): Ch.4: Commits and Offsets → hết chương
    - Commits and Offsets (tr.163)
      - Automatic Commit (tr.165)
      - Commit Current Offset (tr.166)
      - Asynchronous Commit (tr.168)
      - Combining Synchronous and Asynchronous Commits (tr.170)
      - Committing a Specified Offset (tr.171)
    - Rebalance Listeners (tr.173)
    - Consuming Records with Specific Offsets (tr.177)
    - But How Do We Exit? (tr.178)
    - Deserializers (tr.180)
      - Custom Deserializers (tr.182)
      - Using Avro Deserialization with Kafka Consumer (tr.184)
    - Standalone Consumer: Why and How to Use a Consumer Without a Group (tr.186)
    - Summary (tr.187)

### 11.8 Giao nhận tin cậy và exactly-once ⬜

`msa-kafka-tin-cay` · tuần 35 · ngày MSA-13, MSA-14

- **MSA-13: Giao nhận dữ liệu tin cậy**
  - Đọc [KAFKA tr.263–294](../sach/Kafka%20The%20Definitive%20Guide%202nd%20Ed%20%28Shapira%2C%20Palino%2C%20Sivaram%2C%20Petty%29.pdf#page=263): Ch.7: Reliable Data Delivery
    - 7. Reliable Data Delivery (tr.263)
    - Reliability Guarantees (tr.264)
    - Replication (tr.265)
    - Broker Configuration (tr.268)
      - Replication Factor (tr.268)
      - Unclean Leader Election (tr.271)
      - Minimum In-Sync Replicas (tr.273)
      - Keeping Replicas In Sync (tr.274)
      - Persisting to Disk (tr.275)
    - Using Producers in a Reliable System (tr.276)
      - Send Acknowledgments (tr.278)
      - Configuring Producer Retries (tr.279)
      - Additional Error Handling (tr.280)
    - Using Consumers in a Reliable System (tr.281)
      - Important Consumer Configuration Properties for Reliable Processing (tr.283)
      - Explicitly Committing Offsets in Consumers (tr.285)
    - … và 5 mục nữa trong mục lục
- **MSA-14: Exactly-once trong Kafka**
  - Đọc [KAFKA tr.295–326](../sach/Kafka%20The%20Definitive%20Guide%202nd%20Ed%20%28Shapira%2C%20Palino%2C%20Sivaram%2C%20Petty%29.pdf#page=295): Ch.8: Exactly-Once Semantics
    - 8. Exactly-Once Semantics (tr.295)
    - Idempotent Producer (tr.296)
      - How Does the Idempotent Producer Work? (tr.297)
      - Limitations of the Idempotent Producer (tr.300)
      - How Do I Use the Kafka Idempotent Producer? (tr.301)
    - Transactions (tr.302)
      - Transactions Use Cases (tr.303)
      - What Problems Do Transactions Solve? (tr.304)
      - How Do Transactions Guarantee Exactly-Once? (tr.306)
      - What Problems Aren’t Solved by Transactions? (tr.310)
      - How Do I Use Transactions? (tr.314)
      - Transactional IDs and Fencing (tr.318)
      - How Transactions Work (tr.320)
    - Performance of Transactions (tr.324)
    - Summary (tr.325)

### 11.9 Vì sao microservice và cách phân rã ⬜

`msa-phan-ra` · tuần 35 · ngày MSA-15, MSA-16

- **MSA-15: Vì sao microservice: thoát khỏi monolith**
  - Đọc [MSP tr.31–62](../sach/Microservices%20Patterns%20%28Chris%20Richardson%29.pdf#page=31): Ch.1: Escaping monolithic hell
    - 1 Escaping monolithic hell (tr.31)
    - 1.1 The slow march toward monolithic hell (tr.32)
      - 1.1.1 The architecture of the FTGO application (tr.33)
      - 1.1.2 The benefits of the monolithic architecture (tr.34)
      - 1.1.3 Living in monolithic hell (tr.34)
    - 1.2 Why this book is relevant to you (tr.37)
    - 1.3 What you?ll learn in this book (tr.37)
    - 1.4 Microservice architecture to the rescue (tr.38)
      - 1.4.1 Scale cube and microservices (tr.38)
      - 1.4.2 Microservices as a form of modularity (tr.41)
      - 1.4.3 Each service has its own database (tr.42)
      - 1.4.4 The FTGO microservice architecture (tr.42)
      - 1.4.5 Comparing the microservice architecture and SOA (tr.43)
    - 1.5 Benefits and drawbacks of the microservice architecture (tr.44)
      - 1.5.1 Benefits of the microservice architecture (tr.44)
      - 1.5.2 Drawbacks of the microservice architecture (tr.47)
    - … và 9 mục nữa trong mục lục
- **MSA-16: Phân rã dịch vụ**
  - Đọc [MSP tr.63–94](../sach/Microservices%20Patterns%20%28Chris%20Richardson%29.pdf#page=63): Ch.2: Decomposition strategies
    - 2 Decomposition strategies (tr.63)
    - 2.1 What is the microservice architecture exactly? (tr.64)
      - 2.1.1 What is software architecture and why does it matter? (tr.64)
      - 2.1.2 Overview of architectural styles (tr.67)
      - 2.1.3 The microservice architecture is an architectural style (tr.70)
    - 2.2 Defining an application?s microservice architecture (tr.74)
      - 2.2.1 Identifying the system operations (tr.75)
      - 2.2.2 Defining services by applying the Decompose by business capability pattern (tr.81)
      - 2.2.3 Defining services by applying the Decompose by sub-domain pattern (tr.84)
      - 2.2.4 Decomposition guidelines (tr.86)
      - 2.2.5 Obstacles to decomposing an application into services (tr.87)
      - 2.2.6 Defining service APIs (tr.91)
    - Summary (tr.94)

### 11.10 Giao tiếp giữa các dịch vụ ⬜

`msa-giao-tiep` · tuần 36 · ngày MSA-17

- **MSA-17: Giao tiếp giữa các dịch vụ**
  - Đọc [MSP tr.95–139](../sach/Microservices%20Patterns%20%28Chris%20Richardson%29.pdf#page=95): Ch.3: Interprocess communication in a microservice architecture
    - 3 Interprocess communication in a microservice architecture (tr.95)
    - 3.1 Overview of interprocess communication in a microservice architecture (tr.96)
      - 3.1.1 Interaction styles (tr.97)
      - 3.1.2 Defining APIs in a microservice architecture (tr.98)
      - 3.1.3 Evolving APIs (tr.99)
      - 3.1.4 Message formats (tr.101)
    - 3.2 Communicating using the synchronous Remote procedure invocation pattern (tr.102)
      - 3.2.1 Using REST (tr.103)
      - 3.2.2 Using gRPC (tr.106)
      - 3.2.3 Handling partial failure using the Circuit breaker pattern (tr.107)
      - 3.2.4 Using service discovery (tr.110)
    - 3.3 Communicating using the Asynchronous messaging pattern (tr.115)
      - 3.3.1 Overview of messaging (tr.116)
      - 3.3.2 Implementing the interaction styles using messaging (tr.117)
      - 3.3.3 Creating an API specification for a messaging-based service API (tr.119)
      - 3.3.4 Using a message broker (tr.120)
    - … và 8 mục nữa trong mục lục

### 11.11 Saga ⬜

`msa-saga` · tuần 36 · ngày MSA-18

- **MSA-18: Saga: giao dịch xuyên dịch vụ**
  - Đọc [MSP tr.140–175](../sach/Microservices%20Patterns%20%28Chris%20Richardson%29.pdf#page=140): Ch.4: Managing transactions with sagas
    - 4 Managing transactions with sagas (tr.140)
    - 4.1 Transaction management in a microservice architecture (tr.141)
      - 4.1.1 The need for distributed transactions in a microservice architecture (tr.142)
      - 4.1.2 The trouble with distributed transactions (tr.142)
      - 4.1.3 Using the Saga pattern to maintain data consistency (tr.144)
    - 4.2 Coordinating sagas (tr.147)
      - 4.2.1 Choreography-based sagas (tr.148)
      - 4.2.2 Orchestration-based sagas (tr.151)
    - 4.3 Handling the lack of isolation (tr.156)
      - 4.3.1 Overview of anomalies (tr.157)
      - 4.3.2 Countermeasures for handling the lack of isolation (tr.158)
    - 4.4 The design of the Order Service and the Create Order Saga (tr.162)
      - 4.4.1 The OrderService class (tr.163)
      - 4.4.2 The implementation of the Create Order Saga (tr.165)
      - 4.4.3 The OrderCommandHandlers class (tr.172)
      - 4.4.4 The OrderServiceConfiguration class (tr.173)
    - … và 1 mục nữa trong mục lục

### 11.12 Aggregate và event sourcing ⬜

`msa-event-sourcing` · tuần 37 · ngày MSA-19, MSA-20

- **MSA-19: Logic nghiệp vụ: aggregate và sự kiện miền**
  - Đọc [MSP tr.176–212](../sach/Microservices%20Patterns%20%28Chris%20Richardson%29.pdf#page=176): Ch.5: Designing business logic in a microservice architecture
    - 5 Designing business logic in a microservice architecture (tr.176)
    - 5.1 Business logic organization patterns (tr.177)
      - 5.1.1 Designing business logic using the Transaction script pattern (tr.179)
      - 5.1.2 Designing business logic using the Domain model pattern (tr.180)
      - 5.1.3 About Domain-driven design (tr.181)
    - 5.2 Designing a domain model using the DDD aggregate pattern (tr.182)
      - 5.2.1 The problem with fuzzy boundaries (tr.183)
      - 5.2.2 Aggregates have explicit boundaries (tr.184)
      - 5.2.3 Aggregate rules (tr.185)
      - 5.2.4 Aggregate granularity (tr.188)
      - 5.2.5 Designing business logic with aggregates (tr.189)
    - 5.3 Publishing domain events (tr.190)
      - 5.3.1 Why publish change events? (tr.190)
      - 5.3.2 What is a domain event? (tr.191)
      - 5.3.3 Event enrichment (tr.191)
      - 5.3.4 Identifying domain events (tr.192)
    - … và 8 mục nữa trong mục lục
- **MSA-20: Event sourcing**
  - Đọc [MSP tr.213–249](../sach/Microservices%20Patterns%20%28Chris%20Richardson%29.pdf#page=213): Ch.6: Developing business logic with event sourcing
    - 6 Developing business logic with event sourcing (tr.213)
    - 6.1 Developing business logic using event sourcing (tr.214)
      - 6.1.1 The trouble with traditional persistence (tr.215)
      - 6.1.2 Overview of event sourcing (tr.216)
      - 6.1.3 Handling concurrent updates using optimistic locking (tr.223)
      - 6.1.4 Event sourcing and publishing events (tr.224)
      - 6.1.5 Using snapshots to improve performance (tr.225)
      - 6.1.6 Idempotent message processing (tr.227)
      - 6.1.7 Evolving domain events (tr.228)
      - 6.1.8 Benefits of event sourcing (tr.229)
      - 6.1.9 Drawbacks of event sourcing (tr.230)
    - 6.2 Implementing an event store (tr.232)
      - 6.2.1 How the Eventuate Local event store works (tr.233)
      - 6.2.2 The Eventuate client framework for Java (tr.235)
    - 6.3 Using sagas and event sourcing together (tr.239)
      - 6.3.1 Implementing choreography-based sagas using event sourcing (tr.240)
    - … và 4 mục nữa trong mục lục

### 11.13 CQRS, API composition và API gateway ⬜

`msa-cqrs-gateway` · tuần 37 · ngày MSA-21, MSA-22

- **MSA-21: Truy vấn trong microservice: API composition và CQRS**
  - Đọc [MSP tr.250–282](../sach/Microservices%20Patterns%20%28Chris%20Richardson%29.pdf#page=250): Ch.7: Implementing queries in a microservice architecture
    - 7 Implementing queries in a microservice architecture (tr.250)
    - 7.1 Querying using the API composition pattern (tr.251)
      - 7.1.1 The findOrder() query operation (tr.251)
      - 7.1.2 Overview of the API composition pattern (tr.252)
      - 7.1.3 Implementing the findOrder() query operation using the API composition pattern (tr.254)
      - 7.1.4 API composition design issues (tr.255)
      - 7.1.5 The benefits and drawbacks of the API composition pattern (tr.257)
    - 7.2 Using the CQRS pattern (tr.258)
      - 7.2.1 Motivations for using CQRS (tr.259)
      - 7.2.2 Overview of CQRS (tr.262)
      - 7.2.3 The benefits of CQRS (tr.265)
      - 7.2.4 The drawbacks of CQRS (tr.266)
    - 7.3 Designing CQRS views (tr.266)
      - 7.3.1 Choosing a view datastore (tr.267)
      - 7.3.2 Data access module design (tr.269)
      - 7.3.3 Adding and updating CQRS views (tr.271)
    - … và 5 mục nữa trong mục lục
- **MSA-22: API bên ngoài: API gateway và BFF**
  - Đọc [MSP tr.283–321](../sach/Microservices%20Patterns%20%28Chris%20Richardson%29.pdf#page=283): Ch.8: External API patterns
    - 8 External API patterns (tr.283)
    - 8.1 External API design issues (tr.284)
      - 8.1.1 API design issues for the FTGO mobile client (tr.285)
      - 8.1.2 API design issues for other kinds of clients (tr.288)
    - 8.2 The API gateway pattern (tr.289)
      - 8.2.1 Overview of the API gateway pattern (tr.289)
      - 8.2.2 Benefits and drawbacks of an API gateway (tr.297)
      - 8.2.3 Netflix as an example of an API gateway (tr.297)
      - 8.2.4 API gateway design issues (tr.298)
    - 8.3 Implementing an API gateway (tr.301)
      - 8.3.1 Using an off-the-shelf API gateway product/service (tr.301)
      - 8.3.2 Developing your own API gateway (tr.303)
      - 8.3.3 Implementing an API gateway using GraphQL (tr.309)
    - Summary (tr.321)

### 11.14 Giao phần mềm và tích hợp liên tục ⬜

`msa-giao-phan-mem` · tuần 38 · ngày MSA-23, MSA-24

- **MSA-23: Vấn đề giao phần mềm**
  - Đọc [CD tr.37–64](../sach/Continuous%20Delivery%20%28Humble%2C%20Farley%29.pdf#page=37): Ch.1: The Problem of Delivering Software
    - Chapter 1: The Problem of Delivering Software (tr.37)
      - Introduction (tr.37)
      - Some Common Release Antipatterns (tr.38)
      - How Do We Achieve Our Goal? (tr.45)
      - What Are the Benefits? (tr.51)
      - The Release Candidate (tr.56)
      - Principles of Software Delivery (tr.58)
      - Summary (tr.63)
- **MSA-24: Quản lý cấu hình và tích hợp liên tục**
  - Đọc [CD tr.65–88](../sach/Continuous%20Delivery%20%28Humble%2C%20Farley%29.pdf#page=65): Ch.2: Configuration Management
    - Chapter 2: Configuration Management (tr.65)
      - Introduction (tr.65)
      - Using Version Control (tr.66)
      - Managing Dependencies (tr.72)
      - Managing Software Configuration (tr.73)
      - Managing Your Environments (tr.83)
      - Summary (tr.88)
  - Đọc [CD tr.89–116](../sach/Continuous%20Delivery%20%28Humble%2C%20Farley%29.pdf#page=89): Ch.3: Continuous Integration
    - Chapter 3: Continuous Integration (tr.89)
      - Introduction (tr.89)
      - Implementing Continuous Integration (tr.90)
      - Prerequisites for Continuous Integration (tr.93)
      - Using Continuous Integration Software (tr.97)
      - Essential Practices (tr.100)
      - Suggested Practices (tr.105)
      - Distributed Teams (tr.109)
      - Distributed Version Control Systems (tr.113)
      - Summary (tr.116)

### 11.15 Kiểm thử, đường ống triển khai và phát hành ⬜

`msa-duong-ong` · tuần 38 · ngày MSA-25, MSA-26

- **MSA-25: Chiến lược kiểm thử và đường ống triển khai**
  - Đọc [CD tr.117–156](../sach/Continuous%20Delivery%20%28Humble%2C%20Farley%29.pdf#page=117): Ch.4: Implementing a Testing Strategy; Ch.5: Anatomy of the Deployment Pipeline (đầu chương)
    - Chapter 4: Implementing a Testing Strategy (tr.117)
      - Introduction (tr.117)
      - Types of Tests (tr.118)
      - Real-Life Situations and Strategies (tr.126)
      - Process (tr.133)
      - Summary (tr.135)
    - Part II: The Deployment Pipeline (tr.137)
    - Chapter 5: Anatomy of the Deployment Pipeline (tr.139)
      - Introduction (tr.139)
      - What Is a Deployment Pipeline? (tr.140)
      - Deployment Pipeline Practices (tr.147)
      - The Commit Stage (tr.154)
      - The Automated Acceptance Test Gate (tr.156)
- **MSA-26: Đường ống hoàn chỉnh; triển khai và phát hành**
  - Đọc [CD tr.157–176](../sach/Continuous%20Delivery%20%28Humble%2C%20Farley%29.pdf#page=157): Ch.5: Anatomy of the Deployment Pipeline (phần còn lại)
      - The Automated Acceptance Test Gate (tr.156)
      - Subsequent Test Stages (tr.160)
      - Preparing to Release (tr.162)
      - Implementing a Deployment Pipeline (tr.167)
      - Metrics (tr.171)
      - Summary (tr.174)
  - Đọc [CD tr.283–308](../sach/Continuous%20Delivery%20%28Humble%2C%20Farley%29.pdf#page=283): Ch.10: Deploying and Releasing Applications
    - Chapter 10: Deploying and Releasing Applications (tr.283)
      - Introduction (tr.283)
      - Creating a Release Strategy (tr.284)
      - Deploying and Promoting Your Application (tr.287)
      - Rolling Back Deployments and Zero-Downtime Releases (tr.293)
      - Emergency Fixes (tr.299)
      - Continuous Deployment (tr.300)
      - Tips and Tricks (tr.304)
      - Summary (tr.307)

### 11.16 Observability, sự kiện có cấu trúc, OpenTelemetry ⬜

`msa-observability` · tuần 39 · ngày MSA-27, MSA-28, MSA-29

- **MSA-27: Observability là gì; kiểm chứng ý định trong production**
  - Đọc [OBS tr.39–74](../sach/Observability%20Engineering%202nd%20Ed%20%28Majors%2C%20Fong-Jones%2C%20Miranda%29.pdf#page=39): Ch.1: What Is Observability?; Ch.2: How Code Crosses Over
    - Chapter 1. What Is Observability? (tr.39)
      - The Origins of Observability (tr.40)
      - Applying Observability to Software Systems (tr.40)
      - How Observable Is Your Software? (tr.43)
      - Two Competing Models for Telemetry: Three Pillars Versus Unified Data (tr.45)
      - Observability Is the Validation of Developer Intent (tr.52)
      - The Agentic Incursion Has Just Begun (tr.52)
      - Guardrails Are Having a Moment (tr.53)
      - Conclusion (tr.54)
    - Chapter 2. How Code Crosses Over: Validating Developer Intent in Production (tr.55)
      - What Makes Software Good? (tr.56)
      - The Maintenance Horizon: Disposable Code Versus Durable Code (tr.57)
      - Production Quality Code Is a Function of Dependability (tr.59)
      - Development to Production: Tools for Crossing Over (tr.61)
      - Observability Is the Feedback Loop of Feedback Loops (tr.71)
      - The Work of Development Is Not Done Until It’s Working in Production (tr.72)
    - … và 1 mục nữa trong mục lục
- **MSA-28: Nguồn gốc và bắt đầu đo đạc; sự kiện có cấu trúc**
  - Đọc [OBS tr.75–120](../sach/Observability%20Engineering%202nd%20Ed%20%28Majors%2C%20Fong-Jones%2C%20Miranda%29.pdf#page=75): Ch.3: The Origins of Observability; Ch.4: Getting Started with Instrumentation; Ch.5: Structured Events
    - Chapter 3. The Origins of Observability in Software (tr.75)
      - An Introduction from Charity (tr.75)
      - The Dominant Model of “Observability” Is Just Monitoring, Rebranded (tr.76)
      - We Lost the Fight to Define Observability (tr.77)
      - Production Has Become Too Complex for Us to Debug Via Intuition (tr.78)
      - The Facebook Experience That Showed Us What’s Possible (tr.79)
      - The Control Theory Definition Made It All Click (tr.80)
      - The Modern Observability Landscape Is Confusing and Continues to Expand (tr.81)
      - Costs Are Driving the Need to Change, and AI Is Enabling That Change (tr.82)
      - Distilling the Lessons That Matter (tr.83)
      - Conclusion (tr.84)
    - Part II. Instrumentation Fundamentals (tr.85)
    - Chapter 4. Getting Started with Instrumentation (tr.87)
      - Instrumentation Basics (tr.88)
      - The Vocabulary of Telemetry: Logs, Metrics, and Traces (tr.88)
      - OpenTelemetry: The Universal Language for Observability (tr.90)
    - … và 13 mục nữa trong mục lục
- **MSA-29: Sự kiện rộng tuỳ ý và OpenTelemetry**
  - Đọc [OBS tr.121–170](../sach/Observability%20Engineering%202nd%20Ed%20%28Majors%2C%20Fong-Jones%2C%20Miranda%29.pdf#page=121): Ch.6: Making Structured Events Arbitrarily Wide; Ch.7: Instrumenting Your Code with OpenTelemetry
    - Chapter 6. Making Structured Events Arbitrarily Wide (tr.121)
      - Service and Code Context (tr.122)
      - Request and Execution Flow (tr.128)
      - User and Business Context (tr.137)
      - Operational Information (tr.141)
      - Attributes Important to Your Specific Application (tr.146)
      - Conclusion (tr.147)
    - Chapter 7. Instrumenting Your Code with OpenTelemetry (tr.149)
      - What It Means to Use OpenTelemetry (tr.150)
      - Effective Instrumentation With OpenTelemetry (tr.151)
      - Using AI Agents to Instrument Your Code (tr.163)
      - Conclusion (tr.167)
    - Part III. Analysis Workflows (tr.169)

### 11.17 SLO, cảnh báo và lấy mẫu ⬜

`msa-slo` · tuần 39 · ngày MSA-30, MSA-31

- **MSA-30: Phân tích, phát triển hướng observability, và SLO**
  - Đọc [OBS tr.171–196](../sach/Observability%20Engineering%202nd%20Ed%20%28Majors%2C%20Fong-Jones%2C%20Miranda%29.pdf#page=171): Ch.8: Getting Started with Observability Analysis; Ch.9: Observability-Driven Development
    - Chapter 8. Getting Started with Observability Analysis (tr.171)
      - Debugging from Known Conditions (tr.172)
      - Debugging from First Principles (tr.174)
      - Automating Analysis with Generative AI (tr.180)
      - Conclusion (tr.183)
    - Chapter 9. Observability-Driven Development (tr.185)
      - Test-Driven Development (tr.185)
      - Observability in the Development Cycle (tr.186)
      - Determining Where to Debug (tr.187)
      - Debugging in the Time of Microservices (tr.188)
      - How Instrumentation Drives Modern Observability (tr.189)
      - Shifting Observability Left (tr.191)
      - Using Observability to Speed Up Software Delivery (tr.192)
      - Observability-Driven Development with AI (tr.193)
      - Conclusion (tr.195)
  - Đọc [OBS tr.209–230](../sach/Observability%20Engineering%202nd%20Ed%20%28Majors%2C%20Fong-Jones%2C%20Miranda%29.pdf#page=209): Ch.11: Using Service Level Objectives for Reliability
    - Chapter 11. Using Service Level Objectives for Reliability (tr.209)
      - Threshold-Based Alerting Creates Alert Fatigue (tr.210)
      - Threshold Alerting Is Only for Known-Unknowns (tr.211)
      - User Experience Is a North Star (tr.214)
      - Reliable Alerting with Service Level Objectives (tr.215)
      - Case Study: Changing Culture Toward SLO-Based Alerts (tr.217)
      - Accelerating SLO Adoption with Generative AI (tr.220)
      - Conclusion (tr.227)
    - Part IV. Observability Technical Deep Dives (tr.229)
- **MSA-31: Cảnh báo theo SLO và lấy mẫu; tổng kết môn**
  - Đọc [OBS tr.231–250](../sach/Observability%20Engineering%202nd%20Ed%20%28Majors%2C%20Fong-Jones%2C%20Miranda%29.pdf#page=231): Ch.12: Acting On and Debugging SLO-Based Alerts
    - Chapter 12. Acting On and Debugging SLO-Based Alerts (tr.231)
      - Alerting Before Your Error Budget Is Empty (tr.231)
      - Framing Time as a Sliding Window (tr.233)
      - Forecasting to Create a Predictive Burn Alert (tr.234)
      - Using Structured Event Data for SLOs Versus Time-Series Data (tr.248)
      - Conclusion (tr.250)
  - Đọc [OBS tr.311–328](../sach/Observability%20Engineering%202nd%20Ed%20%28Majors%2C%20Fong-Jones%2C%20Miranda%29.pdf#page=311): Ch.15: Cheap and Accurate Enough Sampling
    - Chapter 15. Cheap and Accurate Enough Sampling (tr.311)
      - Sampling to Refine Your Data Collection (tr.311)
      - Using Different Approaches to Sampling (tr.313)
      - Translating Sampling Strategies into Code (tr.316)
      - Conclusion (tr.327)

## Chương 12. AI infrastructure (AIS): 16 trang, 26 ngày

Ước lượng được một mô hình cần bao nhiêu bộ nhớ, tính toán, băng thông; hiểu bộ tăng tốc, toán tử/runtime, song song hoá, mạng trung tâm dữ liệu, suy luận và huấn luyện ở quy mô lớn; và đo được những điều đó trên chính máy bạn (GPU 4 GB và nhiều tiến trình CPU mô phỏng).

### 12.1 Ước lượng bậc độ lớn và luật sắt của hệ ML ⬜

`ais-bac-do-lon` · tuần 30 · ngày AIS-1, AIS-2

- **AIS-1: Cuộc gặp đầu với AI infrastructure: chỉ số và ước lượng bậc độ lớn**
  - Đọc [BOJIE tr.13–40](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=13): Ch.1: First Encounter with AI Infrastructure
    - 1 First Encounter with AI Infrastructure (tr.13)
    - 1.1 Why AI Infrastructure Matters (tr.13)
    - 1.2 Key Metrics for System Design (tr.20)
    - 1.3 Estimating a single model execution with a few numbers (tr.26)
    - 1.4 How Requirements Drive Architecture Design (tr.33)
    - Common Pitfalls (tr.36)
    - Chapter Numbers Quick Reference (tr.36)
    - Chapter Summary (tr.36)
- **AIS-2: Luật sắt của hệ thống ML: thời gian = dữ liệu + tính toán + độ trễ**
  - Đọc [MLS1 tr.42–77](../sach/Machine%20Learning%20Systems%20Vol%201.pdf#page=42): Introduction (Iron Law của hệ thống ML)
    - Introduction (tr.42)
    - AI Moment (tr.43)
    - Data-Centric Paradigm Shift (tr.43)
    - AI Paradigm Evolution (tr.46)
    - Bitter Lesson (tr.50)
    - Defining ML Systems (tr.52)
    - ML vs. Traditional Software (tr.56)
    - Iron Law of ML Systems (tr.58)
    - Efficiency Framework (tr.61)
    - Defining AI Engineering (tr.64)
    - ML System Lifecycle (tr.65)
    - Deployment Case Studies (tr.68)
    - Five-Pillar Framework (tr.69)
    - Book Organization (tr.70)
    - Fallacies and Pitfalls (tr.71)
    - Summary (tr.73)

### 12.2 Kiến trúc mô hình và KV cache ⬜

`ais-mo-hinh-kv` · tuần 30 · ngày AIS-3, AIS-4

- **AIS-3: Kiến trúc mô hình: đồ thị tính toán, tài nguyên khi sinh văn bản, KV cache**
  - Đọc [BOJIE tr.41–70](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=41): Ch.2: Model Architecture (2.1–2.4: đồ thị, sinh tự hồi quy, trạng thái ngữ cảnh/KV, MoE)
    - 2 Model Architecture (tr.41)
    - 2.1 Computation Graphs and Forward Pass Execution (tr.41)
    - 2.2 Resource Consumption in Autoregressive Generation (tr.51)
    - 2.3 Context State Representation and Access Mechanisms (tr.56)
    - 2.4 Conditional Computation and Expert Weight Reuse (tr.70)
- **AIS-4: Yêu cầu toàn mô hình: bảng so sánh các mô hình**
  - Đọc [BOJIE tr.71–102](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=71): Ch.2: 2.5–2.6 và bảng tham chiếu mô hình
    - 2.4 Conditional Computation and Expert Weight Reuse (tr.70)
    - 2.5 Network Shape and Computation Organization (tr.73)
    - 2.6 Whole-Model Resource Requirements and Comparison (tr.76)
    - Fallacies and Pitfalls (tr.90)
    - Chapter Exercises and Reproduction (tr.90)
    - Model Matrix Reference Tables (tr.90)
    - Chapter Summary (tr.100)

### 12.3 Tải suy luận và huấn luyện ⬜

`ais-tai-cong-viec` · tuần 31 · ngày AIS-5

- **AIS-5: Tải suy luận và huấn luyện**
  - Đọc [BOJIE tr.103–142](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=103): Ch.3: Inference and Training Workloads (3.1–3.5)
    - 3 Inference and Training Workloads (tr.103)
    - 3.1 From a Single Request to Continuously Arriving Load (tr.103)
    - 3.2 Multi-Turn Interaction and Agent Tasks (tr.110)
    - 3.3 Multimodal and real-time interaction (tr.119)
    - 3.4 The Computation and State Requirements of Training (tr.125)
    - 3.5 Reinforcement Learning (RL) (tr.130)
    - 3.6 From Load Requirements to Training and Serving Budgets (tr.134)
    - Fallacies and Pitfalls (tr.140)
    - Code Task Trace (tr.140)
    - Chapter Summary (tr.140)

### 12.4 Kiến trúc bộ tăng tốc ⬜

`ais-bo-tang-toc` · tuần 31 · ngày AIS-6, AIS-7

- **AIS-6: Kiến trúc bộ tăng tốc: đơn vị tính, phân cấp bộ nhớ**
  - Đọc [BOJIE tr.143–180](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=143): Ch.3 phần cuối; Ch.4: Accelerator Architecture (4.1–4.5)
    - Chapter Summary (tr.140)
    - 4 Accelerator Architecture (tr.144)
    - 4.1 Understanding Accelerators Through Model Computation (tr.144)
    - 4.2 Compute Units (tr.156)
    - 4.3 Memory Hierarchy (tr.163)
    - 4.4 Data Movement (tr.170)
    - 4.5 Multi-Chip Packaging and Interconnect (tr.178)
- **AIS-7: Phần cứng đặc thù và chọn bộ tăng tốc; nền tảng tăng tốc phần cứng**
  - Đọc [BOJIE tr.181–206](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=181): Ch.4: 4.6–4.8 (đến hết chương)
    - 4.5 Multi-Chip Packaging and Interconnect (tr.178)
    - 4.6 How Model Demands Drive Architecture Evolution (tr.183)
    - 4.7 Specialized Architecture (tr.193)
    - 4.8 Analyzing Performance by Architecture and Selecting Accelerators (tr.197)
    - Chapter Summary (tr.204)
  - Đọc [MLS1 tr.588–600](../sach/Machine%20Learning%20Systems%20Vol%201.pdf#page=588): Hardware Acceleration: Acceleration Fundamentals; Hardware Specialization
    - Hardware Acceleration (tr.588)
    - Acceleration Fundamentals (tr.589)
    - Hardware Specialization (tr.593)

### 12.5 Roofline và luồng dữ liệu ⬜

`ais-roofline` · tuần 32 · ngày AIS-8

- **AIS-8: Roofline, bộ nhớ và luồng dữ liệu**
  - Đọc [MLS1 tr.601–645](../sach/Machine%20Learning%20Systems%20Vol%201.pdf#page=601): Hardware Acceleration: Compute Units, AI Memory Systems, Roofline Model, Hardware Mapping, Dataflow
    - AI Compute Primitives (tr.601)
    - Compute Units and Execution Models (tr.608)
    - AI Memory Systems (tr.620)
    - Roofline Model (tr.633)
    - Hardware Mapping (tr.639)
    - Dataflow Optimization (tr.645)

### 12.6 Lượng tử hoá và cắt tỉa ⬜

`ais-nen-mo-hinh` · tuần 32 · ngày AIS-9

- **AIS-9: Nén mô hình: lượng tử hoá, cắt tỉa**
  - Đọc [MLS1 tr.520–566](../sach/Machine%20Learning%20Systems%20Vol%201.pdf#page=520): Model Compression: Optimization Framework, Structural Optimization, Quantization and Precision
    - Model Compression (tr.520)
    - Optimization Framework (tr.521)
    - Deployment Context (tr.523)
    - Structural Optimization (tr.526)
    - Quantization and Precision (tr.544)
    - Architectural Efficiency (tr.564)

### 12.7 Toán tử, runtime và framework ⬜

`ais-toan-tu-runtime` · tuần 33 · ngày AIS-10, AIS-11

- **AIS-10: Toán tử và runtime: nộp việc, bộ nhớ, tiling**
  - Đọc [BOJIE tr.207–242](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=207): Ch.5: Operators and Runtime (5.1–5.4)
    - 5 Operators and Runtime (tr.207)
    - 5.1 Submission, Movement, and Synchronization During Accelerator Execution (tr.208)
    - 5.2 Tiling, layout, and actual memory access for a single operator (tr.216)
    - 5.3 Fusion, buffering, and pipelined execution across adjacent operators (tr.225)
    - 5.4 Compilers: Representation, Transformation, and Selection (tr.234)
    - 5.5 Runtime: submission, replay, and dynamic shape (tr.242)
- **AIS-11: Runtime, hình dạng động, và framework**
  - Đọc [BOJIE tr.243–259](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=243): Ch.5: 5.5–5.6 (đến hết chương)
    - 5.5 Runtime: submission, replay, and dynamic shape (tr.242)
    - 5.6 From local optimization to complete requests (tr.251)
    - Common pitfalls (tr.255)
    - Exercises and companion experiments (tr.255)
    - History and Further Reading (tr.255)
    - Chapter Summary (tr.255)
  - Đọc [MLS1 tr.340–365](../sach/Machine%20Learning%20Systems%20Vol%201.pdf#page=340): ML Frameworks: Three Framework Problems; Execution Problem
    - ML Frameworks (tr.340)
    - Three Framework Problems (tr.341)
    - The Ladder of Abstraction (tr.343)
    - Execution Problem (tr.344)
    - Differentiation Problem (tr.360)

### 12.8 Siêu nút và sáu chiến lược song song ⬜

`ais-sieu-nut` · tuần 33 · ngày AIS-12, AIS-13

- **AIS-12: Siêu nút: sáu chiến lược song song**
  - Đọc [BOJIE tr.260–292](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=260): Ch.6: Supernodes (6.1–6.4)
    - 6 Supernodes (tr.260)
    - 6.1 From Single Card to Multiple Cards (tr.260)
    - 6.2 Six Parallelism Strategies (tr.266)
    - 6.3 Combined Parallelism and Model Scale (tr.279)
    - 6.4 Collective communication implementation and execution cost (tr.284)
- **AIS-13: Tổ chức vật lý siêu nút; bộ nhớ gom chung**
  - Đọc [BOJIE tr.293–324](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=293): Ch.6: 6.5–6.7 (đến hết chương)
    - 6.5 Supernode Physical Organization (tr.293)
    - 6.6 Memory Pooling (tr.308)
    - 6.7 From parallelism scheme to supernode scale (tr.311)
    - Chapter Summary (tr.323)

### 12.9 Huấn luyện phân tán và collective ⬜

`ais-huan-luyen-phan-tan` · tuần 34 · ngày AIS-14, AIS-15

- **AIS-14: Huấn luyện phân tán: song song dữ liệu, mô hình, lai**
  - Đọc [MLS2 tr.233–280](../sach/Machine%20Learning%20Systems%20Vol%202.pdf#page=233): Distributed Training: Data Parallelism; Scaling Efficiency; Model Parallelism
    - Distributed Training (tr.233)
    - Why Distribution Is Necessary (tr.234)
    - The Distributed Training Step (tr.237)
    - Data Parallelism (tr.238)
    - Scaling Efficiency and Convergence (tr.251)
    - Model Parallelism (tr.263)
    - FP8 for distributed training (tr.275)
    - Hybrid Parallelism (tr.276)
- **AIS-15: Giao tiếp tập thể (collective communication)**
  - Đọc [MLS2 tr.293–340](../sach/Machine%20Learning%20Systems%20Vol%202.pdf#page=293): Collective Communication: Performance Modeling, Primitives, AllReduce Algorithms, Hierarchical
    - Collective Communication (tr.293)
    - From Parallelism to Communication Patterns (tr.294)
    - Mapping the Terrain: Network Performance Modeling (tr.298)
    - Choosing the Vehicle: Collective Operation Primitives (tr.303)
    - Engineering the Flow: AllReduce Algorithms (tr.307)
    - Hierarchical Communication (tr.317)
    - Gradient Compression Under Bandwidth Scarcity (tr.322)
    - The Communication Library Landscape (tr.328)
    - Communication-Computation Overlap (tr.333)
    - Fallacies and Pitfalls (tr.335)
    - Summary (tr.336)

### 12.10 Mạng trung tâm dữ liệu ⬜

`ais-mang-dc` · tuần 35 · ngày AIS-16, AIS-17

- **AIS-16: Mạng trung tâm dữ liệu: đường đi và truy cập từ xa**
  - Đọc [BOJIE tr.325–360](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=325): Ch.7: Datacenter Networks (7.1–7.3)
    - 7 Datacenter Networks (tr.325)
    - 7.1 From Supernode to Cluster (tr.325)
    - 7.2 Cross-Node Traffic and Physical Paths (tr.332)
    - 7.3 Paths and Concurrency in Remote Access (tr.344)
    - 7.4 Data Handoff, Ordering, and State Management (tr.357)
- **AIS-17: Mạng chung: thứ tự, trạng thái, tắc nghẽn, độ tin cậy**
  - Đọc [BOJIE tr.361–391](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=361): Ch.7: 7.4–7.6 (đến hết chương)
    - 7.4 Data Handoff, Ordering, and State Management (tr.357)
    - 7.5 Congestion and Reliability in Shared Networks (tr.368)
    - 7.6 From Communication Improvement to Task Completion (tr.378)
    - Chapter Summary (tr.389)

### 12.11 Lưu trữ cho ML ⬜

`ais-luu-tru-ml` · tuần 35 · ngày AIS-18

- **AIS-18: Lưu trữ cho ML: dữ liệu, điểm kiểm tra, vector**
  - Đọc [MLS2 tr.179–226](../sach/Machine%20Learning%20Systems%20Vol%202.pdf#page=179): Data Storage: Storage Hierarchy, Data Pipeline Equation, GPUDirect Storage, Checkpoint Storage
    - Data Storage (tr.179)
    - The Fuel Line (tr.180)
    - How ML Workloads Invert Storage Assumptions (tr.181)
    - The ML Storage Hierarchy (tr.186)
    - The Data Pipeline Equation (tr.202)
    - GPUDirect Storage and the CPU Bypass (tr.210)
    - Storage Economics (tr.213)
    - Checkpoint Storage (tr.217)
    - Retrieval Infrastructure: Vector Indexes (tr.221)
    - The Synthetic Fuel Line (tr.222)
    - Fallacies and Pitfalls (tr.223)
    - Summary (tr.224)

### 12.12 Tối ưu suy luận: gộp lô, KV cache, đoán trước ⬜

`ais-toi-uu-suy-luan` · tuần 36 · ngày AIS-19, AIS-20

- **AIS-19: Tối ưu suy luận (1): đo, gộp lô, lập lịch, KV cache**
  - Đọc [BOJIE tr.392–421](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=392): Ch.8: Inference Optimization (8.1–8.3: yêu cầu, gộp lô, KV cache)
    - 8 Inference Optimization (tr.392)
    - 8.1 The Execution Process and Resource Requirements of Inference Requests (tr.393)
    - 8.2 Batching and Request Scheduling (tr.396)
    - 8.3 Allocation, reuse, and release of the KV cache (tr.404)
    - 8.4 Compression and Offloading (tr.414)
    - 8.5 Speculative Decoding (tr.421)
- **AIS-20: Tối ưu suy luận (2): nén, offload, đoán trước; bắt đầu suy luận phân tán**
  - Đọc [BOJIE tr.422–452](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=422): Ch.8: 8.4–8.6; Ch.9: 9.1 (đầu chương suy luận phân tán)
    - 8.5 Speculative Decoding (tr.421)
    - 8.6 Performance and Configuration Choices Under Request Load (tr.427)
    - History and Further Reading (tr.433)
    - Chapter Summary (tr.433)
    - 9 Distributed Inference (tr.436)
    - 9.1 Ways of Distributing Computation and State (tr.436)
    - 9.2 Prefill–Decode Separation and Resource Ratios (tr.440)
    - 9.3 Attention–FFN Separation and Heterogeneous Execution (tr.449)

### 12.13 Suy luận phân tán: tách prefill-decode ⬜

`ais-suy-luan-phan-tan` · tuần 36 · ngày AIS-21

- **AIS-21: Suy luận phân tán: tách prefill-decode, chuyên gia, KV, khôi phục**
  - Đọc [BOJIE tr.453–491](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=453): Ch.9: 9.2–9.7
    - 9.3 Attention–FFN Separation and Heterogeneous Execution (tr.449)
    - 9.4 Expert Placement, Replication, and Load Balancing (tr.457)
    - 9.5 KV Distribution, Sharing, and Request Routing (tr.467)
    - 9.6 Service Startup, Scaling, and Failure Recovery (tr.479)
    - 9.7 Comprehensive Comparison of Deployment Schemes (tr.483)
    - Exercises (tr.487)
    - Chapter Summary (tr.487)

### 12.14 Hệ thống huấn luyện và chịu lỗi ⬜

`ais-he-thong-huan-luyen` · tuần 37 · ngày AIS-22, AIS-23

- **AIS-22: Hệ thống huấn luyện: ước lượng, phân mảnh, tính lại, đường ống**
  - Đọc [BOJIE tr.492–531](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=492): Ch.10: Training Systems (10.1–10.4)
    - 10 Training Systems (tr.492)
    - 10.1 Estimating Capacity and Time Requirements from the Training Task (tr.492)
    - 10.2 Sharding, Recomputation, and Offloading of Training State (tr.499)
    - 10.3 Pipeline Scheduling and Communication Overlap Within a Training Step (tr.509)
    - 10.4 Data Input, Checkpointing, and Failure Recovery (tr.523)
- **AIS-23: Chịu lỗi ở quy mô lớn; điểm kiểm tra**
  - Đọc [MLS2 tr.341–388](../sach/Machine%20Learning%20Systems%20Vol%202.pdf#page=341): Fault Tolerance: Failure Analysis, Hardware/Software Faults, Silent Data Corruption, Checkpointing, Recovery
    - Fault Tolerance (tr.341)
    - Failure Analysis at Scale (tr.342)
    - Hardware Fault Taxonomy (tr.358)
    - Software Faults (tr.366)
    - Check-and-Verify: Defending Against Silent Data Corruption (tr.369)
    - Fault Injection Tools and Frameworks (tr.370)
    - Checkpointing: Preserving Progress (tr.373)
    - Failure Detection and Recovery (tr.381)
    - Elastic Recovery (tr.386)

### 12.15 Lập lịch tài nguyên và GPU trong container ⬜

`ais-lap-lich` · tuần 37 · ngày AIS-24, AIS-25

- **AIS-24: Lập lịch tài nguyên và môi trường thực thi**
  - Đọc [BOJIE tr.550–588](../sach/Understanding%20AI%20Infra%20v1.0%20EN%20%28Bojie%20Li%29.pdf#page=550): Ch.11: Resource Scheduling and Execution Environments (11.1–11.5)
    - 11 Resource Scheduling and Execution Environments (tr.550)
    - 11.1 Computing Resource Requirements from the Task Execution Process (tr.551)
    - 11.2 Creation, Retention, and Release of Execution Environments (tr.556)
    - 11.3 Allocation and scheduling in a shared resource pool (tr.569)
    - 11.4 Selection of Model Service and Call Cost (tr.581)
    - 11.5 Complete Task Recovery, Cost Calculation, and Scaling (tr.588)
- **AIS-25: Điều phối đàn máy; GPU trong container**
  - Đọc [MLS2 tr.413–460](../sach/Machine%20Learning%20Systems%20Vol%202.pdf#page=413): Fleet Orchestration: Scheduling Problem, Orchestration Paradigms, Topology-Aware, Multi-Tenancy
    - Fleet Orchestration (tr.413)
    - The Scheduling Problem (tr.414)
    - Orchestration Paradigms (tr.424)
    - Topology-Aware Scheduling (tr.432)
    - Elastic Scheduling (tr.438)
    - Cost Optimization (tr.442)
    - Custom ML Schedulers (tr.447)
    - Serving Resource Management (tr.451)
    - Multi-Tenancy and Quotas (tr.457)

### 12.16 Tổng kết: dịch vụ suy luận đo được ⬜

`ais-tong-ket` · tuần 38 · ngày AIS-26

- **AIS-26: Tổng kết: kỹ thuật hiệu năng và dịch vụ suy luận nhỏ đo được**
  - Đọc [MLS2 tr.473–520](../sach/Machine%20Learning%20Systems%20Vol%202.pdf#page=473): Performance Engineering: Memory Wall, Roofline Diagnosis, Fusion, Precision, Profiling, Optimization Playbook
    - Performance Engineering (tr.473)
    - The Memory Wall and Roofline Diagnosis (tr.474)
    - Serving Regimes: Batch Size and Prefill-Decode (tr.482)
    - Operator Fusion and Kernel Engineering (tr.484)
    - Precision Engineering (tr.489)
    - Graph Compilation (tr.493)
    - Algorithmic Performance Transformations (tr.500)
    - Communication-Computation Overlap (tr.501)
    - System Profiling (tr.504)
    - Measurement at Scale (tr.511)
    - The Optimization Playbook: A 70B LLM Case Study (tr.513)
    - Fallacies and Pitfalls (tr.517)
    - Summary (tr.519)

## Chương 13. Hiệu năng hệ thống (PRF): 12 trang, 24 ngày

Học cách phân tích hiệu năng có phương pháp thay vì đoán: thuật ngữ và phương pháp (USE, RED, phân tích độ trễ, drill-down), nguồn quan sát của Linux, rồi lần lượt CPU, bộ nhớ, hệ thống file, đĩa, mạng, máy ảo và container, benchmark; cuối cùng là ba công cụ theo vết perf, Ftrace và BPF.

### 13.1 Hiệu năng: thuật ngữ, phương pháp, dung lượng ⬜

`prf-khai-niem` · tuần 40 · ngày PRF-1, PRF-2, PRF-3

- **PRF-1: Nhập môn hiệu năng; thuật ngữ, mô hình và khái niệm**
  - Đọc [SP tr.40–59](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=40): Ch.1: Introduction
    - 1 Introduction (tr.40)
    - 1.1 Systems Performance (tr.40)
    - 1.2 Roles (tr.41)
    - 1.3 Activities (tr.42)
    - 1.4 Perspectives (tr.43)
    - 1.5 Performance Is Challenging (tr.44)
      - 1.5.1 Subjectivity (tr.44)
      - 1.5.2 Complexity (tr.44)
      - 1.5.3 Multiple Causes (tr.45)
      - 1.5.4 Multiple Performance Issues (tr.45)
    - 1.6 Latency (tr.45)
    - 1.7 Observability (tr.46)
      - 1.7.1 Counters, Statistics, and Metrics (tr.47)
      - 1.7.2 Profiling (tr.49)
      - 1.7.3 Tracing (tr.50)
    - 1.8 Experimentation (tr.52)
    - … và 8 mục nữa trong mục lục
  - Đọc [SP tr.60–75](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=60): Ch.2: Methodologies (2.1–2.3: Terminology, Models, Concepts)
    - 2 Methodologies (tr.60)
    - 2.1 Terminology (tr.61)
    - 2.2 Models (tr.62)
      - 2.2.1 System Under Test (tr.62)
      - 2.2.2 Queueing System (tr.62)
    - 2.3 Concepts (tr.63)
      - 2.3.1 Latency (tr.63)
      - 2.3.2 Time Scales (tr.64)
      - 2.3.3 Trade-Offs (tr.65)
      - 2.3.4 Tuning Efforts (tr.66)
      - 2.3.5 Level of Appropriateness (tr.67)
      - 2.3.6 When to Stop Analysis (tr.68)
      - 2.3.7 Point-in-Time Recommendations (tr.68)
      - 2.3.8 Load vs. Architecture (tr.69)
      - 2.3.9 Scalability (tr.70)
      - 2.3.10 Metrics (tr.71)
    - … và 4 mục nữa trong mục lục
- **PRF-2: Góc nhìn và phương pháp phân tích**
  - Đọc [SP tr.76–107](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=76): Ch.2: Methodologies (2.4 Perspectives, 2.5 Methodology, 2.6 Modeling)
      - 2.3.15 Known-Unknowns (tr.76)
    - 2.4 Perspectives (tr.76)
      - 2.4.1 Resource Analysis (tr.77)
      - 2.4.2 Workload Analysis (tr.78)
    - 2.5 Methodology (tr.79)
      - 2.5.1 Streetlight Anti-Method (tr.81)
      - 2.5.2 Random Change Anti-Method (tr.81)
      - 2.5.3 Blame-Someone-Else Anti-Method (tr.82)
      - 2.5.4 Ad Hoc Checklist Method (tr.82)
      - 2.5.5 Problem Statement (tr.83)
      - 2.5.6 Scientific Method (tr.83)
      - 2.5.7 Diagnosis Cycle (tr.85)
      - 2.5.8 Tools Method (tr.85)
      - 2.5.9 The USE Method (tr.86)
      - 2.5.10 The RED Method (tr.92)
      - 2.5.11 Workload Characterization (tr.93)
    - … và 15 mục nữa trong mục lục
- **PRF-3: Lập kế hoạch dung lượng, thống kê, giám sát và trực quan hoá**
  - Đọc [SP tr.108–125](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=108): Ch.2: Methodologies (2.7–2.11: Capacity Planning, Statistics, Monitoring, Visualizations)
    - 2.7 Capacity Planning (tr.108)
      - 2.7.1 Resource Limits (tr.109)
      - 2.7.2 Factor Analysis (tr.110)
      - 2.7.3 Scaling Solutions (tr.111)
    - 2.8 Statistics (tr.112)
      - 2.8.1 Quantifying Performance Gains (tr.112)
      - 2.8.2 Averages (tr.113)
      - 2.8.3 Standard Deviation, Percentiles, Median (tr.114)
      - 2.8.4 Coefficient of Variation (tr.115)
      - 2.8.5 Multimodal Distributions (tr.115)
      - 2.8.6 Outliers (tr.116)
    - 2.9 Monitoring (tr.116)
      - 2.9.1 Time-Based Patterns (tr.116)
      - 2.9.2 Monitoring Products (tr.118)
      - 2.9.3 Summary-Since-Boot (tr.118)
    - 2.10 Visualizations (tr.118)
    - … và 8 mục nữa trong mục lục
  - Đọc [SP tr.834–839](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=834): Appendix A: USE Method: Linux
    - Appendix A: USE Method: Linux (tr.834)

### 13.2 Công cụ quan sát và hiệu năng ứng dụng ⬜

`prf-cong-cu` · tuần 40 · ngày PRF-4, PRF-5, PRF-6

- **PRF-4: Công cụ quan sát: phân loại và nguồn dữ liệu**
  - Đọc [SP tr.168–198](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=168): Ch.4: Observability Tools (4.1–4.3: Coverage, Tool Types, Sources)
    - 4 Observability Tools (tr.168)
    - 4.1 Tool Coverage (tr.169)
      - 4.1.1 Static Performance Tools (tr.169)
      - 4.1.2 Crisis Tools (tr.170)
    - 4.2 Tool Types (tr.172)
      - 4.2.1 Fixed Counters (tr.172)
      - 4.2.2 Profiling (tr.174)
      - 4.2.3 Tracing (tr.175)
      - 4.2.4 Monitoring (tr.176)
    - 4.3 Observability Sources (tr.177)
      - 4.3.1 /proc (tr.179)
      - 4.3.2 /sys (tr.182)
      - 4.3.3 Delay Accounting (tr.184)
      - 4.3.4 netlink (tr.184)
      - 4.3.5 Tracepoints (tr.185)
      - 4.3.6 kprobes (tr.190)
    - … và 4 mục nữa trong mục lục
- **PRF-5: sar, công cụ theo vết; hiệu năng ứng dụng**
  - Đọc [SP tr.199–209](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=199): Ch.4: Observability Tools (4.4–4.8: sar, Tracing Tools, Observing Observability)
    - 4.4 sar (tr.199)
      - 4.4.1 sar(1) Coverage (tr.200)
      - 4.4.2 sar(1) Monitoring (tr.200)
      - 4.4.3 sar(1) Live (tr.204)
      - 4.4.4 sar(1) Documentation (tr.204)
    - 4.5 Tracing Tools (tr.205)
    - 4.6 Observing Observability (tr.206)
    - 4.7 Exercises (tr.207)
    - 4.8 References (tr.207)
  - Đọc [SP tr.210–237](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=210): Ch.5: Applications (5.1–5.4: Basics, Techniques, Languages, Methodology)
    - 5 Applications (tr.210)
    - 5.1 Application Basics (tr.211)
      - 5.1.1 Objectives (tr.212)
      - 5.1.2 Optimize the Common Case (tr.213)
      - 5.1.3 Observability (tr.213)
      - 5.1.4 Big O Notation (tr.214)
    - 5.2 Application Performance Techniques (tr.215)
      - 5.2.1 Selecting an I/O Size (tr.215)
      - 5.2.2 Caching (tr.215)
      - 5.2.3 Buffering (tr.216)
      - 5.2.4 Polling (tr.216)
      - 5.2.5 Concurrency and Parallelism (tr.216)
      - 5.2.6 Non-Blocking I/O (tr.220)
      - 5.2.7 Processor Binding (tr.220)
      - 5.2.8 Performance Mantras (tr.221)
    - 5.3 Programming Languages (tr.221)
    - … và 12 mục nữa trong mục lục
- **PRF-6: Ứng dụng: công cụ quan sát và các bẫy; CPU: thuật ngữ và mô hình**
  - Đọc [SP tr.238–257](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=238): Ch.5: Applications (5.5–5.8: Observability Tools, Gotchas)
      - 5.4.8 Distributed Tracing (tr.238)
    - 5.5 Observability Tools (tr.238)
      - 5.5.1 perf (tr.239)
      - 5.5.2 profile (tr.242)
      - 5.5.3 offcputime (tr.243)
      - 5.5.4 strace (tr.244)
      - 5.5.5 execsnoop (tr.246)
      - 5.5.6 syscount (tr.247)
      - 5.5.7 bpftrace (tr.248)
    - 5.6 Gotchas (tr.252)
      - 5.6.1 Missing Symbols (tr.253)
      - 5.6.2 Missing Stacks (tr.254)
    - 5.7 Exercises (tr.255)
    - 5.8 References (tr.256)
  - Đọc [SP tr.258–275](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=258): Ch.6: CPUs (6.1–6.4 đầu: Terminology, Models, Concepts, Architecture)
    - 6 CPUs (tr.258)
    - 6.1 Terminology (tr.259)
    - 6.2 Models (tr.260)
      - 6.2.1 CPU Architecture (tr.260)
      - 6.2.2 CPU Memory Caches (tr.260)
      - 6.2.3 CPU Run Queues (tr.261)
    - 6.3 Concepts (tr.262)
      - 6.3.1 Clock Rate (tr.262)
      - 6.3.2 Instructions (tr.262)
      - 6.3.3 Instruction Pipeline (tr.263)
      - 6.3.4 Instruction Width (tr.263)
      - 6.3.5 Instruction Size (tr.263)
      - 6.3.6 SMT (tr.264)
      - 6.3.7 IPC, CPI (tr.264)
      - 6.3.8 Utilization (tr.265)
      - 6.3.9 User Time/Kernel Time (tr.265)
    - … và 8 mục nữa trong mục lục

### 13.3 CPU: kiến trúc, công cụ, flame graph ⬜

`prf-cpu` · tuần 41 · ngày PRF-7, PRF-8

- **PRF-7: CPU: kiến trúc, phương pháp và bắt đầu công cụ**
  - Đọc [SP tr.276–305](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=276): Ch.6: CPUs (6.4 Architecture tiếp, 6.5 Methodology, đầu 6.6 Observability Tools)
      - 6.4.1 Hardware (tr.269)
      - 6.4.2 Software (tr.280)
    - 6.5 Methodology (tr.283)
      - 6.5.1 Tools Method (tr.284)
      - 6.5.2 USE Method (tr.284)
      - 6.5.3 Workload Characterization (tr.285)
      - 6.5.4 Profiling (tr.286)
      - 6.5.5 Cycle Analysis (tr.290)
      - 6.5.6 Performance Monitoring (tr.290)
      - 6.5.7 Static Performance Tuning (tr.291)
      - 6.5.8 Priority Tuning (tr.291)
      - 6.5.9 Resource Controls (tr.292)
      - 6.5.10 CPU Binding (tr.292)
      - 6.5.11 Micro-Benchmarking (tr.292)
    - 6.6 Observability Tools (tr.293)
      - 6.6.1 uptime (tr.294)
    - … và 11 mục nữa trong mục lục
- **PRF-8: CPU: công cụ, flame graph và tinh chỉnh**
  - Đọc [SP tr.306–341](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=306): Ch.6: CPUs (6.6 Observability Tools tiếp, 6.7 Visualizations, 6.8 Experimentation, 6.9 Tuning)
      - 6.6.13 perf (tr.306)
      - 6.6.14 profile (tr.316)
      - 6.6.15 cpudist (tr.317)
      - 6.6.16 runqlat (tr.318)
      - 6.6.17 runqlen (tr.319)
      - 6.6.18 softirqs (tr.320)
      - 6.6.19 hardirqs (tr.321)
      - 6.6.20 bpftrace (tr.321)
      - 6.6.21 Other Tools (tr.324)
    - 6.7 Visualizations (tr.327)
      - 6.7.1 Utilization Heat Map (tr.327)
      - 6.7.2 Subsecond-Offset Heat Map (tr.328)
      - 6.7.3 Flame Graphs (tr.328)
      - 6.7.4 FlameScope (tr.331)
    - 6.8 Experimentation (tr.332)
      - 6.8.1 Ad Hoc (tr.332)
    - … và 14 mục nữa trong mục lục

### 13.4 Bộ nhớ: khái niệm, công cụ, tinh chỉnh ⬜

`prf-bo-nho` · tuần 41 · ngày PRF-9, PRF-10

- **PRF-9: Bộ nhớ: khái niệm, kiến trúc và phương pháp**
  - Đọc [SP tr.342–371](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=342): Ch.7: Memory (7.1–7.4: Terminology, Concepts, Architecture, Methodology)
    - 7 Memory (tr.342)
    - 7.1 Terminology (tr.343)
    - 7.2 Concepts (tr.344)
      - 7.2.1 Virtual Memory (tr.344)
      - 7.2.2 Paging (tr.345)
      - 7.2.3 Demand Paging (tr.346)
      - 7.2.4 Overcommit (tr.347)
      - 7.2.5 Process Swapping (tr.347)
      - 7.2.6 File System Cache Usage (tr.348)
      - 7.2.7 Utilization and Saturation (tr.348)
      - 7.2.8 Allocators (tr.348)
      - 7.2.9 Shared Memory (tr.349)
      - 7.2.10 Working Set Size (tr.349)
      - 7.2.11 Word Size (tr.349)
    - 7.3 Architecture (tr.350)
      - 7.3.1 Hardware (tr.350)
    - … và 18 mục nữa trong mục lục
- **PRF-10: Bộ nhớ: công cụ quan sát và tinh chỉnh**
  - Đọc [SP tr.372–397](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=372): Ch.7: Memory (7.5–7.8: Observability Tools, Tuning, Exercises)
      - 7.5.5 slabtop (tr.372)
      - 7.5.6 numastat (tr.373)
      - 7.5.7 ps (tr.374)
      - 7.5.8 top (tr.375)
      - 7.5.9 pmap (tr.376)
      - 7.5.10 perf (tr.377)
      - 7.5.11 drsnoop (tr.381)
      - 7.5.12 wss (tr.381)
      - 7.5.13 bpftrace (tr.382)
      - 7.5.14 Other Tools (tr.386)
    - 7.6 Tuning (tr.389)
      - 7.6.1 Tunable Parameters (tr.389)
      - 7.6.2 Multiple Page Sizes (tr.391)
      - 7.6.3 Allocators (tr.392)
      - 7.6.4 NUMA Binding (tr.392)
      - 7.6.5 Resource Controls (tr.392)
    - … và 2 mục nữa trong mục lục

### 13.5 Hệ thống file dưới góc hiệu năng ⬜

`prf-he-thong-file` · tuần 41 · ngày PRF-11, PRF-12

- **PRF-11: Hệ thống file: mô hình, khái niệm và kiến trúc**
  - Đọc [SP tr.398–429](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=398): Ch.8: File Systems (8.1–8.4: Terminology, Models, Concepts, Architecture)
    - 8 File Systems (tr.398)
    - 8.1 Terminology (tr.399)
    - 8.2 Models (tr.400)
      - 8.2.1 File System Interfaces (tr.400)
      - 8.2.2 File System Cache (tr.400)
      - 8.2.3 Second-Level Cache (tr.401)
    - 8.3 Concepts (tr.401)
      - 8.3.1 File System Latency (tr.401)
      - 8.3.2 Caching (tr.402)
      - 8.3.3 Random vs. Sequential I/O (tr.402)
      - 8.3.4 Prefetch (tr.403)
      - 8.3.5 Read-Ahead (tr.404)
      - 8.3.6 Write-Back Caching (tr.404)
      - 8.3.7 Synchronous Writes (tr.405)
      - 8.3.8 Raw and Direct I/O (tr.405)
      - 8.3.9 Non-Blocking I/O (tr.405)
    - … và 23 mục nữa trong mục lục
- **PRF-12: Hệ thống file: phương pháp, công cụ, thực nghiệm và tinh chỉnh**
  - Đọc [SP tr.430–461](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=430): Ch.8: File Systems (8.5–8.10: Methodology, Observability Tools, Experimentation, Tuning)
    - 8.6 Observability Tools (tr.430)
      - 8.6.1 mount (tr.431)
      - 8.6.2 free (tr.431)
      - 8.6.3 top (tr.432)
      - 8.6.4 vmstat (tr.432)
      - 8.6.5 sar (tr.432)
      - 8.6.6 slabtop (tr.433)
      - 8.6.7 strace (tr.434)
      - 8.6.8 fatrace (tr.434)
      - 8.6.9 LatencyTOP (tr.435)
      - 8.6.10 opensnoop (tr.436)
      - 8.6.11 filetop (tr.437)
      - 8.6.12 cachestat (tr.438)
      - 8.6.13 ext4dist (xfs, zfs, btrfs, nfs) (tr.438)
      - 8.6.14 ext4slower (xfs, zfs, btrfs, nfs) (tr.440)
      - 8.6.15 bpftrace (tr.441)
    - … và 12 mục nữa trong mục lục

### 13.6 Đĩa ⬜

`prf-dia` · tuần 42 · ngày PRF-13, PRF-14

- **PRF-13: Đĩa: mô hình, khái niệm, kiến trúc**
  - Đọc [SP tr.462–497](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=462): Ch.9: Disks (9.1–9.4: Terminology, Models, Concepts, Architecture)
    - 9 Disks (tr.462)
    - 9.1 Terminology (tr.463)
    - 9.2 Models (tr.464)
      - 9.2.1 Simple Disk (tr.464)
      - 9.2.2 Caching Disk (tr.464)
      - 9.2.3 Controller (tr.465)
    - 9.3 Concepts (tr.466)
      - 9.3.1 Measuring Time (tr.466)
      - 9.3.2 Time Scales (tr.468)
      - 9.3.3 Caching (tr.469)
      - 9.3.4 Random vs. Sequential I/O (tr.469)
      - 9.3.5 Read/Write Ratio (tr.470)
      - 9.3.6 I/O Size (tr.471)
      - 9.3.7 IOPS Are Not Equal (tr.471)
      - 9.3.8 Non-Data-Transfer Disk Commands (tr.471)
      - 9.3.9 Utilization (tr.472)
    - … và 21 mục nữa trong mục lục
- **PRF-14: Đĩa: phương pháp, công cụ, trực quan hoá, thực nghiệm**
  - Đọc [SP tr.498–537](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=498): Ch.9: Disks (9.5–9.11: Methodology, Observability Tools, Visualizations, Experimentation, Tuning)
      - 9.6.1 iostat (tr.498)
      - 9.6.2 sar (tr.502)
      - 9.6.3 PSI (tr.503)
      - 9.6.4 pidstat (tr.503)
      - 9.6.5 perf (tr.504)
      - 9.6.6 biolatency (tr.507)
      - 9.6.7 biosnoop (tr.509)
      - 9.6.8 iotop, biotop (tr.511)
      - 9.6.9 biostacks (tr.513)
      - 9.6.10 blktrace (tr.514)
      - 9.6.11 bpftrace (tr.518)
      - 9.6.12 MegaCli (tr.523)
      - 9.6.13 smartctl (tr.523)
      - 9.6.14 SCSI Logging (tr.525)
      - 9.6.15 Other Tools (tr.526)
    - 9.7 Visualizations (tr.526)
    - … và 19 mục nữa trong mục lục

### 13.7 Mạng dưới góc hiệu năng ⬜

`prf-mang` · tuần 42 · ngày PRF-15, PRF-16, PRF-17

- **PRF-15: Mạng: mô hình, khái niệm, kiến trúc và phương pháp**
  - Đọc [SP tr.538–571](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=538): Ch.10: Network (10.1–10.5: Terminology, Models, Concepts, Architecture, Methodology)
    - 10 Network (tr.538)
    - 10.1 Terminology (tr.539)
    - 10.2 Models (tr.540)
      - 10.2.1 Network Interface (tr.540)
      - 10.2.2 Controller (tr.540)
      - 10.2.3 Protocol Stack (tr.541)
    - 10.3 Concepts (tr.542)
      - 10.3.1 Networks and Routing (tr.542)
      - 10.3.2 Protocols (tr.543)
      - 10.3.3 Encapsulation (tr.543)
      - 10.3.4 Packet Size (tr.543)
      - 10.3.5 Latency (tr.544)
      - 10.3.6 Buffering (tr.546)
      - 10.3.7 Connection Backlog (tr.546)
      - 10.3.8 Interface Negotiation (tr.547)
      - 10.3.9 Congestion Avoidance (tr.547)
    - … và 16 mục nữa trong mục lục
- **PRF-16: Mạng: công cụ quan sát**
  - Đọc [SP tr.572–605](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=572): Ch.10: Network (10.6 Observability Tools)
      - 10.5.10 Micro-Benchmarking (tr.572)
    - 10.6 Observability Tools (tr.572)
      - 10.6.1 ss (tr.573)
      - 10.6.2 ip (tr.575)
      - 10.6.3 ifconfig (tr.576)
      - 10.6.4 nstat (tr.577)
      - 10.6.5 netstat (tr.578)
      - 10.6.6 sar (tr.582)
      - 10.6.7 nicstat (tr.584)
      - 10.6.8 ethtool (tr.585)
      - 10.6.9 tcplife (tr.587)
      - 10.6.10 tcptop (tr.588)
      - 10.6.11 tcpretrans (tr.588)
      - 10.6.12 bpftrace (tr.589)
      - 10.6.13 tcpdump (tr.597)
      - 10.6.14 Wireshark (tr.599)
    - … và 8 mục nữa trong mục lục
- **PRF-17: Mạng: thực nghiệm và tinh chỉnh; điện toán đám mây: bối cảnh**
  - Đọc [SP tr.606–617](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=606): Ch.10: Network (10.7–10.10: Experimentation, Tuning)
      - 10.7.7 Other Tools (tr.606)
    - 10.8 Tuning (tr.606)
      - 10.8.1 System-Wide (tr.606)
      - 10.8.2 Socket Options (tr.612)
      - 10.8.3 Configuration (tr.613)
    - 10.9 Exercises (tr.613)
    - 10.10 References (tr.614)
  - Đọc [SP tr.618–643](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=618): Ch.11: Cloud Computing (11.1 Background, 11.2 đầu: Hardware Virtualization)
    - 11 Cloud Computing (tr.618)
    - 11.1 Background (tr.619)
      - 11.1.1 Instance Types (tr.620)
      - 11.1.2 Scalable Architecture (tr.620)
      - 11.1.3 Capacity Planning (tr.621)
      - 11.1.4 Storage (tr.623)
      - 11.1.5 Multitenancy (tr.624)
      - 11.1.6 Orchestration (Kubernetes) (tr.625)
    - 11.2 Hardware Virtualization (tr.626)
      - 11.2.1 Implementation (tr.627)
      - 11.2.2 Overhead (tr.628)
      - 11.2.3 Resource Controls (tr.634)
      - 11.2.4 Observability (tr.636)

### 13.8 Máy ảo, container và ảo hoá nhẹ ⬜

`prf-dam-may` · tuần 42 · ngày PRF-18

- **PRF-18: Đám mây: máy ảo, container và ảo hoá nhẹ**
  - Đọc [SP tr.644–679](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=644): Ch.11: Cloud Computing (11.2 tiếp, 11.3 OS Virtualization, 11.4–11.8)
    - 11.3 OS Virtualization (tr.644)
      - 11.3.1 Implementation (tr.646)
      - 11.3.2 Overhead (tr.649)
      - 11.3.3 Resource Controls (tr.652)
      - 11.3.4 Observability (tr.656)
    - 11.4 Lightweight Virtualization (tr.669)
      - 11.4.1 Implementation (tr.670)
      - 11.4.2 Overhead (tr.671)
      - 11.4.3 Resource Controls (tr.671)
      - 11.4.4 Observability (tr.671)
    - 11.5 Other Types (tr.673)
    - 11.6 Comparisons (tr.673)
    - 11.7 Exercises (tr.675)
    - 11.8 References (tr.676)

### 13.9 Benchmark ⬜

`prf-benchmark` · tuần 43 · ngày PRF-19

- **PRF-19: Benchmark**
  - Đọc [SP tr.680–709](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=680): Ch.12: Benchmarking
    - 12 Benchmarking (tr.680)
    - 12.1 Background (tr.681)
      - 12.1.1 Reasons (tr.681)
      - 12.1.2 Effective Benchmarking (tr.682)
      - 12.1.3 Benchmarking Failures (tr.684)
    - 12.2 Benchmarking Types (tr.690)
      - 12.2.1 Micro-Benchmarking (tr.690)
      - 12.2.2 Simulation (tr.692)
      - 12.2.3 Replay (tr.693)
      - 12.2.4 Industry Standards (tr.693)
    - 12.3 Methodology (tr.695)
      - 12.3.1 Passive Benchmarking (tr.695)
      - 12.3.2 Active Benchmarking (tr.696)
      - 12.3.3 CPU Profiling (tr.699)
      - 12.3.4 USE Method (tr.700)
      - 12.3.5 Workload Characterization (tr.701)
    - … và 8 mục nữa trong mục lục

### 13.10 perf, Ftrace, BPF và BCC ⬜

`prf-perf-ftrace` · tuần 43 · ngày PRF-20, PRF-21, PRF-22

- **PRF-20: perf**
  - Đọc [SP tr.710–743](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=710): Ch.13: perf
    - 13 perf (tr.710)
    - 13.1 Subcommands Overview (tr.711)
    - 13.2 One-Liners (tr.713)
    - 13.3 perf Events (tr.718)
    - 13.4 Hardware Events (tr.720)
      - 13.4.1 Frequency Sampling (tr.721)
    - 13.5 Software Events (tr.722)
    - 13.6 Tracepoint Events (tr.723)
    - 13.7 Probe Events (tr.724)
      - 13.7.1 kprobes (tr.724)
      - 13.7.2 uprobes (tr.726)
      - 13.7.3 USDT (tr.729)
    - 13.8 perf stat (tr.730)
      - 13.8.1 Options (tr.731)
      - 13.8.2 Interval Statistics (tr.732)
      - 13.8.3 Per-CPU Balance (tr.732)
    - … và 14 mục nữa trong mục lục
- **PRF-21: Ftrace**
  - Đọc [SP tr.744–779](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=744): Ch.14: Ftrace (14.1–14.11: tracefs, profiler, function tracing, tracepoints, kprobes, uprobes, function_graph, hwlat, hist triggers, trace-cmd)
    - 14 Ftrace (tr.744)
    - 14.1 Capabilities Overview (tr.745)
    - 14.2 tracefs (/sys) (tr.747)
      - 14.2.1 tracefs Contents (tr.748)
    - 14.3 Ftrace Function Profiler (tr.750)
    - 14.4 Ftrace Function Tracing (tr.752)
      - 14.4.1 Using trace (tr.752)
      - 14.4.2 Using trace_pipe (tr.754)
      - 14.4.3 Options (tr.755)
    - 14.5 Tracepoints (tr.756)
      - 14.5.1 Filter (tr.756)
      - 14.5.2 Trigger (tr.757)
    - 14.6 kprobes (tr.758)
      - 14.6.1 Event Tracing (tr.758)
      - 14.6.2 Arguments (tr.759)
      - 14.6.3 Return Values (tr.760)
    - … và 25 mục nữa trong mục lục
- **PRF-22: perf ftrace, perf-tools; BPF và BCC**
  - Đọc [SP tr.780–789](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=780): Ch.14: Ftrace (14.12–14.15: perf ftrace, perf-tools)
    - 14.12 perf ftrace (tr.780)
    - 14.13 perf-tools (tr.780)
      - 14.13.1 Tool Coverage (tr.781)
      - 14.13.2 Single-Purpose Tools (tr.782)
      - 14.13.3 Multi-Purpose Tools (tr.783)
      - 14.13.4 perf-tools One-Liners (tr.784)
      - 14.13.5 Example (tr.786)
      - 14.13.6 perf-tools vs. BCC/BPF (tr.786)
      - 14.13.7 Documentation (tr.787)
    - 14.14 Ftrace Documentation (tr.787)
    - 14.15 References (tr.788)
  - Đọc [SP tr.790–809](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=790): Ch.15: BPF (15.1 BCC, đầu 15.2 bpftrace)
    - 15 BPF (tr.790)
    - 15.1 BCC (tr.792)
      - 15.1.1 Installation (tr.793)
      - 15.1.2 Tool Coverage (tr.793)
      - 15.1.3 Single-Purpose Tools (tr.794)
      - 15.1.4 Multi-Purpose Tools (tr.796)
      - 15.1.5 One-Liners (tr.796)
      - 15.1.6 Multi-Tool Example (tr.798)
      - 15.1.7 BCC vs. bpftrace (tr.799)
      - 15.1.8 Documentation (tr.799)
    - 15.2 bpftrace (tr.800)
      - 15.2.1 Installation (tr.801)
      - 15.2.2 Tools (tr.801)
      - 15.2.3 One-Liners (tr.802)
      - 15.2.4 Programming (tr.805)

### 13.11 bpftrace ⬜

`prf-bpftrace` · tuần 43 · ngày PRF-23

- **PRF-23: bpftrace**
  - Đọc [SP tr.810–821](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=810): Ch.15: BPF (15.2 bpftrace tiếp, 15.3)
      - 15.2.4 Programming (tr.805)
      - 15.2.5 Reference (tr.813)
      - 15.2.6 Documentation (tr.820)
    - 15.3 References (tr.821)
  - Đọc [SP tr.842–847](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=842): Appendix C: bpftrace One-Liners
    - Appendix C: bpftrace One-Liners (tr.842)

### 13.12 Case study từ đầu đến cuối ⬜

`prf-case-study` · tuần 43 · ngày PRF-24

- **PRF-24: Tổng kết: một case study từ đầu đến cuối**
  - Đọc [SP tr.822–833](../sach/Systems%20Performance%202nd%20Ed%20%28Brendan%20Gregg%29.pdf#page=822): Ch.16: Case Study — An Unexplained Win
    - 16 Case Study (tr.822)
    - 16.1 An Unexplained Win (tr.822)
      - 16.1.1 Problem Statement (tr.822)
      - 16.1.2 Analysis Strategy (tr.823)
      - 16.1.3 Statistics (tr.823)
      - 16.1.4 Configuration (tr.825)
      - 16.1.5 PMCs (tr.827)
      - 16.1.6 Software Events (tr.828)
      - 16.1.7 Tracing (tr.829)
      - 16.1.8 Conclusion (tr.831)
    - 16.2 Additional Information (tr.831)
    - 16.3 References (tr.832)

