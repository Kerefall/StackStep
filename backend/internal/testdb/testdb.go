// Package testdb поднимает временный PostgreSQL для тестов.
package testdb

import (
	"context"
	"fmt"
	"io"
	"net"
	"os"
	"path/filepath"
	"sync/atomic"
	"testing"
	"time"

	embeddedpostgres "github.com/fergusstrange/embedded-postgres"
	"github.com/jackc/pgx/v5"

	"github.com/Kerefall/StackStep/backend/internal/store"
)

var (
	baseURL string
	counter atomic.Int64
)

// Main запускает сервер БД на время тестов пакета. Вызывать из TestMain.
func Main(m *testing.M) {
	os.Exit(run(m))
}

func run(m *testing.M) int {
	dir, err := os.MkdirTemp("", "stackstep-pg-")
	if err != nil {
		panic(err)
	}
	defer os.RemoveAll(dir)
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		panic(err)
	}
	port := ln.Addr().(*net.TCPAddr).Port
	ln.Close()
	pg := embeddedpostgres.NewDatabase(embeddedpostgres.DefaultConfig().
		Port(uint32(port)).RuntimePath(filepath.Join(dir, "run")).DataPath(filepath.Join(dir, "data")).
		Logger(io.Discard).StartTimeout(2 * time.Minute))
	if err := pg.Start(); err != nil {
		panic(err)
	}
	defer pg.Stop()
	baseURL = fmt.Sprintf("postgres://postgres:postgres@127.0.0.1:%d/", port)
	return m.Run()
}

// New создаёт чистую БД с применёнными миграциями.
func New(t *testing.T) (*store.Store, *pgx.Conn) {
	t.Helper()
	ctx := context.Background()
	root, err := pgx.Connect(ctx, baseURL+"postgres?sslmode=disable")
	if err != nil {
		t.Fatal(err)
	}
	defer root.Close(ctx)
	name := fmt.Sprintf("test_%d", counter.Add(1))
	if _, err := root.Exec(ctx, "CREATE DATABASE "+name); err != nil {
		t.Fatal(err)
	}
	url := baseURL + name + "?sslmode=disable"
	st, err := store.Open(ctx, url, 10*time.Second)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(st.Close)
	if err := st.Migrate(ctx); err != nil {
		t.Fatal(err)
	}
	conn, err := pgx.Connect(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { conn.Close(ctx) })
	return st, conn
}
