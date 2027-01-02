**ORM** связывает таблицы со структурами и сама составляет SQL. В Go самая известная — GORM. Для пробы хватит базы SQLite в файле: `go get gorm.io/gorm gorm.io/driver/sqlite`. Этому драйверу нужен компилятор C.

```go
type Product struct {
	gorm.Model
	Code  string
	Price uint
}

func main() {
	db, err := gorm.Open(sqlite.Open("test.db"), &gorm.Config{})
	if err != nil {
		log.Fatal(err)
	}
	ctx := context.Background()
	db.AutoMigrate(&Product{})

	err = gorm.G[Product](db).Create(ctx, &Product{Code: "A1", Price: 100})
	p, err := gorm.G[Product](db).Where("code = ?", "A1").First(ctx)
	_, err = gorm.G[Product](db).Where("id = ?", p.ID).Update(ctx, "Price", 200)
	fmt.Println(p.Code, err)
}
```

`gorm.Model` встраивает номер и даты создания, изменения и удаления. Запись с `gorm.G[T]` появилась в версии 1.30, раньше писали `db.First(&p, "code = ?", "A1")`.

Осторожнее:

- `Updates` со структурой **пропускает нулевые значения**: установить цену 0 так не выйдет;
- загрузка связанных данных в цикле порождает сотню запросов вместо одного;
- `AutoMigrate` удобен для проб, а в рабочей базе изменения описывают отдельными миграциями.

Когда выбирать: много однотипных операций и простых связей. Для сложных отчётов понятнее чистый SQL через pgx.
