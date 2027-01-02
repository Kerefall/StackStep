import { MemoryRouter, useSearchParams } from "react-router";

const books = [
  { id: 1, title: "Солярис", genre: "sf" },
  { id: 2, title: "Сестра моя — жизнь", genre: "poetry" },
  { id: 3, title: "Пикник на обочине", genre: "sf" },
];

export default function Books() {
  return (
    <div>
      <button>Все</button>
      <button>Фантастика</button>
      <button>Поэзия</button>
      <ul>
        {books.map((book) => <li key={book.id}>{book.title}</li>)}
      </ul>
    </div>
  );
}

export function Preview() {
  return <MemoryRouter><Books /></MemoryRouter>;
}
