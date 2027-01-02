package store

import (
	"errors"
	"sync"
)

// ErrNotFound trả về khi key không có trong store.
var ErrNotFound = errors.New("store: không tìm thấy key")

// ErrClosed trả về khi gọi vào store đã đóng.
var ErrClosed = errors.New("store: đã đóng")

// KV là giao diện công khai của ouro-store. Cố ý nhỏ (SPEC: "mọi độ phức tạp nằm
// bên dưới, không lộ ra ngoài"). Lớp trên (ouro-dist, ouro-cloud) chỉ biết KV.
type KV interface {
	Put(key, val []byte) error
	Get(key []byte) ([]byte, error)
	Delete(key []byte) error
	// Scan trả các cặp có from <= key < to theo thứ tự tăng dần.
	Scan(from, to []byte) (Iterator, error)
	Close() error
}

// Iterator duyệt kết quả Scan. Cách dùng:
//
//	for it.Next() { use(it.Key(), it.Value()) }
//	if err := it.Err(); err != nil { ... }
type Iterator interface {
	Next() bool
	Key() []byte
	Value() []byte
	Err() error
	Close() error
}

// Engine chọn chỉ mục bên dưới.
type Engine int

const (
	EngineBTree Engine = iota
	EngineLSM
)

// Options là cấu hình khi mở store. Mỗi trường là một quyết định thiết kế
// SPEC bảo ghi vào docs/ (page size, fsync policy...).
type Options struct {
	Engine         Engine
	PageSize       int  // mặc định 4096. Câu hỏi: vì sao không 512 hay 64 KB?
	BufferPages    int  // số trang buffer pool giữ trong RAM
	SyncEveryWrite bool // true: fsync mỗi Put. false: group commit
	GroupCommitMax int  // số bản ghi tối đa gom vào một lần fsync
}

// DefaultOptions trả cấu hình mặc định.
func DefaultOptions() Options {
	return Options{Engine: EngineBTree, PageSize: 4096, BufferPages: 1024, GroupCommitMax: 64}
}

// index là thứ BTree và LSM cùng phải làm được, để Store đổi engine mà không đổi code.
type index interface {
	Insert(key, val []byte) error
	Lookup(key []byte) ([]byte, error)
	Remove(key []byte) error
	Range(from, to []byte) (Iterator, error)
	Close() error
}

// Store nối WAL với một index. Phần nối này viết sẵn; phần lõi nằm trong từng lớp.
type Store struct {
	mu     sync.RWMutex // một writer, nhiều reader (SPEC: "nhiều reader + một writer")
	opts   Options
	wal    *WAL
	idx    index
	closed bool
}

var _ KV = (*Store)(nil)

// Open mở (hoặc tạo) store ở thư mục dir: mở WAL, dựng index, rồi chạy Recover
// để đưa index về đúng trạng thái đã ack trước lần tắt cuối.
func Open(dir string, opts Options) (*Store, error) {
	w, err := OpenWAL(dir+"/wal.log", opts)
	if err != nil {
		return nil, err
	}
	var idx index
	switch opts.Engine {
	case EngineLSM:
		idx, err = OpenLSM(dir, opts)
	default:
		var pool *BufferPool
		pool, err = NewBufferPool(dir+"/data.db", opts.PageSize, opts.BufferPages)
		if err == nil {
			idx, err = OpenBTree(pool)
		}
	}
	if err != nil {
		w.Close()
		return nil, err
	}
	if err := Recover(w, idx); err != nil {
		w.Close()
		idx.Close()
		return nil, err
	}
	return &Store{opts: opts, wal: w, idx: idx}, nil
}

// Put: WAL trước, index sau. Thứ tự này là cả nấc 5 trong KIEN-TRUC.
func (s *Store) Put(key, val []byte) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.closed {
		return ErrClosed
	}
	if _, err := s.wal.AppendRecord(Record{Op: OpPut, Key: key, Value: val}); err != nil {
		return err
	}
	if err := s.wal.Sync(); err != nil {
		return err
	}
	return s.idx.Insert(key, val)
}

// Get chỉ đọc index; WAL không tham gia đường đọc.
func (s *Store) Get(key []byte) ([]byte, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	if s.closed {
		return nil, ErrClosed
	}
	return s.idx.Lookup(key)
}

// Delete ghi bản ghi xóa (tombstone) vào WAL rồi gỡ khỏi index.
func (s *Store) Delete(key []byte) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.closed {
		return ErrClosed
	}
	if _, err := s.wal.AppendRecord(Record{Op: OpDelete, Key: key}); err != nil {
		return err
	}
	if err := s.wal.Sync(); err != nil {
		return err
	}
	return s.idx.Remove(key)
}

// Scan duyệt khoảng [from, to).
func (s *Store) Scan(from, to []byte) (Iterator, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	if s.closed {
		return nil, ErrClosed
	}
	return s.idx.Range(from, to)
}

// Close đóng index rồi WAL. Câu hỏi cho Quân: có cần checkpoint trước khi đóng không?
func (s *Store) Close() error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.closed {
		return nil
	}
	s.closed = true
	return errors.Join(s.idx.Close(), s.wal.Close())
}
