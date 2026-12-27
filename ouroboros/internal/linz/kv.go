package linz

import "fmt"

// KVInput là một lệnh lên kho khóa–giá trị.
type KVInput struct {
	Op    string // "get", "put", "append"
	Key   string
	Value string
}

// KV là mô hình kho khóa–giá trị: get trả giá trị hiện tại ("" nếu chưa có), put
// ghi đè, append nối thêm. Output của get là string; của put và append bị bỏ qua.
// Lịch sử được chia theo khóa vì các khóa độc lập nhau (tính chất cục bộ của
// linearizability).
var KV = Model{
	Partition: func(ops []Op) [][]Op {
		byKey := map[string][]Op{}
		var keys []string
		for _, op := range ops {
			k := op.Input.(KVInput).Key
			if _, ok := byKey[k]; !ok {
				keys = append(keys, k)
			}
			byKey[k] = append(byKey[k], op)
		}
		out := make([][]Op, 0, len(keys))
		for _, k := range keys {
			out = append(out, byKey[k])
		}
		return out
	},
	Init: func() any { return "" },
	Step: func(state, input, output any, pending bool) (bool, any) {
		s := state.(string)
		in := input.(KVInput)
		switch in.Op {
		case "get":
			if pending {
				return true, s
			}
			out, _ := output.(string)
			return out == s, s
		case "put":
			return true, in.Value
		case "append":
			return true, s + in.Value
		}
		return false, s
	},
	Key: func(state any) string { return state.(string) },
	Describe: func(op Op) string {
		in := op.Input.(KVInput)
		switch in.Op {
		case "get":
			if op.Pending {
				return fmt.Sprintf("get(%s) → ?", in.Key)
			}
			return fmt.Sprintf("get(%s) → %q", in.Key, op.Output)
		default:
			return fmt.Sprintf("%s(%s, %q)", in.Op, in.Key, in.Value)
		}
	},
}
