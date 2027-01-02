В стандартной библиотеке есть `database/sql` — общий интерфейс к базам, к которому подключают драйвер. Для PostgreSQL часто берут **pgx**: он работает и как драйвер, и напрямую, с типами самой базы. Понадобятся PostgreSQL на вашем компьютере и `go get github.com/jackc/pgx/v5`.

```go
type Book struct {
	ID    int64
	Title string
}

func main() {
	ctx := context.Background()
	pool, err := pgxpool.New2(ctx, os.Getenv("DATABASE_URL"), pgxpool.Options{})
	if err != nil {
		log.Fatal(err)
	}
	defer pool.Close()

	rows, err := pool.Query(ctx,
		"SELECT id, title FROM books WHERE price < $1 ORDER BY id", 500)
	if err != nil {
		log.Fatal(err)
	}
	books, err := pgx.CollectRows(rows, pgx.RowToStructByName[Book])
	fmt.Println(books, err)
}
```

`New2` — рекомендуемый способ в новых выпусках. В существующих проектах встретите `pgxpool.New(ctx, строка)`.

**Пул** хранит открытые соединения и выдаёт их по очереди. Его создают один раз на программу, а не на каждый запрос.

`$1` — место для параметра. Значение передаётся отдельно от текста, и его нельзя принять за команду. Никогда не склеивайте запрос из строк пользователя: так возникает SQL-инъекция.

Одну строку читает `pool.QueryRow(ctx, ...).Scan(&title)`. Если её нет, вернётся `pgx.ErrNoRows`.
