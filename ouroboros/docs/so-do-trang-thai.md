# Sơ đồ trạng thái

Sáu máy trạng thái trong khung. Mỗi sơ đồ vẽ đúng theo comment trong code và
`ouroboros-SPEC.md`. Cạnh nào khung chưa có mà mình thêm vào thì nhãn ghi rõ
**(đề xuất mới)**, Quân quyết giữ hay bỏ. Mở bằng GitHub hoặc `docs/doc-sach.html`
(tab "Sơ đồ và CSDL") để xem thành hình.

Dưới mỗi sơ đồ có 1 đến 2 câu hỏi tự kiểm tra, trả lời ngay sau "Đáp:" như ở code.

## 1. Vai trò của node Raft

Code: `dist/raft/types.go` (kiểu `Role`, `Config`), `dist/raft/raft.go`
(`Run`, `startElection`, `HandleRequestVote`, `HandleAppendEntries`).
Nguồn: bài báo Raft §5.2 Leader election, Hình 4.

```mermaid
stateDiagram-v2
    [*] --> Follower: khởi động, đọc term và votedFor từ Storage
    Follower --> Candidate: hết election timeout (150 đến 300 ms ngẫu nhiên) mà không nghe leader
    Candidate --> Candidate: hết timeout vì chia phiếu, tăng term, bầu lại
    Candidate --> Leader: nhận phiếu của đa số (tính cả phiếu của mình)
    Candidate --> Follower: nhận AppendEntries của leader có term lớn hơn hoặc bằng
    Leader --> Follower: thấy term lớn hơn trong bất kỳ RPC hay reply nào
    Follower --> Follower: nhận heartbeat, đặt lại timeout

    note right of Leader
        gửi heartbeat mỗi HeartbeatInterval (50 ms)
        nhân bản log, tăng commitIndex khi đa số đã có
    end note
```

Câu hỏi:

1. [luồng] Vì sao Candidate thấy term **bằng** term của mình trong AppendEntries
   thì lùi về Follower, còn thấy term bằng trong RequestVote thì không?
   Đáp:
2. [bug] Nếu lưu `votedFor` vào đĩa SAU khi đã trả lời "đồng ý" qua mạng, rồi
   crash ngay sau đó, cụm có thể có hai leader cùng term không? Vẽ lại kịch bản.
   Đáp:

## 2. Vòng đời instance (Compute)

Code: `cloud/compute/state.go` (năm trạng thái và hàm `Transition`),
`cloud/compute/compute.go` (`CreateInstance`, `DeleteInstance`),
`cloud/compute/saga.go`. STOPPED và FAILED là trạng thái cuối.

```mermaid
stateDiagram-v2
    [*] --> PENDING: CreateInstance ghi PENDING cùng outbox InstanceRequested
    PENDING --> RUNNING: Saga xong Reserve và Runtime.Create, ghi IP, phát InstanceStarted
    PENDING --> FAILED: Saga lỗi hoặc hết quota, chạy bù xong, phát InstanceFailed
    RUNNING --> STOPPING: DeleteInstance, ghi outbox
    STOPPING --> STOPPED: Saga xóa container, nhả quota, phát InstanceStopped
    RUNNING --> FAILED: (đề xuất mới) Runtime báo container chết
    STOPPED --> [*]
    FAILED --> [*]
```

Hai chỗ khung còn để Quân quyết, nên chưa vẽ thành cạnh:

- `RUNNING → RUNNING` (nhận sự kiện trùng): hợp lệ vì idempotent, hay trả lỗi?
- `PENDING → STOPPING` (người dùng xóa khi Saga còn chạy): cho phép hay trả 409?

Câu hỏi:

1. [luồng] Với từng cạnh, ai gây ra nó: người dùng, Saga, hay Runtime? Cạnh nào
   có thể tới hai lần vì sự kiện được giao lại?
   Đáp:
2. [bug] Saga đọc instance thấy PENDING, đi gọi Runtime.Create mất 5 s. Trong lúc
   đó người dùng xóa. Trường `Version` giúp phát hiện chuyện này ở bước nào?
   Đáp:

## 3. Saga tạo instance, có bù trừ

Code: `cloud/compute/saga.go` (`OnInstanceRequested`, `OnInstanceStopping`), `cloud/quota/quota.go`
(`Reserve`, `Release`), `contracts.Runtime`. SPEC mục "Thuê một container là một
Saga". Bước 4 là bước xoay (pivot): qua nó rồi thì không bù nữa.

```mermaid
flowchart TD
    S1["1. Compute: InTx ghi PENDING và outbox InstanceRequested"] --> R["Relay đẩy sự kiện lên bus"]
    R --> H{"Saga đọc instance: đã RUNNING hay FAILED?"}
    H -->|rồi| X["Dừng, việc này đã xong, trả nil"]
    H -->|chưa| S2["2. Quota.Reserve, ID giữ chỗ = instance ID"]
    S2 -->|ErrQuotaExceeded hoặc lỗi| F["Ghi FAILED và Reason, phát InstanceFailed"]
    S2 -->|ok| S3["3. Runtime.Create, idempotent theo InstanceID"]
    S3 -->|lỗi hoặc timeout| C2["Bù bước 2: Quota.Release"]
    C2 --> F
    S3 -->|ok, có IP| S4["4. InTx: Transition sang RUNNING, ghi IP, phát InstanceStarted"]
    S4 -->|ErrConflict vì Version đổi| C3["Bù bước 3: Runtime.Delete"]
    C3 --> C2
    S4 -->|ok| B["Billing bắt đầu tính tiền"]
```

Saga xóa đi theo chiều ngược lại (comment của `DeleteInstance`): `RUNNING → STOPPING`
cùng outbox, Saga (`OnInstanceStopping`) gọi `Runtime.Delete`, rồi `Quota.Release`, rồi `STOPPED` và
`InstanceStopped`.

Câu hỏi:

1. [luồng] Bước bù `Quota.Release` cũng lỗi (Quota đang sập). Saga nên làm gì:
   bỏ qua, thử lại có backoff, hay để sự kiện được giao lại? Vì sao Release phải
   idempotent?
   Đáp:
2. [phương pháp] SPEC đòi "giết Runtime giữa bước 3 → không còn container mồ côi".
   Viết test tiêm lỗi này bằng `fakes.Runtime` thế nào?
   Đáp:

## 4. Circuit breaker

Code: `cloud/resilience/resilience.go` (`Breaker`, `Do`). Trường `state` đang là
số: 0 closed, 1 open, 2 half-open.

```mermaid
stateDiagram-v2
    [*] --> Closed
    Closed --> Closed: gọi thành công, failures = 0
    Closed --> Open: lỗi hạ tầng liên tiếp đạt MaxFailures, ghi openedAt
    Open --> Open: chưa hết OpenTimeout, trả ErrOpen ngay
    Open --> HalfOpen: hết OpenTimeout, cho MỘT lời gọi thử
    HalfOpen --> Closed: lời gọi thử thành công
    HalfOpen --> Open: lời gọi thử lỗi, đặt lại openedAt

    note right of HalfOpen
        lời gọi khác tới lúc này vẫn nhận ErrOpen
    end note
```

Câu hỏi:

1. [bug] Đếm cả lỗi 400 và 404 là thất bại thì mạch sẽ mở trong tình huống nào
   dù service đích vẫn khỏe?
   Đáp:
2. [phương pháp] Test chuyển Open sang HalfOpen mà không `time.Sleep` bằng cách
   nào? (gợi ý: trường `Now`)
   Đáp:

## 5. Trạng thái thành viên trong gossip (SWIM)

Code: `dist/gossip/gossip.go` (`Run` và `merge`). Quy tắc gộp:
incarnation cao hơn thắng; cùng incarnation thì Dead > Suspect > Alive.

```mermaid
stateDiagram-v2
    [*] --> Alive: tham gia cụm
    Alive --> Suspect: ping và IndirectK ping-req đều không có ack
    Suspect --> Alive: chính node đó phát Alive với incarnation lớn hơn (tự minh oan)
    Suspect --> Dead: hết SuspectTimeout mà không ai minh oan
    Alive --> Dead: nhận tin Dead với incarnation bằng hoặc lớn hơn
    Dead --> Alive: (đề xuất mới) node khởi động lại, tham gia với incarnation mới
```

Câu hỏi:

1. [luồng] Node A nghe tin "B đang Suspect". Nếu A chính là B thì A làm gì, và
   vì sao phải tăng incarnation chứ không chỉ phát lại Alive?
   Đáp:
2. [bug] Cho Alive cùng incarnation thắng Suspect thì điều gì xảy ra với một node
   chết thật?
   Đáp:

## 6. Một dòng outbox

Code: `cloud/outbox/outbox.go` (`Relay.Run`, `Store`, `Dedup`, `Idempotent`).
Relay quét `Pending(limit)`, gửi theo thứ tự, `MarkSent` những cái đã gửi.

```mermaid
stateDiagram-v2
    [*] --> ChuaGui: Emit trong CÙNG transaction với thay đổi nghiệp vụ
    ChuaGui --> ChuaGui: Publish lỗi, dừng lô để giữ thứ tự, quét lại sau
    ChuaGui --> ChuaGui: Publish xong nhưng MarkSent lỗi, lần sau gửi LẠI
    ChuaGui --> DaGui: Publish xong và MarkSent xong
    DaGui --> [*]: (đề xuất mới) tác vụ dọn xóa dòng đã gửi quá N ngày

    note right of ChuaGui
        chạy 2 bản relay thì khóa dòng bằng
        SELECT ... FOR UPDATE SKIP LOCKED
        hoặc chỉ leader chạy relay
    end note
```

Phía nhận, `Idempotent` bọc handler: `Seen(group, eventID)` thì bỏ qua; chưa thì
xử lý và `Mark` trong cùng transaction. Vì vậy gửi lại là chấp nhận được.

Câu hỏi:

1. [luồng] Vì sao "gửi ít nhất một lần + khử trùng ở phía nhận" lại dễ làm đúng
   hơn "gửi đúng một lần"?
   Đáp:
2. [bug] Dọn dòng `DaGui` quá sớm có ảnh hưởng gì không, khi bus đã nhận sự kiện
   rồi? Còn dọn bảng `processed_events` quá sớm thì sao?
   Đáp:
