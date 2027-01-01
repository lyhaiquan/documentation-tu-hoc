package dce

import "testing"

func mix(x uint64) uint64 {
	x ^= x >> 30
	x *= 0xbf58476d1ce4e5b9
	x ^= x >> 27
	x *= 0x94d049bb133111eb
	return x ^ x>>31
}

var sink uint64
var inputs = [4]uint64{42, 1007, 99999, 123456789}

func BenchmarkBad(b *testing.B) {
	for i := 0; i < b.N; i++ {
		mix(42)
	}
}

func BenchmarkConst(b *testing.B) {
	var s uint64
	for i := 0; i < b.N; i++ {
		s += mix(42)
	}
	sink = s
}

func BenchmarkGood(b *testing.B) {
	var s uint64
	for i := 0; i < b.N; i++ {
		s += mix(inputs[i&3])
	}
	sink = s
}

func BenchmarkLoop(b *testing.B) {
	for b.Loop() {
		mix(42)
	}
}
