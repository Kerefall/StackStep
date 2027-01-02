import { Link, MemoryRouter, Route, Routes } from "react-router";

export default function Site() {
  return (
    <>
      <nav></nav>
      <h1>Добро пожаловать</h1>
    </>
  );
}

export function Preview() {
  return <MemoryRouter><Site /></MemoryRouter>;
}
