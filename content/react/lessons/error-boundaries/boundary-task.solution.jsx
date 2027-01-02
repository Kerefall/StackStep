import { Component } from "react";

class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div role="alert">
          <p>Что-то пошло не так</p>
          <button onClick={() => this.setState({ error: null })}>Повторить</button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function Dashboard({ Left, Right }) {
  return (
    <main>
      <ErrorBoundary>
        <Left />
      </ErrorBoundary>
      <ErrorBoundary>
        <Right />
      </ErrorBoundary>
    </main>
  );
}

function Weather() {
  return <p>Солнечно</p>;
}
function Broken() {
  throw new Error("Нет данных");
}

export function Preview() {
  return <Dashboard Left={Weather} Right={Broken} />;
}
