import { createMemoryRouter, RouterProvider, useLoaderData } from "react-router";

async function loadNote(id) {
  const notes = { 1: { title: "Покупки" }, 2: { title: "Идеи" } };
  if (!notes[id]) throw new Error("404");
  return notes[id];
}

function NotePage() {
  return <h1>Заметка</h1>;
}

export const routes = [
  { path: "/notes/:id", Component: NotePage },
];

const router = createMemoryRouter(routes, { initialEntries: ["/notes/1"] });

export default function App() {
  return <RouterProvider router={router} />;
}
