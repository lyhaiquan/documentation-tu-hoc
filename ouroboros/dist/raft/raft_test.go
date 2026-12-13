package raft

// Bộ test chấm điểm của Raft nằm ở raft_cluster_test.go (package raft_test) và
// dùng cụm giả dist/raft/rafttest. Chạy: make test-raft, make chaos-raft.
//
// Test đơn vị cho từng hàm (Storage, HandleRequestVote, HandleAppendEntries) nằm
// ở raft_unit_test.go.
