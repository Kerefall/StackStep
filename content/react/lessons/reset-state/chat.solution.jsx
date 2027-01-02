import { useState } from "react";

const contacts = [
  { id: 1, name: "Анна" },
  { id: 2, name: "Борис" },
];

function ChatForm({ contact }) {
  const [draft, setDraft] = useState("");
  return (
    <label>
      Сообщение для: {contact.name}
      <input value={draft} onChange={(event) => setDraft(event.target.value)} />
    </label>
  );
}

export default function Messenger() {
  const [contact, setContact] = useState(contacts[0]);
  return (
    <div>
      {contacts.map((c) => (
        <button key={c.id} onClick={() => setContact(c)}>{c.name}</button>
      ))}
      <ChatForm key={contact.id} contact={contact} />
    </div>
  );
}
