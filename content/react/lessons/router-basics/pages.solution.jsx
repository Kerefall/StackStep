import { Link, MemoryRouter, Route, Routes } from "react-router";

export default function Site() {
  return (
    <>
      <nav>
        <Link to="/">Главная</Link> <Link to="/about">О нас</Link>
      </nav>
      <Routes>
        <Route path="/" element={<h1>Добро пожаловать</h1>} />
        <Route path="/about" element={<h1>О нас</h1>} />
        <Route path="*" element={<h1>Страница не найдена</h1>} />
      </Routes>
    </>
  );
}

export function Preview() {
  return <MemoryRouter><Site /></MemoryRouter>;
}
