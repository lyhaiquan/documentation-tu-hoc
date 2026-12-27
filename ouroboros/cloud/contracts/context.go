package contracts

import "context"

type ctxKey int

const (
	keyPrincipal ctxKey = iota
	keyRequestID
)

// WithPrincipal / PrincipalFrom gắn và lấy Principal trong context.
func WithPrincipal(ctx context.Context, p Principal) context.Context {
	return context.WithValue(ctx, keyPrincipal, p)
}

func PrincipalFrom(ctx context.Context) (Principal, bool) {
	p, ok := ctx.Value(keyPrincipal).(Principal)
	return p, ok
}

// WithRequestID / RequestIDFrom — request ID đi xuyên mọi service để lần vết.
func WithRequestID(ctx context.Context, id string) context.Context {
	return context.WithValue(ctx, keyRequestID, id)
}

func RequestIDFrom(ctx context.Context) string {
	s, _ := ctx.Value(keyRequestID).(string)
	return s
}
