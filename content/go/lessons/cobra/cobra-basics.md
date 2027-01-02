Пакета `flag` хватает для одной команды. Когда их много, как в `git commit` или `docker run`, берут Cobra. На ней сделаны `kubectl`, `hugo` и `gh`. У себя: `go get github.com/spf13/cobra`.

```go
package main

import (
	"fmt"
	"os"

	"github.com/spf13/cobra"
)

func main() {
	root := &cobra.Command{Use: "notes", Short: "Заметки в терминале"}

	var tag string
	add := &cobra.Command{
		Use:   "add <текст>",
		Short: "Добавить заметку",
		Args:  cobra.ExactArgs(1),
		RunE: func(cmd *cobra.Command, args []string) error {
			fmt.Fprintf(cmd.OutOrStdout(), "добавлено: %s [%s]\n", args[0], tag)
			return nil
		},
	}
	add.Flags().StringVarP(&tag, "tag", "t", "общее", "метка заметки")
	root.AddCommand(add)

	if err := root.Execute(); err != nil {
		os.Exit(1)
	}
}
```

```text
go run . add "купить чай" -t дом
добавлено: купить чай [дом]
```

`RunE` возвращает ошибку, Cobra печатает её вместе с подсказкой. `Args` проверяет число аргументов. Справка по `--help` и дополнение команд для терминала появляются сами.

Флаги можно ставить и после аргументов, в отличие от пакета `flag`. `PersistentFlags` у корневой команды доступны всем вложенным.

Когда выбирать: команд несколько, они вложены, программой пользуются другие люди. Для одного действия с парой настроек достаточно `flag`.
