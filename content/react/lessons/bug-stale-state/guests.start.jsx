import { useState } from "react"

export default function Guests() {
  const [guests, setGuests] = useState(["Аня", "Борис"])

  return (
    <ul>
      {guests.map((guest, index) => (
        <li key={index}>
          {guest}
          <input aria-label={"Заметка: " + guest} />
          <button onClick={() => setGuests(guests.filter(g => g !== guest))}>
            Убрать: {guest}
          </button>
        </li>
      ))}
    </ul>
  )
}
