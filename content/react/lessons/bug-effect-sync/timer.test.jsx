await test("счёт идёт дальше", async () => {
  const { container } = render(<Timer delay={20} />)
  await sleep(150)
  const value = Number(container.textContent.replace("Прошло: ", ""))
  assert(value >= 3, "за это время должно пройти хотя бы 3 шага, а на экране " + value)
})
