package main

import (
	"context"
	"errors"
	"log/slog"
	"net"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"syscall"
	"time"

	"golang.org/x/crypto/bcrypt"

	"github.com/Kerefall/StackStep/backend/internal/config"
	"github.com/Kerefall/StackStep/backend/internal/httpapi"
	"github.com/Kerefall/StackStep/backend/internal/store"
)

func main() {
	if err := run(); err != nil {
		slog.Error("сервер остановлен", "err", err)
		os.Exit(1)
	}
}

func run() error {
	cfg, err := config.Load()
	if err != nil {
		return err
	}
	if cfg.Production {
		slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, nil)))
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	st, err := store.Open(ctx, cfg.DatabaseURL, time.Minute)
	if err != nil {
		return err
	}
	defer st.Close()
	if err := st.Migrate(ctx); err != nil {
		return err
	}
	if err := ensureAdmin(ctx, st, cfg); err != nil {
		return err
	}
	api, err := httpapi.New(st, httpapi.Options{Production: cfg.Production, StaticDir: cfg.StaticDir})
	if err != nil {
		return err
	}
	srv := &http.Server{
		Handler:           api.Handler(),
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       60 * time.Second,
		WriteTimeout:      90 * time.Second,
		IdleTimeout:       2 * time.Minute,
		MaxHeaderBytes:    64 << 10,
	}
	ln, err := net.Listen("tcp", ":"+strconv.Itoa(cfg.Port))
	if err != nil {
		return err
	}
	slog.Info("сервер запущен", "addr", ln.Addr().String(), "production", cfg.Production)

	failed := make(chan error, 1)
	go func() { failed <- srv.Serve(ln) }()

	// Контент грузится уже под нагрузкой: сервер сразу отвечает на проверки, а до конца
	// транзакции каждого курса посетители видят его прежнюю версию.
	synced := make(chan struct{})
	go func() {
		defer close(synced)
		start := time.Now()
		st.SyncDir(ctx, cfg.ContentDir)
		slog.Info("контент проверен", "ms", time.Since(start).Milliseconds())
	}()

	select {
	case err := <-failed:
		return err
	case <-ctx.Done():
	}
	stop()
	slog.Info("останавливаюсь")
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()
	err = srv.Shutdown(shutdownCtx)
	<-synced
	if errors.Is(err, context.DeadlineExceeded) {
		slog.Warn("не все запросы успели завершиться")
		return nil
	}
	return err
}

func ensureAdmin(ctx context.Context, st *store.Store, cfg config.Config) error {
	if cfg.AdminEmail == "" {
		return nil
	}
	email, err := httpapi.NormalizeEmail(cfg.AdminEmail)
	if err != nil {
		return errors.New("неверный ADMIN_EMAIL")
	}
	if err := httpapi.CheckPassword(cfg.AdminPassword); err != nil {
		return errors.New("ADMIN_PASSWORD должен занимать от 8 до 72 байт")
	}
	action, err := st.EnsureAdmin(ctx, email, func() (string, error) {
		h, err := bcrypt.GenerateFromPassword([]byte(cfg.AdminPassword), httpapi.BcryptCost)
		return string(h), err
	})
	if err == nil && action != "" {
		slog.Warn("учётная запись админа", "action", action)
	}
	return err
}
