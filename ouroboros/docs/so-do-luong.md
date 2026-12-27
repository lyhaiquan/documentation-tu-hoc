# Sơ đồ luồng (sequence)

Sáu luồng chính, vẽ theo comment "Luồng:" trong code và SPEC. Tên hàm trong sơ
đồ là tên thật trong khung, để Quân tìm thẳng tới chỗ cần viết. Chỗ nào khung
chưa có thì ghi **(đề xuất mới)**.

## 1. Tạo một instance

Thứ tự thật trong khung khác thứ tự "Gateway → IAM → Quota → Compute → run" một
chút: Compute ghi PENDING và trả 202 trước, rồi Saga mới gọi Quota và Runtime
(chạy sau, qua sự kiện). Vì vậy người dùng không phải chờ container khởi động.

Code: `cloud/gateway/gateway.go` (`New` = RequestID → Auth → rate limit → Router),
`cloud/iam/iam.go` (`Authenticate`), `cloud/compute/compute.go` (`CreateInstance`),
`cloud/outbox/outbox.go` (`Relay.Run`), `cloud/compute/saga.go`
(`OnInstanceRequested`), `cloud/quota/quota.go` (`Reserve`), `contracts.Runtime`
(`run/` khi tự viết xong), `cloud/billing/billing.go` (`OnEvent`).

```mermaid
sequenceDiagram
    autonumber
    actor U as Người dùng
    participant GW as Gateway
    participant IAM
    participant CP as Compute
    participant CDB as DB Compute
    participant RL as Outbox relay
    participant BUS as EventBus (Kafka)
    participant SG as Saga
    participant Q as Quota
    participant RT as Runtime (Docker, sau là ouro-run)
    participant BL as Billing

    U->>GW: POST /v1/instances, Bearer token
    GW->>GW: RequestID, rồi Auth, rồi token bucket
    GW->>IAM: Authenticate(bearer)
    IAM-->>GW: Principal (ProjectID, Role)
    GW->>CP: CreateInstance(p, req)
    CP->>CDB: InTx: Insert PENDING và Emit InstanceRequested
    CDB-->>CP: commit
    CP-->>U: 202 Accepted, instance PENDING
    loop mỗi Interval
        RL->>CDB: Pending(Batch)
        RL->>BUS: Publish theo thứ tự
        RL->>CDB: MarkSent(ids)
    end
    BUS->>SG: InstanceRequested
    SG->>Q: Reserve(ID = instance ID)
    alt hết quota
        Q-->>SG: ErrQuotaExceeded
        SG->>CDB: InTx: FAILED và Emit InstanceFailed
    else giữ chỗ được
        Q-->>SG: ok
        SG->>RT: Create(ContainerSpec)
        alt Runtime lỗi hoặc timeout
            SG->>Q: Release(instance ID) để bù
            SG->>CDB: InTx: FAILED và Emit InstanceFailed
        else chạy được
            RT-->>SG: ContainerInfo có IP
            SG->>CDB: InTx: RUNNING, IP, Emit InstanceStarted
            BUS->>BL: InstanceStarted (qua relay)
            BL->>BL: OpenRecord, Start = thời điểm xảy ra
        end
    end
    U->>GW: GET /v1/instances/id
    GW->>CP: GetInstance
    CP-->>U: RUNNING và IP
```

Câu hỏi:

1. [luồng] Vì sao Compute trả 202 ngay sau bước ghi PENDING thay vì chờ container
   chạy rồi trả 201? Người dùng biết khi nào xong bằng cách nào?
   Đáp:
2. [bug] Relay đã Publish nhưng crash trước MarkSent, sự kiện đi hai lần. Ở bước
   nào trong sơ đồ thì lần thứ hai bị chặn, và nhờ đâu?
   Đáp:

## 2. Tải một object lên

Code: `cloud/object/object.go` (`PutObject`), `contracts.BlobBackend`
(`cloud/adapters/localblob` bây giờ, `ouro-store` sau Phase 2 theo SPEC),
`cloud/quota/quota.go` (`Reserve`).

```mermaid
sequenceDiagram
    autonumber
    actor U as Người dùng
    participant GW as Gateway
    participant OB as Object
    participant Q as Quota
    participant BB as BlobBackend (file local, sau là ouro-store)
    participant ODB as DB Object
    participant RL as Relay và bus
    participant BL as Billing

    U->>GW: PUT /v1/buckets/b/objects/k (luồng byte)
    GW->>OB: PutObject(p, bucket, key, r) sau Auth
    OB->>OB: kiểm tên, bọc r bằng LimitReader(MaxSize+1)
    OB->>Q: Reserve dung lượng
    OB->>BB: Put dưới BlobKey MỚI, ghi tệp tạm rồi rename
    alt client ngắt hoặc quá cỡ
        OB->>BB: xóa tệp tạm
        OB->>Q: Release
        OB-->>U: lỗi 400 hoặc 413
    else ghi xong
        OB->>ODB: InTx: Put meta và Emit ObjectStored
        opt ghi đè khóa cũ
            OB->>BB: Delete blob cũ, SAU khi meta mới đã commit
        end
        OB-->>U: 200 và Meta (SHA256, Size)
        RL->>BL: ObjectStored, mở bản ghi usage kiểu object
    end
```

Câu hỏi:

1. [bug] Blob đã ghi xong nhưng `Repo.Put` lỗi. Còn lại thứ gì trên đĩa, và ai dọn
   nó? (khung gọi đây là blob mồ côi)
   Đáp:
2. [luồng] Vì sao xóa blob cũ SAU khi meta mới commit, không phải trước?
   Đáp:

## 3. Tính tiền: outbox → Kafka → Billing

Code: `cloud/outbox/outbox.go` (`Relay.Run`, `Idempotent`),
`cloud/adapters/kafka/doc.go`, `cloud/billing/billing.go` (`OnEvent`, `Price`,
`IssueInvoice`).

```mermaid
sequenceDiagram
    autonumber
    participant CDB as DB Compute (outbox)
    participant RL as Relay
    participant K as Kafka, topic compute.instance
    participant ID as Idempotent (Dedup)
    participant BL as Billing
    participant BDB as DB Billing

    RL->>CDB: Pending(Batch)
    RL->>K: Publish, khóa partition = AggregateID
    RL->>CDB: MarkSent
    K->>ID: InstanceStarted (consumer group billing)
    ID->>BDB: Seen(group, eventID)?
    alt đã xử lý
        ID-->>K: bỏ qua, commit offset
    else lần đầu
        ID->>BL: OnEvent
        BL->>BDB: InTx: OpenRecord và Mark(eventID)
        ID-->>K: commit offset sau khi xử lý xong
    end
    Note over K,BL: InstanceStopped đi đường giống hệt, Billing gọi CloseRecord(End = payload.At)
    BL->>BDB: cuối kỳ: Records(project, from, to)
    BL->>BL: Price từng bản ghi, cộng VND int64, làm tròn một lần
    BL->>BDB: SaveInvoice và Emit InvoiceIssued (một tx)
```

Câu hỏi:

1. [luồng] Vì sao khóa partition là `AggregateID` (instance ID)? Nếu chọn ngẫu
   nhiên thì Billing có thể gặp ca nào?
   Đáp:
2. [bug] Commit offset TRƯỚC khi ghi DB Billing thì crash ở giữa mất gì? Commit
   SAU thì sao?
   Đáp:

## 4. Ghi một khóa trong ouro-store qua WAL

Code: `store/store.go` (`Put`, viết sẵn), `store/wal.go` (`AppendRecord`, `Sync`,
`encodeRecord`), `store/btree.go` hoặc `store/lsm.go` (`Insert`).

```mermaid
sequenceDiagram
    autonumber
    participant C as Người gọi
    participant S as Store
    participant W as WAL
    participant K as Kernel (page cache)
    participant D as Đĩa
    participant X as Index (B-Tree hoặc LSM)

    C->>S: Put(key, val)
    S->>S: mu.Lock (một writer)
    S->>W: AppendRecord(OpPut, key, val)
    W->>W: encodeRecord: crc32, len, op, key, value
    W->>K: write(2), gán LSN, tăng nextLSN
    S->>W: Sync()
    W->>D: fsync(2), gom nhóm nếu nhiều người cùng chờ
    D-->>W: bền vững
    S->>X: Insert(key, val)
    S->>S: mu.Unlock
    S-->>C: nil, đã ack
```

Câu hỏi:

1. [luồng] Vì sao ghi WAL trước rồi mới Insert vào index? Đổi thứ tự thì crash
   ở giữa sẽ thấy gì sau khi mở lại?
   Đáp:
2. [phương pháp] `Store.Put` giữ `mu` suốt lúc `Sync`. Như vậy group commit trong
   `WAL.Sync` có còn gom được gì không? Muốn gom thật thì đổi chỗ nào?
   Đáp:

## 5. Raft: bầu leader rồi nhân bản log

Code: `dist/raft/raft.go` (`Run`, `startElection`, `HandleRequestVote`,
`broadcastAppend`, `HandleAppendEntries`, `advanceCommit`, `Propose`).
Nguồn: bài báo Raft §5.2 và §5.3.

```mermaid
sequenceDiagram
    autonumber
    participant A as Node A
    participant B as Node B
    participant C as Node C
    actor CL as Client

    Note over A: hết election timeout, thành Candidate, term = 2
    A->>A: SaveState(term 2, votedFor A)
    par xin phiếu
        A->>B: RequestVote(term 2, lastLogIndex, lastLogTerm)
    and
        A->>C: RequestVote(term 2, lastLogIndex, lastLogTerm)
    end
    B->>B: log của A mới ít nhất bằng mình? SaveState(2, A)
    B-->>A: VoteGranted
    C-->>A: VoteGranted
    Note over A: 3 phiếu trên 3, thành Leader, gửi heartbeat ngay
    CL->>A: Propose(cmd)
    A->>A: Append Entry(index 5, term 2)
    par nhân bản
        A->>B: AppendEntries(prevLogIndex 4, prevLogTerm, entries, leaderCommit)
    and
        A->>C: AppendEntries(prevLogIndex 4, prevLogTerm, entries, leaderCommit)
    end
    B->>B: khớp prevLog? Append, fsync
    B-->>A: Success
    Note over A: đa số đã có index 5 và entry thuộc term 2, advanceCommit lên 5
    A->>A: áp vào FSM
    A-->>CL: kết quả
    C-->>A: Success (trễ, vẫn được ghi nhận)
    A->>B: heartbeat mang leaderCommit = 5
    B->>B: áp index 5 vào FSM
```

Câu hỏi:

1. [luồng] Vì sao leader chỉ được commit entry của term hiện tại bằng cách đếm
   bản sao? (gợi ý: Hình 8 trong bài báo)
   Đáp:
2. [bug] B trả `Success: false` vì không khớp `prevLogTerm`. Leader dùng
   `ConflictTerm` và `ConflictIndex` để lùi `nextIndex` thế nào cho nhanh?
   Đáp:

## 6. Khôi phục sau crash

Code: `store/store.go` (`Open`, viết sẵn), `store/wal.go` (`OpenWAL`, `Replay`),
`store/recovery.go` (`Recover`, `Checkpoint`). Phần Raft: `dist/raft/raft.go`
(`NewNode`) và `dist/raft/storage_file.go` (`LoadState`, `LoadSnapshot`).

```mermaid
sequenceDiagram
    autonumber
    participant P as Tiến trình mới
    participant S as store.Open
    participant W as WAL
    participant X as Index
    participant R as Recover

    P->>S: Open(dir, opts)
    S->>W: OpenWAL(dir/wal.log)
    W->>W: quét decodeRecord tới bản ghi hợp lệ cuối
    W->>W: CRC sai hay thiếu byte ở đuôi thì Truncate, không coi là lỗi
    S->>X: OpenBTree(pool) hoặc OpenLSM
    S->>R: Recover(w, idx)
    R->>R: đọc LSN checkpoint gần nhất
    R->>W: Replay(from = LSN checkpoint)
    loop từng bản ghi
        W-->>R: Record
        R->>X: OpPut thì Insert, OpDelete thì Remove (chỉ khi LSN lớn hơn pageLSN)
    end
    R-->>S: nil
    S-->>P: Store sẵn sàng, đúng trạng thái đã ack
    Note over P: Node Raft khởi động lại: LoadState (term, votedFor), LoadSnapshot, đọc log, vào Follower
```

Câu hỏi:

1. [luồng] Đuôi WAL hỏng sau crash là chuyện bình thường, còn bản ghi hỏng ở
   GIỮA log thì không. Vì sao hai ca này phải xử lý khác nhau?
   Đáp:
2. [phương pháp] Test "1000 lần kill -9 không mất dữ liệu đã ack" kiểm được gì và
   không kiểm được gì so với mất điện thật?
   Đáp:
