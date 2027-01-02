import { MemoryRouter, useSearchParams } from "react-router";

const books = [
  { id: 1, title: "Солярис", genre: "sf" },
  { id: 2, title: "Сестра моя — жизнь", genre: "poetry" },
  { id: 3, title: "Пикник на обочине", genre: "sf" },
];

export default function Books() {
  const [searchParams, setSearchParams] = useSearchParams();
  const genre = searchParams.get("genre");
  const visible = genre ? books.filter((book) => book.genre === genre) : books;

  function select(value) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set("genre", value);
      else next.delete("genre");
      return next;
    });
  }

  return (
    <div>
      <button onClick={() => select(null)}>Все</button>
      <button onClick={() => select("sf")}>Фантастика</button>
      <button onClick={() => select("poetry")}>Поэзия</button>
      <ul>
        {visible.map((book) => <li key={book.id}>{book.title}</li>)}
      </ul>
    </div>
  );
}

export function Preview() {
  return <MemoryRouter><Books /></MemoryRouter>;
}
