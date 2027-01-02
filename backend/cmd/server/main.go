package main

import (
	"context"
	"errors"
	"flag"
	"log/slog"
	"net"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"syscall"
	"time"

	"golang.org/x/crypto/bcrypt"

	"github.com/Kerefall/StackStep/backend/internal/assistant"
	"github.com/Kerefall/StackStep/backend/internal/config"
	"github.com/Kerefall/StackStep/backend/internal/httpapi"
	"github.com/Kerefall/StackStep/backend/internal/store"
)

func main() {
	syncOnly := flag.Bool("sync", false, "обновить схему, админа и курсы в БД и выйти")
	flag.Parse()
	if err := run(*syncOnly); err != nil {
		slog.Error("сервер остановлен", "err", err)
		os.Exit(1)
	}
}

func run(syncOnly bool) error {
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
	// На Vercel БД готовит сборка (-sync), а экземпляры стартуют часто и должны делать это быстро.
	prepare := syncOnly || !cfg.Serverless
	if prepare {
		if err := st.Migrate(ctx); err != nil {
			return err
		}
		if err := ensureAdmin(ctx, st, cfg); err != nil {
			return err
		}
	}
	if syncOnly {
		return st.SyncDir(ctx, cfg.ContentDir)
	}
	api, err := httpapi.New(st, httpapi.Options{Production: cfg.Production, Serverless: cfg.Serverless, StaticDir: cfg.StaticDir,
		Assistant: assistant.New(assistant.Options{GeminiKey: cfg.GeminiKey, GroqKey: cfg.GroqKey})})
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
		if !prepare {
			return
		}
		start := time.Now()
		if err := st.SyncDir(ctx, cfg.ContentDir); err != nil {
			slog.Error("контент загружен не полностью", "err", err)
		}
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
