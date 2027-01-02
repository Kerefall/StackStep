Как `json.Marshal` узнаёт поля структуры, которую видит впервые? Через **рефлексию** — пакет `reflect`:

```go
package main

import (
	"fmt"
	"reflect"
)

type User struct {
	Name string `label:"имя"`
	Age  int    `label:"возраст"`
}

func main() {
	v := reflect.ValueOf(User{"Ира", 30})
	t := v.Type()
	for i := range t.NumField() {
		f := t.Field(i)
		fmt.Println(f.Tag.Get("label"), f.Type, v.Field(i).Interface())
	}

	u := User{}
	reflect.ValueOf(&u).Elem().Field(1).SetInt(7)
	fmt.Println(u.Age, t.Kind() == reflect.Struct)
}
```

Вывод:

```text
имя string Ира
возраст int 30
7 true
```

`TypeOf` описывает тип, `ValueOf` — значение. `Kind` говорит, что это по своей природе: структура, срез, число. Чтобы изменить значение, нужен адрес, а `Elem()` переходит от указателя к тому, на что он указывает.

Цена высокая. Компилятор не проверит ничего, ошибки станут паникой во время работы. Код медленнее и труднее для чтения. К закрытым полям доступа через `Interface()` нет: тоже паника.

Сначала попробуйте интерфейс, затем обобщённую функцию. Рефлексия остаётся для библиотек, которые работают с любыми типами: сериализация, проверка данных, заполнение настроек.
