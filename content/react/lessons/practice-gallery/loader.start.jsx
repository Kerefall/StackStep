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
  return <ul></ul>;
}

export default function Gallery({ load }) {
  return <p>Загрузка…</p>;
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
