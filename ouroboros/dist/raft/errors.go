package raft

import "errors"

// ErrNotLeader: gửi lại cho leader (Status() trả leaderID).
var ErrNotLeader = errors.New("raft: node này không phải leader")

// ErrCompacted: entry đã bị cắt vào snapshot, phải gửi InstallSnapshot thay vì log.
var ErrCompacted = errors.New("raft: entry đã nằm trong snapshot")
