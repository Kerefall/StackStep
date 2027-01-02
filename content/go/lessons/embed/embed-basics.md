Go собирает программу в один файл, но шаблоны, SQL-запросы и картинки обычно лежат рядом отдельно. Их легко забыть при копировании. Директива `//go:embed` вкладывает файлы в программу при сборке:

```go
package main

import (
	"embed"
	"fmt"
)

//go:embed version.txt
var version string

//go:embed templates/*.html
var templates embed.FS

func main() {
	fmt.Println(version)
	page, err := templates.ReadFile("templates/index.html")
	fmt.Println(len(page), err)
}
```

Попробуйте у себя: создайте `version.txt` и папку `templates` с файлом `index.html`. Без них программа не соберётся.

Один файл кладут в `string` или `[]byte`, несколько — в `embed.FS`, у неё есть `ReadFile` и `ReadDir`. Если тип `embed.FS` в коде не упоминается, пакет всё равно подключают: `import _ "embed"`.

Директива стоит прямо над переменной уровня пакета, между `//` и `go:embed` нет пробела. Путь отсчитывается от папки с этим файлом, выйти из неё через `..` нельзя.

Содержимое фиксируется при сборке: чтобы обновить файл, программу собирают заново. Поэтому настройки и секреты так не вкладывают.
