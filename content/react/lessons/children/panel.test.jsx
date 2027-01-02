await test("содержимое внутри panel-body", () => {
  const { container } = render(<Panel title="Т" footer="Низ"><p>Один</p><p>Два</p></Panel>);
  assertEqual(container.querySelector(".panel-body")?.innerHTML, "<p>Один</p><p>Два</p>");
});
await test("в подвал можно передать разметку", () => {
  const { container } = render(<Panel title="Т" footer={<button>Оплатить</button>}>х</Panel>);
  assertEqual(container.querySelector("footer")?.innerHTML, "<button>Оплатить</button>");
});
await test("порядок частей", () => {
  const { container } = render(<Panel title="Заказ" footer="Низ">х</Panel>);
  assertEqual([...container.firstElementChild.children].map((e) => e.tagName.toLowerCase()), ["h2", "div", "footer"]);
  assertEqual(container.querySelector("h2").textContent, "Заказ");
});
