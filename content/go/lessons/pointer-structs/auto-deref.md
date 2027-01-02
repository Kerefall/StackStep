Функция, получившая структуру, меняет копию. Чтобы изменить оригинал, передают указатель. Писать `(*acc).Balance` не нужно: точка сама проходит по адресу.

```go
package main

import "fmt"

type Account struct {
	Owner   string
	Balance int
}

func newAccount(owner string) *Account {
	return &Account{Owner: owner}
}

func deposit(acc *Account, sum int) {
	acc.Balance += sum
}

func main() {
	acc := newAccount("Мария")
	deposit(acc, 500)
	same := acc
	same.Balance += 100
	fmt.Println(acc.Balance, *acc)
}
```

Вывод:

```text
600 {Мария 600}
```

`same := acc` скопировал адрес, а не счёт: обе переменные указывают на одну структуру.

`newAccount` возвращает адрес структуры, созданной внутри функции. В Go это безопасно: пока на значение кто-то указывает, оно живёт.

Отдельного слова для конструктора в языке нет, функции вида `newAccount` — просто соглашение. Они полезны, когда структуре нужны начальные значения или проверка.
