package store

// Danh sách hàm mà từng nhóm test cần. Còn hàm nào trống → test báo CHƯA LÀM
// (todotest.Requires) thay vì đỏ. Xem `make todo-list` để biết hàm nào chưa có test.

func with(base []string, extra ...string) []string {
	return append(append([]string(nil), base...), extra...)
}

var codecFuncs = []string{"store:encodeRecord", "store:decodeRecord"}

var walFuncs = with(codecFuncs, "store:OpenWAL", "store:WAL.AppendRecord", "store:WAL.Sync", "store:WAL.Replay")

var pageFuncs = []string{
	"store:Page.InsertCell", "store:Page.SearchSlot", "store:Page.Cell",
	"store:Page.DeleteCell", "store:Page.Compact",
}

var checksumFuncs = []string{"store:Page.SealChecksum", "store:Page.VerifyChecksum"}

var poolFuncs = with(with(pageFuncs, checksumFuncs...),
	"store:NewBufferPool", "store:BufferPool.Fetch", "store:BufferPool.NewPage",
	"store:BufferPool.Unpin", "store:BufferPool.evict", "store:BufferPool.FlushAll",
)

// Store chạy B-Tree: đủ mọi lớp từ WAL tới cây.
var btreeStoreFuncs = with(with(walFuncs, poolFuncs...),
	"store:Recover", "store:OpenBTree", "store:BTree.Lookup", "store:BTree.Insert",
	"store:BTree.split", "store:BTree.Remove", "store:BTree.Range",
)

// Store chạy LSM.
var lsmStoreFuncs = with(walFuncs,
	"store:Recover", "store:OpenLSM", "store:LSM.Insert", "store:LSM.Remove",
	"store:LSM.Lookup", "store:LSM.Range", "store:LSM.compact",
)

func engineFuncs(e Engine) []string {
	if e == EngineLSM {
		return lsmStoreFuncs
	}
	return btreeStoreFuncs
}
