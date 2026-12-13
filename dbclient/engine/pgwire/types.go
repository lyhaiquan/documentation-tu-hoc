package pgwire

import "fmt"

// Bảng OID của các kiểu dựng sẵn hay gặp (pg_type.oid). Viết sẵn; kiểu không có
// trong bảng (domain, enum, kiểu người dùng) lấy tên từ catalog.
var typeNames = map[uint32]string{
	16: "bool", 17: "bytea", 18: "char", 19: "name", 20: "int8", 21: "int2",
	23: "int4", 25: "text", 26: "oid", 114: "json", 142: "xml", 700: "float4",
	701: "float8", 1042: "bpchar", 1043: "varchar", 1082: "date", 1083: "time",
	1114: "timestamp", 1184: "timestamptz", 1186: "interval", 1266: "timetz",
	1700: "numeric", 2950: "uuid", 3802: "jsonb", 1009: "text[]", 1007: "int4[]",
	1016: "int8[]", 869: "inet", 650: "cidr", 829: "macaddr",
}

// TypeName trả tên kiểu theo OID, hoặc "oid:<số>" nếu chưa biết.
func TypeName(oid uint32) string {
	if n, ok := typeNames[oid]; ok {
		return n
	}
	return fmt.Sprintf("oid:%d", oid)
}
