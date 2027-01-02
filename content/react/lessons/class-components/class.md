До 2019 года состояние было только у классов. Писать новые классы не нужно, но в рабочих проектах они встречаются, и уметь их читать стоит.

```jsx
import { Component } from "react";

class Clock extends Component {
  state = { ticks: 0 };

  componentDidMount() {
    this.id = setInterval(() => {
      this.setState((state) => ({ ticks: state.ticks + 1 }));
    }, 1000);
  }

  componentWillUnmount() {
    clearInterval(this.id);
  }

  render() {
    return <p>{this.props.label}: {this.state.ticks}</p>;
  }
}
```

Соответствие простое:

- `this.props` — props;
- `this.state` и `this.setState` — `useState`, но `setState` **сливает** переданные поля с прежними;
- `componentDidMount`, `componentDidUpdate`, `componentWillUnmount` — эффект и его очистка;
- `render()` — тело функции.

Классы поддерживаются, переписывать рабочий код срочно не требуется. Хуки внутри классов не работают, зато классы и функции свободно вкладываются друг в друга.

Функциональные компоненты победили не только краткостью: связанная логика лежит рядом, а не разбросана по методам, и её можно вынести в хук.
