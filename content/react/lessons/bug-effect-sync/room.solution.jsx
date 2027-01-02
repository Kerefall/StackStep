import { useEffect, useState } from "react"

export default function Room({ chat, roomId }) {
  const [messages, setMessages] = useState([])

  useEffect(() => {
    return chat.subscribe(roomId, text => {
      setMessages(list => [...list, text])
    })
  }, [chat, roomId])

  return (
    <ul>
      {messages.map((text, i) => <li key={i}>{text}</li>)}
    </ul>
  )
}

export function Preview() {
  const chat = {
    subscribe(room, listener) {
      const id = setTimeout(listener, 300, "Привет из комнаты " + room)
      return () => clearTimeout(id)
    },
  }
  return <Room chat={chat} roomId="общая" />
}
