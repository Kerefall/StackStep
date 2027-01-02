import { Component } from "react";

class ErrorBoundary extends Component {
  render() {
    return this.props.children;
  }
}

export default function Dashboard({ Left, Right }) {
  return (
    <main>
      <Left />
      <Right />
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
