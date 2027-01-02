Списки со стрелками, формы и индикаторы прямо в терминале делают на Bubble Tea. Программа состоит из **модели** с данными и трёх методов: `Init` запускает начальную работу, `Update` меняет модель в ответ на событие, `View` рисует её. У себя: `go get charm.land/bubbletea/v2`.

```go
package main

import (
	"fmt"
	"os"

	tea "charm.land/bubbletea/v2"
)

type model struct{ cups int }

func (m model) Init() tea.Cmd { return nil }

func (m model) Update(msg tea.Msg) (tea.Model, tea.Cmd) {
	if key, ok := msg.(tea.KeyPressMsg); ok {
		switch key.String() {
		case "up":
			m.cups++
		case "q", "ctrl+c":
			return m, tea.Quit
		}
	}
	return m, nil
}

func (m model) View() tea.View {
	return tea.NewView(fmt.Sprintf("Чашек: %d\n\n↑ добавить, q выйти\n", m.cups))
}

func main() {
	if _, err := tea.NewProgram(model{}).Run(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
```

`Update` не печатает и не ждёт. Долгую работу оформляют командой `tea.Cmd`: она выполнится отдельно, а результат вернётся новым сообщением. Иначе экран замрёт.

В первой версии путь был `github.com/charmbracelet/bubbletea`, нажатие называлось `tea.KeyMsg`, а `View` возвращала строку.

Когда выбирать: человек работает с программой в диалоге. Если её вызывают сценарии, нужны обычные флаги и текст: интерфейс помешает автоматизации.
