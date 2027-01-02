import { Component, Suspense, use, useState } from "react";

class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function Photos({ promise }) {
  const photos = use(promise);
  return (
    <ul>
      {photos.map((name) => <li key={name}>{name}</li>)}
    </ul>
  );
}

export default function Gallery({ load }) {
  const [attempt, setAttempt] = useState(1);
  const [promise, setPromise] = useState(() => load());

  function retry() {
    setAttempt(attempt + 1);
    setPromise(load());
  }

  return (
    <ErrorBoundary
      key={attempt}
      fallback={
        <div>
          <p role="alert">Сбой загрузки</p>
          <button onClick={retry}>Повторить</button>
        </div>
      }
    >
      <Suspense fallback={<p>Загрузка…</p>}>
        <Photos promise={promise} />
      </Suspense>
    </ErrorBoundary>
  );
}

let tries = 0;
function flakyLoad() {
  tries++;
  const ok = tries % 2 === 0;
  return new Promise((resolve, reject) => {
    setTimeout(() => (ok ? resolve(["Море", "Лес"]) : reject(new Error("сеть"))), 500);
  });
}

export function Preview() {
  return <Gallery load={flakyLoad} />;
}
