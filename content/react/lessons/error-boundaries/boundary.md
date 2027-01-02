Если компонент бросит ошибку во время рендера и никто её не поймает, React удалит всё приложение: пустая страница лучше неверных данных. Ограничить ущерб помогает **граница ошибок** — компонент, который показывает запасную разметку вместо упавшей части.

Своего хука для этого нет, и это единственный повод написать класс сегодня:

```jsx
import { Component } from "react";

class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error }; // новое состояние после ошибки
  }

  componentDidCatch(error, info) {
    console.log("В журнал:", error.message, info.componentStack);
  }

  render() {
    if (this.state.error) return this.props.fallback;
    return this.props.children;
  }
}
```

Граница ловит ошибки рендера и эффектов у компонентов **внутри** себя. Ошибки обработчиков событий, таймеров и обычных промисов она не видит: там нужен `try…catch`.

Ставьте границы вокруг независимых частей: упал виджет погоды — почта продолжает работать. Сбросить границу можно новым `key`.

В проектах обычно берут готовый пакет `react-error-boundary`, он умеет и «Повторить».
