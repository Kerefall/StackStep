import { create } from "zustand";

export const rendered = [];

const useCart = create((set) => ({
  items: [],
  note: "",
  add: (item) => set((state) => ({ items: [...state.items, item] })),
  setNote: (note) => set({ note }),
}));

function Badge() {
  const count = useCart((state) => state.items.length);
  rendered.push("Badge");
  return <p>Товаров: {count}</p>;
}

function NoteField() {
  const note = useCart((state) => state.note);
  const setNote = useCart((state) => state.setNote);
  rendered.push("NoteField");
  return (
    <label>
      Заметка <input value={note} onChange={(event) => setNote(event.target.value)} />
    </label>
  );
}

function AddButton() {
  const add = useCart((state) => state.add);
  return <button onClick={() => add("чай")}>Добавить</button>;
}

export default function App() {
  return (
    <>
      <Badge />
      <NoteField />
      <AddButton />
    </>
  );
}
