Перевод денег — два изменения: списать и зачислить. Если программа упадёт между ними, деньги исчезнут. **Транзакция** объединяет действия: либо сохранятся все, либо ни одного.

```go
func transfer(ctx context.Context, pool *pgxpool.Pool, from, to int64, sum int) error {
	return pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		tag, err := tx.Exec(ctx,
			"UPDATE accounts SET balance = balance - $1 WHERE id = $2 AND balance >= $1",
			sum, from)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return errors.New("недостаточно средств")
		}
		_, err = tx.Exec(ctx,
			"UPDATE accounts SET balance = balance + $1 WHERE id = $2", sum, to)
		return err
	})
}
```

`BeginFunc` сама начинает транзакцию. Функция вернула `nil` — изменения сохраняются, вернула ошибку — отменяются.

Все запросы внутри идут через `tx`. Обратитесь по привычке к `pool` — запрос уйдёт мимо транзакции, и отмена его не коснётся.

Проверка остатка стоит в самом `UPDATE`. Если сначала прочитать баланс, а потом списать, два одновременных перевода могут увидеть одни и те же деньги.

Держите транзакции короткими: пока она открыта, другие могут ждать тех же строк. Сетевых запросов внутри быть не должно.
