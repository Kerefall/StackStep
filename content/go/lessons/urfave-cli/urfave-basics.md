Библиотека `urfave/cli` решает ту же задачу проще: программа описывается одной вложенной структурой, и её видно целиком. У себя: `go get github.com/urfave/cli/v3`.

```go
package main

import (
	"context"
	"fmt"
	"log"
	"os"

	"github.com/urfave/cli/v3"
)

func main() {
	cmd := &cli.Command{
		Name: "notes",
		Commands: []*cli.Command{{
			Name:  "add",
			Usage: "добавить заметку",
			Flags: []cli.Flag{
				&cli.StringFlag{Name: "tag", Aliases: []string{"t"}, Value: "общее"},
			},
			Action: func(ctx context.Context, cmd *cli.Command) error {
				fmt.Println("добавлено:", cmd.Args().First(), cmd.String("tag"))
				return nil
			},
		}},
	}
	if err := cmd.Run(context.Background(), os.Args); err != nil {
		log.Fatal(err)
	}
}
```

Запуск: `go run . add -t дом "купить чай"`.

Действие получает контекст, и длинную работу легко прервать. Значение флага берут по имени: `cmd.String("tag")`. Опечатку в имени компилятор не заметит, вернётся пустая строка.

В третьей версии корнем стала `cli.Command`. В примерах для второй вы увидите `cli.App` и `*cli.Context`, с `v3` они не соберутся.

Когда выбирать: небольшая или средняя программа, хочется меньше кода. У Cobra богаче окружение: генератор заготовок, документация, связка с библиотекой настроек Viper.
