package pgwire

import (
	"context"
	"fmt"
	"net/url"
	"strconv"
	"strings"

	"github.com/lyhaiquan/documentation-tu-hoc/dbclient/engine/driver"
)

// pgDriver nối pgwire vào driver/. Phần nối dây, viết sẵn: chỉ gọi các hàm của
// Quân ở trên.
type pgDriver struct{}

func init() { driver.Register(pgDriver{}) }

func (pgDriver) Name() string { return "postgres" }

func (pgDriver) Open(ctx context.Context, cfg driver.Config) (driver.Conn, error) {
	c, err := Connect(ctx, cfg)
	if err != nil {
		return nil, err
	}
	return conn{c}, nil
}

type conn struct{ *Conn }

func (c conn) Exec(ctx context.Context, sql string) ([]driver.Result, error) {
	return c.SimpleQuery(ctx, sql)
}

func (c conn) Query(ctx context.Context, sql string, args []driver.Value, pageSize int) (driver.Cursor, error) {
	p, err := c.Conn.Query(ctx, sql, args, pageSize)
	if err != nil {
		return nil, err
	}
	return p, nil
}

func (c conn) Cancel(ctx context.Context) error {
	return SendCancel(ctx, c.cfg.Addr(), c.pid, c.secret)
}

// ParseDSN đọc "postgres://user:pass@host:port/db?sslmode=disable&application_name=x".
// Viết sẵn (chỉ là đọc URL), dùng cho test và dòng lệnh.
func ParseDSN(dsn string) (driver.Config, error) {
	u, err := url.Parse(dsn)
	if err != nil {
		return driver.Config{}, err
	}
	if u.Scheme != "postgres" && u.Scheme != "postgresql" {
		return driver.Config{}, fmt.Errorf("DSN phải bắt đầu bằng postgres://, có %q", u.Scheme)
	}
	cfg := driver.Config{Host: u.Hostname(), Port: 5432, Database: strings.TrimPrefix(u.Path, "/"),
		SSLMode: "disable", AppName: "dbclient", Params: map[string]string{}}
	if p := u.Port(); p != "" {
		if cfg.Port, err = strconv.Atoi(p); err != nil {
			return driver.Config{}, fmt.Errorf("cổng sai: %w", err)
		}
	}
	if u.User != nil {
		cfg.User = u.User.Username()
		cfg.Password, _ = u.User.Password()
	}
	for k, v := range u.Query() {
		switch k {
		case "sslmode":
			cfg.SSLMode = v[0]
		case "application_name":
			cfg.AppName = v[0]
		default:
			cfg.Params[k] = v[0]
		}
	}
	return cfg, nil
}
