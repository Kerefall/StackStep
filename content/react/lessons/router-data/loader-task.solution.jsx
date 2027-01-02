import { createMemoryRouter, RouterProvider, useLoaderData } from "react-router";

async function loadNote(id) {
  const notes = { 1: { title: "Покупки" }, 2: { title: "Идеи" } };
  if (!notes[id]) throw new Error("404");
  return notes[id];
}

function NotePage() {
  const note = useLoaderData();
  return <h1>{note.title}</h1>;
}

function NoteError() {
  return <p role="alert">Заметка не найдена</p>;
}

export const routes = [
  {
    path: "/notes/:id",
    loader: ({ params }) => loadNote(params.id),
    Component: NotePage,
    ErrorBoundary: NoteError,
  },
];

const router = createMemoryRouter(routes, { initialEntries: ["/notes/1"] });

export default function App() {
  return <RouterProvider router={router} />;
}
