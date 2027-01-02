function makeChat() {
  const listeners = new Set()
  return {
    subscribe(room, listener) {
      const entry = { room, listener }
      listeners.add(entry)
      return () => listeners.delete(entry)
    },
    send(room, text) {
      act(() => listeners.forEach(e => e.room === room && e.listener(text)))
    },
    size: () => listeners.size,
  }
}

await test("старая комната молчит", async () => {
  const chat = makeChat()
  const view = render(<Room chat={chat} roomId="общая" />)
  view.rerender(<Room chat={chat} roomId="учёба" />)
  chat.send("общая", "старое")
  chat.send("учёба", "новое")
  assertEqual(screen.queryAllByRole("listitem").map(li => li.textContent), ["новое"])
})

await test("после ухода подписок нет", async () => {
  const chat = makeChat()
  const view = render(<Room chat={chat} roomId="общая" />)
  view.unmount()
  assertEqual(chat.size(), 0)
})
