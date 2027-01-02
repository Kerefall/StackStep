package store_test

import (
	"context"
	"testing"
	"time"

	"github.com/Kerefall/StackStep/backend/internal/testdb"
)

func TestHit(t *testing.T) {
	st, db := testdb.New(t)
	ctx := context.Background()
	hit := func(key string) time.Duration {
		wait, err := st.Hit(ctx, []byte(key), 10, time.Minute)
		if err != nil {
			t.Error(err)
		}
		return wait
	}

	results := make(chan time.Duration, 50)
	for range cap(results) {
		go func() { results <- hit("a") }()
	}
	allowed := 0
	for range cap(results) {
		if <-results == 0 {
			allowed++
		}
	}
	if allowed != 10 {
		t.Fatalf("пропущено %d запросов из 10", allowed)
	}
	if wait := hit("a"); wait <= 50*time.Second || wait > time.Minute {
		t.Errorf("ждать %v", wait)
	}
	if hit("b") != 0 {
		t.Error("ключи не разделены")
	}

	if _, err := db.Exec(ctx, `UPDATE rate_limits SET reset_at = now() - interval '1 second'`); err != nil {
		t.Fatal(err)
	}
	if hit("a") != 0 {
		t.Error("окно не сбросилось")
	}
	hit("c") // новое окно убирает просроченный "b"
	var rows int
	if err := db.QueryRow(ctx, `SELECT count(*) FROM rate_limits`).Scan(&rows); err != nil {
		t.Fatal(err)
	}
	if rows != 2 {
		t.Errorf("строк %d, ожидалось 2", rows)
	}
}
