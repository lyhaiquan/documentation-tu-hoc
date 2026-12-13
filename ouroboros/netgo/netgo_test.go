package netgo

import (
	"bytes"
	"testing"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/internal/todo"
)

func TestFrameRoundTrip(t *testing.T) {
	var buf bytes.Buffer
	in := Frame{Op: OpPut, ReqID: 42, Payload: []byte("hello")}
	err := WriteFrame(&buf, in)
	todo.SkipIfNotImpl(t, err)
	if err != nil {
		t.Fatal(err)
	}
	out, err := ReadFrame(&buf)
	if err != nil {
		t.Fatal(err)
	}
	if out.Op != in.Op || out.ReqID != in.ReqID || !bytes.Equal(out.Payload, in.Payload) {
		t.Fatalf("round trip sai: %+v", out)
	}
}

// TestReadFrameOneByteAtATime: mô phỏng mạng thật trả từng byte một.
// Gợi ý: testing/iotest.OneByteReader.
func TestReadFrameOneByteAtATime(t *testing.T) {
	t.Skip("TODO(Quân): viết test này sau khi ReadFrame chạy được")
}

func FuzzReadFrame(f *testing.F) {
	f.Fuzz(func(t *testing.T, b []byte) {
		_, _ = ReadFrame(bytes.NewReader(b))
	})
}
