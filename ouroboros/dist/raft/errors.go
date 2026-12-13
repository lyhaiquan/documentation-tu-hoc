package raft

import "errors"

// ErrNotLeader: gửi lại cho leader (Status() trả leaderID).
var ErrNotLeader = errors.New("raft: node này không phải leader")
